import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الباقات والأسعار | Orbita",
  description: "قارن باقات Orbita حسب الأسعار وحدود الاستخدام والمزايا الفعلية المفعلة لكل باقة.",
  alternates: { canonical: "/pricing" },
  openGraph: { url: "/pricing" }
};

type Plan = {
  code: string;
  name: string;
  monthly_price: number;
  currency: string;
  limits: Record<string, number>;
  features: Record<string, unknown>;
};

const tags: Record<string, string> = {
  free: "ابدأ مجانًا",
  pro: "للشركات الصغيرة",
  max: "للعمل المتنامي",
  business: "للشركات والفرق"
};

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat("ar-EG", { style: "currency", currency }).format(value);
}

function planFeatures(plan: Plan) {
  const features: string[] = [];
  const agents = Array.isArray(plan.features.agents) ? plan.features.agents.filter((x): x is string => typeof x === "string") : [];
  if (agents.length) features.push(`الوكلاء: ${agents.join("، ")}`);
  if (plan.features.exports === true) features.push("تصدير التقارير");
  if (plan.features.studio === true) features.push("Orbita Studio");
  if (plan.features.chatbot_assistant === true) features.push("مساعد محادثة مستقل");
  if (plan.features.astro_voice === true) features.push("Astro Voice");
  if (plan.features.priority_support === true) features.push("دعم أولوية");
  if (plan.features.ai_provider === "openrouter") features.push("توليد الذكاء الاصطناعي عبر OpenRouter");
  return features;
}

export default async function PricingPage() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("subscription_plans")
    .select("code,name,monthly_price,currency,limits,features")
    .eq("active", true).order("monthly_price", { ascending: true });
  const plans = (data ?? []) as Plan[];

  return <main className="shell pricing-shell" dir="rtl">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">O</span><span>ORBITA</span></Link><nav className="pricing-nav"><Link href="/login">تسجيل الدخول</Link><Link href="/signup">إنشاء حساب</Link></nav></header>
    <section className="pricing-hero"><p className="eyebrow">SIMPLE EGP SUBSCRIPTIONS</p><h1>اختار الباقة المناسبة <span>لنمو شغلك.</span></h1><p>الأسعار وحدود الاستخدام والمزايا هنا تُقرأ مباشرة من إعدادات الاشتراكات الفعلية، حتى لا تختلف صفحة الأسعار عن شاشة الدفع.</p></section>
    {error || !plans.length ? <section className="notice notice-error" role="status">تعذر تحميل الباقات حاليًا. حاول مرة أخرى لاحقًا.</section> : <section className="pricing-grid" aria-label="الباقات">
      {plans.map((plan, index) => <article className={plan.code === "max" ? "plan-card plan-featured" : "plan-card"} key={plan.code}>
        <span className="plan-tag">{tags[plan.code] ?? "باقة Orbita"}</span><h2>{plan.name}</h2>
        <div className="plan-price"><strong>{plan.monthly_price === 0 ? "0" : new Intl.NumberFormat("ar-EG").format(plan.monthly_price)}</strong><span>{plan.monthly_price === 0 ? "مجاني" : "جنيه"}</span></div>
        <p className="annual-price">{plan.monthly_price === 0 ? "بدون بطاقة دفع" : `${formatMoney(plan.monthly_price, plan.currency)} / شهر`}</p>
        <ul>
          <li>{plan.limits.max_users ?? "—"} مستخدم</li>
          <li>{plan.limits.max_agent_tasks_month ?? "—"} مهمة Astro شهريًا</li>
          <li>{plan.limits.max_invoices_month ?? "—"} فاتورة شهريًا</li>
          <li>{plan.limits.max_products ?? "—"} منتج في المخزون</li>
          {planFeatures(plan).map(feature => <li key={feature}>{feature}</li>)}
        </ul>
        <Link className="primary plan-cta" href={plan.code === "free" ? "/signup" : "/dashboard/billing"}>{plan.code === "free" ? "ابدأ مجانًا" : "إدارة الاشتراك"}</Link>
      </article>)}
    </section>}
    <section className="pricing-notes"><h2>الدفع وتفعيل الاشتراك</h2><ul><li>لا يتم تحصيل أي مبلغ تلقائيًا.</li><li>طلبات InstaPay تظل قيد المراجعة حتى التحقق من التحويل من إدارة Orbita.</li><li>لن يظهر خيار دفع غير مهيأ أو غير مدعوم فعليًا.</li><li>تُعرض الأسعار وحدود الباقات من إعدادات قاعدة البيانات.</li></ul></section>
    <footer>© {new Date().getFullYear()} Orbita · <Link href="/">الرئيسية</Link></footer>
  </main>;
}
