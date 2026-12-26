import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPaymentConfiguration } from "@/lib/payments/config";

const paymentSchema = z.object({
  organizationId: z.string().uuid(),
  planCode: z.enum(["pro", "max", "business"]),
  billingPeriodMonths: z.number().int().min(1).max(12).default(1)
});

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [{ data: plans, error }, { data: memberships }, { data: payments }] = await Promise.all([
    supabase.from("subscription_plans").select("code,name,monthly_price,currency,limits,features").eq("active", true).order("monthly_price"),
    supabase.from("memberships").select("organization_id,role,organizations(name,plan_code,subscription_status,subscription_ends_at,trial_ends_at)").eq("user_id", user.id),
    supabase.from("payment_submissions").select("id,amount,currency,status,plan_code,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30)
  ]);
  if (error) return NextResponse.json({ error: "تعذر تحميل الباقات." }, { status: 503 });
  const paymentConfig = getPaymentConfiguration();
  return NextResponse.json({
    methods: paymentConfig.enabledMethods,
    instapay: {
      receiverIdentifier: paymentConfig.instapayReceiverIdentifier,
      enabled: paymentConfig.instapayEnabled,
      confirmation: paymentConfig.confirmation
    },
    support: {
      whatsappNumber: paymentConfig.whatsappSupportNumber,
      whatsappEnabled: paymentConfig.whatsappSupportEnabled
    },
    plans: plans ?? [],
    organizations: memberships ?? [],
    payments: payments ?? []
  });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const paymentConfig = getPaymentConfiguration();
  if (!paymentConfig.instapayEnabled) {
    return NextResponse.json({ error: "الدفع عبر InstaPay غير متاح حاليًا. تواصل مع دعم Orbita." }, { status: 503 });
  }

  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = paymentSchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "راجع الباقة ومدة الاشتراك.", details: parsed.error.flatten() }, { status: 400 });

  const { organizationId, planCode, billingPeriodMonths } = parsed.data;
  const [{ data: membership }, { data: plan, error: planError }] = await Promise.all([
    supabase.from("memberships").select("organization_id,role").eq("organization_id", organizationId).eq("user_id", user.id).maybeSingle(),
    supabase.from("subscription_plans").select("code,monthly_price,currency").eq("code", planCode).eq("active", true).maybeSingle()
  ]);
  if (!membership || !["owner", "manager"].includes(membership.role)) {
    return NextResponse.json({ error: "إدارة اشتراك الشركة متاحة للمالك أو المدير فقط." }, { status: 403 });
  }
  if (planError || !plan) return NextResponse.json({ error: "الباقة غير متاحة حاليًا." }, { status: 404 });

  const amount = Number(plan.monthly_price) * billingPeriodMonths;
  if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ error: "قيمة الباقة غير صحيحة." }, { status: 400 });

  const { data: existing } = await supabase.from("payment_submissions")
    .select("id,status,amount,currency,plan_code,billing_period_months,created_at")
    .eq("organization_id", organizationId).eq("user_id", user.id).eq("plan_code", plan.code)
    .in("status", ["pending_review", "pending_provider"]).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (existing) {
    return NextResponse.json({ error: "لديك طلب دفع مفتوح لهذه الباقة بالفعل.", payment: existing }, { status: 409 });
  }

  const { data, error } = await supabase.from("payment_submissions").insert({
    organization_id: organizationId,
    user_id: user.id,
    method: "instapay",
    amount,
    currency: plan.currency || "EGP",
    plan_code: plan.code,
    billing_period_months: billingPeriodMonths,
    customer_reference: null,
    status: "pending_review"
  }).select("id,status,amount,currency,plan_code,billing_period_months,created_at").single();

  if (error) return NextResponse.json({ error: "تعذر تسجيل طلب الدفع. حاول مرة أخرى." }, { status: 400 });
  const { error: auditError } = await supabase.from("audit_logs").insert({
    organization_id: organizationId, actor_id: user.id,
    action: "payment.submitted", target_type: "payment_submission", target_id: data.id,
    metadata: { method: "instapay", amount, currency: data.currency, plan_code: plan.code, billing_period_months: billingPeriodMonths }
  });
  if (auditError) {
    // The payment request exists; report its reference so the user can still track it.
    return NextResponse.json({ payment: data, warning: "تم تسجيل الطلب، لكن تعذر تسجيل حدث المراجعة." }, { status: 201 });
  }
  return NextResponse.json({
    payment: data,
    message: "تم تسجيل طلب الدفع. أرسل إثبات التحويل إلى دعم Orbita، ولن يتفعل الاشتراك قبل مراجعة التحويل واعتماده."
  }, { status: 201 });
}
