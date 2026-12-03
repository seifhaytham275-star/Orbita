"use client";

import { FormEvent, useCallback, useEffect, useState, type CSSProperties } from "react";

type Provider = "supabase" | "vercel";
type IntegrationStatus = { connected: boolean; updatedAt: string | null };
type SupabaseProject = { id: string; name: string; region?: string; status?: string };
type VercelProject = { id: string; name: string; framework?: string | null; productionDomain?: string | null };
type Deployment = { id: string; name: string; state: string; target?: string; url?: string; createdAt?: number };

const panel: CSSProperties = { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 16, padding: 22, minWidth: 0 };
const field: React.CSSProperties = { width: "100%", minHeight: 42, padding: "10px 12px", border: "1px solid var(--line-strong)", borderRadius: 10, background: "var(--bg-soft)", color: "var(--text)" };
const action: React.CSSProperties = { minHeight: 40, padding: "0 15px", border: "1px solid var(--line-strong)", borderRadius: 10, background: "var(--surface-2)", color: "var(--text)", cursor: "pointer", fontWeight: 650 };
const primary: React.CSSProperties = { ...action, background: "var(--accent)", color: "var(--on-accent)", borderColor: "var(--accent)" };

export default function IntegrationsWorkspace() {
  const [status, setStatus] = useState<Record<Provider, IntegrationStatus>>({
    supabase: { connected: false, updatedAt: null }, vercel: { connected: false, updatedAt: null }
  });
  const [tokens, setTokens] = useState<Record<Provider, string>>({ supabase: "", vercel: "" });
  const [projects, setProjects] = useState<SupabaseProject[]>([]);
  const [vercelProjects, setVercelProjects] = useState<VercelProject[]>([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [deploymentLogs, setDeploymentLogs] = useState<Record<string, unknown>>({});
  const [loadingLogs, setLoadingLogs] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [sql, setSql] = useState("select 1 as connection_test");
  const [sqlResult, setSqlResult] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadStatus = useCallback(async () => {
    const response = await fetch("/api/integrations/credentials", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "تعذر تحميل حالة التكاملات.");
    setStatus(data.integrations);
  }, []);

  const loadSupabase = useCallback(async () => {
    const response = await fetch("/api/integrations/supabase", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "تعذر تحميل مشاريع Supabase.");
    setProjects(data.projects || []);
    if (!selectedProject && data.projects?.[0]?.id) setSelectedProject(data.projects[0].id);
  }, [selectedProject]);

  const loadVercel = useCallback(async () => {
    const response = await fetch("/api/integrations/vercel", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "تعذر تحميل بيانات Vercel.");
    setVercelProjects(data.projects || []);
    setDeployments(data.deployments || []);
  }, []);

  const refreshAll = useCallback(async () => {
    setBusy(true); setError(""); setNotice("");
    try {
      await loadStatus();
      const [s, v] = await Promise.allSettled([loadSupabase(), loadVercel()]);
      const messages = [s, v].filter((x): x is PromiseRejectedResult => x.status === "rejected")
        .map(x => x.reason instanceof Error ? x.reason.message : "تعذر تحميل بيانات أحد التكاملات.");
      if (messages.length) setError(messages.join(" · "));
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر تحميل التكاملات."); }
    finally { setBusy(false); }
  }, [loadStatus, loadSupabase, loadVercel]);

  useEffect(() => { void refreshAll(); }, [refreshAll]);

  async function connect(event: FormEvent<HTMLFormElement>, provider: Provider) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/integrations/credentials", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, token: tokens[provider] })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر حفظ المفتاح.");
      setTokens(old => ({ ...old, [provider]: "" }));
      await loadStatus();
      if (provider === "supabase") await loadSupabase(); else await loadVercel();
      setNotice(provider === "supabase" ? "تم حفظ مفتاح Supabase المشفّر." : "تم حفظ مفتاح Vercel المشفّر.");
    } catch (e) { setError(e instanceof Error ? e.message : "حدث خطأ."); }
    finally { setBusy(false); }
  }

  async function disconnect(provider: Provider) {
    if (!window.confirm(provider === "supabase" ? "هل تريد فصل Supabase؟" : "هل تريد فصل Vercel؟")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/integrations/credentials", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر فصل التكامل.");
      await loadStatus();
      if (provider === "supabase") setProjects([]); else { setVercelProjects([]); setDeployments([]); }
      setNotice("تم فصل التكامل وحذف بيانات اعتماده المحفوظة.");
    } catch (e) { setError(e instanceof Error ? e.message : "حدث خطأ."); }
    finally { setBusy(false); }
  }

  async function viewDeploymentLogs(deploymentId: string) {
    setLoadingLogs(deploymentId); setError("");
    try {
      const response = await fetch(`/api/integrations/vercel?deploymentId=${encodeURIComponent(deploymentId)}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر تحميل build logs.");
      setDeploymentLogs(old => ({ ...old, [deploymentId]: data.events }));
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر تحميل build logs."); }
    finally { setLoadingLogs(""); }
  }

  async function runReadQuery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!selectedProject) return;
    setBusy(true); setError(""); setSqlResult(null);
    try {
      const response = await fetch("/api/integrations/supabase", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectRef: selectedProject, query: sql })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "فشل الاستعلام.");
      setSqlResult(data.result);
    } catch (e) { setError(e instanceof Error ? e.message : "فشل الاستعلام."); }
    finally { setBusy(false); }
  }

  return <section id="integrations" style={{ display: "grid", gap: 18, scrollMarginTop: 100, marginTop: 28 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
      <div><p className="eyebrow">PLATFORM INTEGRATIONS</p><h2 style={{ fontSize: 26 }}>Supabase &amp; Vercel</h2><p className="ops-muted">إدارة خدمات البنية التحتية من داخل Orbita.</p></div>
      <button type="button" style={action} onClick={() => void refreshAll()} disabled={busy}>تحديث البيانات</button>
    </div>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
    {notice && <p className="ops-success" role="status">{notice}</p>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,360px),1fr))", gap: 16 }}>
      <article style={panel}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}><div><p className="eyebrow">DATABASE PLATFORM</p><h3 style={{ fontSize: 21 }}>Supabase</h3></div><span className="org-badge">{status.supabase.connected ? "متصل" : "غير متصل"}</span></div>
        <p className="ops-muted" style={{ margin: "10px 0 16px" }}>المشاريع، المنطقة، الحالة، واستعلامات SQL للقراءة فقط.</p>
        {!status.supabase.connected ? <form onSubmit={e => void connect(e, "supabase")} style={{ display: "grid", gap: 10 }}>
          <label style={{ display: "grid", gap: 6, color: "var(--muted)", fontSize: 13 }}>Supabase Personal Access Token<input style={field} type="password" autoComplete="off" value={tokens.supabase} onChange={e => setTokens(v => ({ ...v, supabase: e.target.value }))} placeholder="sbp_..." required /></label>
          <button style={primary} disabled={busy || !tokens.supabase.trim()}>حفظ وربط Supabase</button>
          <small className="ops-muted">يُحفظ المفتاح مشفّرًا لكل حساب، ولا يظهر مرة أخرى بعد الحفظ.</small>
        </form> : <div style={{ display: "grid", gap: 10 }}>
          <div className="ops-inline"><span className="ops-muted">المشاريع المتاحة</span><strong>{projects.length}</strong><button type="button" style={action} onClick={() => void loadSupabase()} disabled={busy}>تحديث</button></div>
          {projects.map(p => <div key={p.id} className="ops-record"><b>{p.name}</b><span>{p.region || "منطقة غير محددة"} · {p.status || "حالة غير معروفة"}</span><small>Project ref: {p.id}</small></div>)}
          <form onSubmit={runReadQuery} style={{ display: "grid", gap: 9, marginTop: 10 }}>
            <h4>SQL Read Console</h4>
            <label style={{ display: "grid", gap: 6, color: "var(--muted)", fontSize: 13 }}>المشروع<select style={field} value={selectedProject} onChange={e => setSelectedProject(e.target.value)}>{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
            <textarea style={{ ...field, minHeight: 105, fontFamily: "monospace", direction: "ltr" }} value={sql} onChange={e => setSql(e.target.value)} spellCheck={false} />
            <small className="ops-muted">للقراءة فقط: SELECT وWITH. أوامر التعديل والـ migrations غير متاحة من هذه الواجهة.</small>
            <button style={primary} disabled={busy || !selectedProject || !sql.trim()}>تشغيل استعلام القراءة</button>
            {sqlResult !== null && <pre style={{ ...field, maxHeight: 260, overflow: "auto", whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: 12 }}>{JSON.stringify(sqlResult, null, 2)}</pre>}
          </form>
          <button type="button" style={action} disabled={busy} onClick={() => void disconnect("supabase")}>فصل Supabase</button>
        </div>}
      </article>
      <article style={panel}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}><div><p className="eyebrow">DEPLOYMENT PLATFORM</p><h3 style={{ fontSize: 21 }}>Vercel</h3></div><span className="org-badge">{status.vercel.connected ? "متصل" : "غير متصل"}</span></div>
        <p className="ops-muted" style={{ margin: "10px 0 16px" }}>مشاريع Vercel وآخر deployments وحالات النشر وروابطها.</p>
        {!status.vercel.connected ? <form onSubmit={e => void connect(e, "vercel")} style={{ display: "grid", gap: 10 }}>
          <label style={{ display: "grid", gap: 6, color: "var(--muted)", fontSize: 13 }}>Vercel Access Token<input style={field} type="password" autoComplete="off" value={tokens.vercel} onChange={e => setTokens(v => ({ ...v, vercel: e.target.value }))} placeholder="Paste Vercel token" required /></label>
          <button style={primary} disabled={busy || !tokens.vercel.trim()}>حفظ وربط Vercel</button>
          <small className="ops-muted">يُحفظ المفتاح مشفّرًا لكل حساب، ولا يظهر مرة أخرى بعد الحفظ.</small>
        </form> : <div style={{ display: "grid", gap: 10 }}>
          <div className="ops-inline"><span className="ops-muted">المشاريع</span><strong>{vercelProjects.length}</strong><button type="button" style={action} onClick={() => void loadVercel()} disabled={busy}>تحديث</button></div>
          {vercelProjects.map(p => <div key={p.id} className="ops-record"><b>{p.name}</b><span>{p.framework || "Framework غير محدد"}</span>{p.productionDomain && <a href={`https://${p.productionDomain}`} target="_blank" rel="noreferrer">{p.productionDomain}</a>}</div>)}
          <h4 style={{ marginTop: 10 }}>أحدث عمليات النشر</h4>
          {deployments.map(d => <div key={d.id} className="ops-record"><b>{d.name}</b><span>{d.state} · {d.target || "preview"}</span>{d.url && <a href={`https://${d.url}`} target="_blank" rel="noreferrer">{d.url}</a>}<small>{d.createdAt ? new Date(d.createdAt).toLocaleString("ar-EG") : ""}</small><button type="button" style={action} disabled={busy || loadingLogs === d.id} onClick={() => void viewDeploymentLogs(d.id)}>{loadingLogs === d.id ? "تحميل السجلات..." : "عرض build logs"}</button>{deploymentLogs[d.id] !== undefined && <pre style={{ ...field, maxHeight: 220, overflow: "auto", whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: 11, direction: "ltr" }}>{JSON.stringify(deploymentLogs[d.id], null, 2)}</pre>}</div>)}
          {!deployments.length && <p className="ops-muted">لا توجد عمليات نشر ظاهرة.</p>}
          <button type="button" style={action} disabled={busy} onClick={() => void disconnect("vercel")}>فصل Vercel</button>
        </div>}
      </article>
    </div>
    <p className="ops-footnote">ملاحظة أمان: استخدم access tokens محدودة الصلاحيات. مفاتيح التكامل لا تُرسل إلى المتصفح بعد الحفظ. تنفيذ migrations أو إنشاء deployments يحتاج مرحلة موافقة مستقلة قبل تفعيلها.</p>
  </section>;
}
