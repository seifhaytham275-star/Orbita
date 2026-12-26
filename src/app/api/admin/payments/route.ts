import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isSameOriginRequest, readAdminSession } from "@/lib/admin/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Admin database access is not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function GET(request: Request) {
  const session = readAdminSession(request);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const supabase = getAdminClient();
    const [{ data: payments, error }, { count: organizations }, { count: activeOrganizations }] = await Promise.all([
      supabase.from("payment_submissions")
        .select("id,amount,currency,plan_code,billing_period_months,status,method,created_at,organizations(name,username)")
        .in("status", ["pending_review", "pending_provider"])
        .order("created_at", { ascending: false }).limit(100),
      supabase.from("organizations").select("id", { count: "exact", head: true }),
      supabase.from("organizations").select("id", { count: "exact", head: true }).eq("subscription_status", "active").eq("features_enabled", true)
    ]);
    if (error) return NextResponse.json({ error: "تعذر تحميل طلبات الدفع." }, { status: 503 });
    return NextResponse.json({
      admin: { username: session.username },
      stats: { pendingPayments: payments?.length ?? 0, organizations: organizations ?? 0, activeOrganizations: activeOrganizations ?? 0 },
      payments: payments ?? []
    });
  } catch {
    return NextResponse.json({ error: "تعذر الاتصال بقاعدة البيانات." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const session = readAdminSession(request);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "الطلب غير صالح." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const input = body && typeof body === "object" && !Array.isArray(body)
    ? body as { paymentId?: unknown; decision?: unknown } : null;
  const paymentId = typeof input?.paymentId === "string" ? input.paymentId : "";
  const decision = input?.decision;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(paymentId) ||
      (decision !== "paid" && decision !== "rejected")) {
    return NextResponse.json({ error: "بيانات المراجعة غير صالحة." }, { status: 400 });
  }
  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase.rpc("orbita_review_payment", {
      p_payment_id: paymentId,
      p_decision: decision,
      p_admin_username: session.username
    });
    if (error) {
      const message = error.message.includes("not found") || error.message.includes("already reviewed")
        ? "تمت مراجعة هذا الطلب بالفعل أو لم يعد متاحًا."
        : "تعذر اعتماد القرار. تحقق من المبلغ والعملة وحالة الطلب.";
      return NextResponse.json({ error: message }, { status: 409 });
    }
    return NextResponse.json({ result: data });
  } catch {
    return NextResponse.json({ error: "تعذر تنفيذ المراجعة حاليًا." }, { status: 503 });
  }
}
