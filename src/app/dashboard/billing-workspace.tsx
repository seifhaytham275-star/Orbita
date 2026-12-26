"use client";
import { useEffect, useMemo, useState } from "react";

type Plan = { code: string; name: string; monthly_price: number; currency: string; limits: Record<string, number>; features: Record<string, unknown> };
type Org = { organization_id: string; role: string; organizations: { name: string; plan_code: string; subscription_status: string; subscription_ends_at: string | null; trial_ends_at: string | null } | null };
type Payment = { id: string; status: string; amount: number; plan_code: string; created_at: string };
type BillingData = { plans: Plan[]; organizations: Org[]; payments: Payment[]; instapay?: { receiverIdentifier: string; enabled: boolean }; support?: { whatsappNumber: string; whatsappEnabled: boolean } };

const money = (amount: number, currency = "EGP") => new Intl.NumberFormat("ar-EG", { style: "currency", currency }).format(amount);

export default function BillingWorkspace({ organizationId }: { organizationId: string | null }) {
  const [data, setData] = useState<BillingData>({ plans: [], organizations: [], payments: [] });
  const [planCode, setPlanCode] = useState("pro");
  const [months, setMonths] = useState(1);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/payments", { cache: "no-store", signal: controller.signal })
      .then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "تعذر تحميل الاشتراكات"); return d; })
      .then(d => setData({ plans: d.plans ?? [], organizations: d.organizations ?? [], payments: d.payments ?? [], instapay: d.instapay, support: d.support }))
      .catch(e => { if (e.name !== "AbortError") setError(e.message || "تعذر تحميل بيانات الدفع."); });
    return () => controller.abort();
  }, []);

  const org = data.organizations.find(o => o.organization_id === organizationId) ?? data.organizations[0];
  const orgId = organizationId || org?.organization_id || "";
  const canManageBilling = Boolean(org && ["owner", "manager"].includes(org.role));
  const plan = useMemo(() => data.plans.find(p => p.code === planCode), [data.plans, planCode]);
  const total = Number(plan?.monthly_price || 0) * months;
  const receiver = data.instapay?.receiverIdentifier ?? "";
  const supportNumber = data.support?.whatsappNumber ?? "";
  const whatsappUrl = paymentId && data.support?.whatsappEnabled
    ? `https://wa.me/${supportNumber}?text=${encodeURIComponent(`مرحبًا، أرسل إثبات تحويل اشتراك Orbita. رقم طلب الدفع: ${paymentId}.`)}`
    : "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!orgId || !canManageBilling) { setError("إدارة الاشتراك متاحة لمالك الشركة أو المدير فقط."); return; }
    if (!data.instapay?.enabled) { setError("الدفع غير متاح حاليًا. تواصل مع دعم Orbita."); return; }
    setBusy(true); setError(""); setMessage(""); setPaymentId(null);
    try {
      const r = await fetch("/api/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ organizationId: orgId, planCode, billingPeriodMonths: months }) });
      const d = await r.json();
      if (!r.ok) {
        if (d.payment?.id) setPaymentId(d.payment.id);
        throw new Error(d.error || "تعذر تسجيل طلب الدفع");
      }
      setPaymentId(d.payment.id);
      setMessage(d.message || d.warning || `تم تسجيل الطلب رقم ${d.payment.id}.`);
      setData(current => ({ ...current, payments: [d.payment, ...current.payments.filter(p => p.id !== d.payment.id)] }));
    } catch (e) { setError(e instanceof Error ? e.message : "حدث خطأ أثناء تسجيل الطلب."); }
    finally { setBusy(false); }
  }

  return <section className="dash-panel" dir="rtl">
    <div className="panel-title-row"><h2>الباقات والاشتراك</h2><span className="muted">الأسعار من إعدادات Orbita الرسمية</span></div>
    <p>اختر الباقة ومدة الاشتراك. لا يتم تفعيل الاشتراك إلا بعد التحقق من التحويل واعتماده من إدارة Orbita.</p>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
    <div className="pricing-grid">{data.plans.map(p => <article className="plan-card" key={p.code}>
      <h3>{p.name}</h3><strong>{p.monthly_price === 0 ? "مجاني" : `${money(p.monthly_price, p.currency)} / شهر`}</strong>
      <p>المستخدمون: {p.limits.max_users ?? "—"} · مهام Astro شهريًا: {p.limits.max_agent_tasks_month ?? "—"}</p>
      <p>الوكلاء: {Array.isArray(p.features.agents) ? (p.features.agents as string[]).join("، ") : "—"}</p>
    </article>)}</div>
    <form onSubmit={submit} className="auth-form">
      <label>الباقة<select value={planCode} onChange={e => setPlanCode(e.target.value)}>{data.plans.filter(p => p.monthly_price > 0).map(p => <option key={p.code} value={p.code}>{p.name}</option>)}</select></label>
      <label>مدة الاشتراك<select value={months} onChange={e => setMonths(Number(e.target.value))}>{[1, 3, 6, 12].map(m => <option key={m} value={m}>{m} {m === 1 ? "شهر" : "شهور"}</option>)}</select></label>
      <p><strong>المبلغ المطلوب: {money(total, plan?.currency || "EGP")}</strong></p>
      {data.instapay?.enabled ? <div className="notice">
        <strong>بيانات التحويل عبر InstaPay</strong><p dir="ltr">{receiver}</p>
        <button type="button" className="secondary-action" onClick={() => void navigator.clipboard?.writeText(receiver)}>نسخ بيانات التحويل</button>
      </div> : <div className="notice notice-error">الدفع عبر InstaPay غير مهيأ حاليًا. لن يتم استقبال طلبات دفع حتى يتم ضبط بيانات التحويل من إعدادات الخادم.</div>}
      <div className="notice"><strong>إثبات التحويل</strong>
        {paymentId && whatsappUrl ? <><p>تم تسجيل طلبك. أرسل إثبات التحويل ورقم الطلب إلى دعم Orbita.</p><a className="secondary-action" href={whatsappUrl} target="_blank" rel="noreferrer">إرسال الإثبات عبر WhatsApp</a></>
          : paymentId ? <p>تم تسجيل الطلب رقم {paymentId}. قناة WhatsApp غير مهيأة حاليًا؛ احتفظ برقم الطلب وتواصل مع دعم Orbita.</p>
          : <p>بعد تسجيل الطلب سيظهر رابط إرسال الإثبات إذا كانت قناة دعم WhatsApp مهيأة.</p>}
      </div>
      <button disabled={busy || !plan || !data.instapay?.enabled || !canManageBilling}>{busy ? "جارٍ تسجيل الطلب..." : "تسجيل طلب مراجعة الدفع"}</button>
    </form>
    {message && <p className="ops-success" role="status">{message}</p>}
    <h3>سجل عمليات الدفع</h3>
    {data.payments.length ? <ul>{data.payments.map(p => <li key={p.id}>{p.plan_code} · {money(p.amount)} · {p.status === "pending_review" ? "قيد المراجعة" : p.status === "paid" ? "تم التأكيد" : p.status === "rejected" ? "مرفوض" : p.status} · {new Date(p.created_at).toLocaleDateString("ar-EG")}</li>)}</ul> : <p className="muted">لا توجد عمليات دفع مسجلة بعد.</p>}
  </section>;
}
