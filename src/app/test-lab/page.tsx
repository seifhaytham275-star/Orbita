import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "ORBITA Test Lab",
  robots: { index: false, follow: false, noarchive: true }
};

const agents = [
  ["Insight", "تحليل البيانات والرؤى"],
  ["Ledger", "الفواتير والعمليات المالية"],
  ["Stock", "المخزون وحركة المنتجات"],
  ["Pulse", "متابعة الأداء والمهام"],
  ["Reach", "التواصل والوصول للعملاء"],
  ["Echo", "المساعد والمحادثة"]
];

export default async function TestLabPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("memberships")
    .select("organization_id,role,organizations!inner(name,username,plan_code,subscription_status,features_enabled)")
    .eq("user_id", user.id)
    .eq("organizations.username", "orbita_tester")
    .maybeSingle();

  const organization = Array.isArray(membership?.organizations)
    ? membership.organizations[0]
    : membership?.organizations;

  if (!membership || !organization || organization.plan_code !== "business") notFound();

  return <main className="dashboard-shell" style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px" }}>
    <header className="dash-top">
      <Link href="/dashboard" className="auth-brand">ORBITA</Link>
      <span className="org-badge ok">PRIVATE TEST LAB</span>
    </header>
    <section className="dash-welcome">
      <p className="eyebrow">Restricted workspace</p>
      <h1>ORBITA Test Lab</h1>
      <p>بيئة اختبار منفصلة لحساب الاختبار. لا تمنح هذه الصفحة صلاحيات إدارة المنصة ولا تعرض بيانات شركات أخرى.</p>
    </section>
    <section className="dash-grid">
      <article><div><span>Workspace</span><strong>{organization.name}</strong></div></article>
      <article><div><span>Plan</span><strong>Business Test</strong></div></article>
      <article><div><span>Access</span><strong>{organization.subscription_status === "active" && organization.features_enabled ? "Enabled" : "Review required"}</strong></div></article>
    </section>
    <section className="dash-panel">
      <div className="panel-title-row"><h2>Business agents</h2><Link href="/dashboard" className="panel-link">Open workspace</Link></div>
      <div className="dash-grid">{agents.map(([name, description]) => <article key={name}><div><strong>{name}</strong><span>{description}</span></div></article>)}</div>
    </section>
    <section className="dash-panel">
      <div className="panel-title-row"><h2>Orbita Chat</h2><Link href="/dashboard#orbita-chat" className="panel-link">Open chat</Link></div>
      <p>المحادثة متاحة من مساحة العمل. تعتمد الاستجابة على إعدادات مزود الذكاء الاصطناعي ورصيد الحساب.</p>
    </section>
    <p className="dash-note">هذه مساحة اختبار فقط. استخدم بيانات تجريبية ولا تدخل بيانات عملاء حقيقيين.</p>
  </main>;
}
