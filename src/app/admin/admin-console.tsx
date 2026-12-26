"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

type Payment = {
  id: string;
  amount: number;
  currency: string;
  plan_code: string;
  billing_period_months: number;
  status: string;
  method: string;
  created_at: string;
  organizations?: { name?: string; username?: string } | null;
};
type Dashboard = { admin: { username: string }; stats: { pendingPayments: number; organizations: number; activeOrganizations: number }; payments: Payment[] };
const money = (amount: number, currency: string) => new Intl.NumberFormat("ar-EG", { style: "currency", currency }).format(amount);

export default function AdminConsole() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [busy, setBusy] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/payments", { cache: "no-store" });
    if (response.status === 401) { setDashboard(null); return; }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "تعذر تحميل لوحة الإدارة.");
    setDashboard(data);
  }, []);

  useEffect(() => { void load().catch(e => setError(e instanceof Error ? e.message : "تعذر تحميل لوحة الإدارة.")); }, [load]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر تسجيل الدخول.");
      setPassword("");
      await load();
      setNotice("تم تسجيل الدخول إلى لوحة Orbita.");
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر تسجيل الدخول."); }
    finally { setBusy(false); }
  }

  async function review(payment: Payment, decision: "paid" | "rejected") {
    const action = decision === "paid" ? "تأكيد استلام التحويل وتفعيل الاشتراك" : "رفض طلب الدفع";
    if (!window.confirm(`${action}؟\n${payment.plan_code.toUpperCase()} · ${money(payment.amount, payment.currency)}\nرقم الطلب: ${payment.id}`)) return;
    setBusy(true); setActiveId(payment.id); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/payments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId: payment.id, decision })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر تنفيذ المراجعة.");
      setNotice(decision === "paid" ? "تم اعتماد التحويل وتفعيل الاشتراك." : "تم رفض طلب الدفع.");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر تنفيذ المراجعة."); }
    finally { setBusy(false); setActiveId(""); }
  }

  async function signOut() {
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      setDashboard(null); setPassword(""); setNotice("تم تسجيل الخروج.");
    } catch { setError("تعذر تسجيل الخروج."); }
    finally { setBusy(false); }
  }

  return <main className="orbita-admin" dir="rtl">
    <header className="orbita-admin-header"><Link className="orbita-admin-brand" href="/"><span>O</span> ORBITA <small>ADMIN</small></Link>{dashboard && <div><span>مسجل كـ {dashboard.admin.username}</span><button type="button" onClick={signOut} disabled={busy}>تسجيل الخروج</button></div>}</header>
    {!dashboard ? <section className="orbita-admin-login">
      <p className="orbita-admin-kicker">SECURE PLATFORM ACCESS</p><h1>لوحة إدارة Orbita</h1><p>دخول مخصص لمسؤول المنصة. لا تستخدم بيانات حساب الشركة هنا.</p>
      <form onSubmit={signIn}>
        <label>اسم المستخدم<input autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required minLength={3} maxLength={64}/></label>
        <label>كلمة المرور<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required minLength={12} maxLength={200}/></label>
        <button disabled={busy || !username.trim() || password.length < 12}>{busy ? "جارٍ التحقق..." : "دخول آمن"}</button>
      </form>
    </section> : <section className="orbita-admin-content">
      <div className="orbita-admin-heading"><div><p className="orbita-admin-kicker">PLATFORM OPERATIONS</p><h1>مراجعة المدفوعات</h1><p>تحقق من التحويل خارج المنصة قبل اعتماد أي طلب. الاعتماد يفعّل اشتراك الشركة فورًا.</p></div><button type="button" onClick={() => void load().catch(e => setError(e.message))} disabled={busy}>تحديث البيانات</button></div>
      <div className="orbita-admin-stats">
        <article><span>طلبات قيد المراجعة</span><strong>{dashboard.stats.pendingPayments}</strong></article>
        <article><span>كل الشركات</span><strong>{dashboard.stats.organizations}</strong></article>
        <article><span>شركات نشطة</span><strong>{dashboard.stats.activeOrganizations}</strong></article>
      </div>
      <div className="orbita-admin-panel"><div className="orbita-admin-panel-head"><h2>طلبات الدفع المفتوحة</h2><span>{dashboard.payments.length} طلب</span></div>
        {!dashboard.payments.length ? <p className="orbita-admin-empty">لا توجد طلبات دفع تنتظر المراجعة.</p> : <div className="orbita-admin-table-wrap"><table className="orbita-admin-table"><thead><tr><th>الشركة</th><th>الباقة</th><th>المبلغ</th><th>المدة</th><th>طريقة الدفع</th><th>تاريخ الطلب</th><th>الإجراء</th></tr></thead><tbody>
          {dashboard.payments.map(payment => <tr key={payment.id}>
            <td><strong>{payment.organizations?.name || "شركة غير معروفة"}</strong><small>{payment.organizations?.username || ""}</small></td>
            <td>{payment.plan_code.toUpperCase()}</td><td>{money(payment.amount, payment.currency)}</td><td>{payment.billing_period_months} شهر</td><td>{payment.method === "instapay" ? "InstaPay" : payment.method}</td><td>{new Date(payment.created_at).toLocaleString("ar-EG")}</td>
            <td><div className="orbita-admin-actions"><button type="button" disabled={busy} onClick={() => void review(payment, "paid")}>{activeId === payment.id ? "..." : "اعتماد"}</button><button type="button" className="danger" disabled={busy} onClick={() => void review(payment, "rejected")}>رفض</button></div></td>
          </tr>)}
        </tbody></table></div>}
      </div>
      <p className="orbita-admin-footnote">لا تعتمد طلبًا قبل مطابقة المبلغ والعملة ومرجع التحويل مع سجل InstaPay. قاعدة البيانات تعيد التحقق من قيمة الباقة والمدة قبل تفعيل الاشتراك.</p>
    </section>}
    {error && <p className="orbita-admin-message error" role="alert">{error}</p>}
    {notice && <p className="orbita-admin-message success" role="status">{notice}</p>}
  </main>;
}
