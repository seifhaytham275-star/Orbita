import { redirect } from "next/navigation";
import Link from "next/link";
import ChatWorkspace from "../chat-workspace";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function OrbitaChatPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: memberships } = await supabase
    .from("memberships")
    .select("organization_id")
    .eq("user_id", user.id);
  const organizationId = memberships?.[0]?.organization_id ?? null;
  const { data: organization } = organizationId
    ? await supabase.from("organizations").select("plan_code").eq("id", organizationId).maybeSingle()
    : { data: null };
  const planCode = organization?.plan_code ?? "free";

  if (planCode !== "business") redirect("/dashboard");

  return (
    <main className="dashboard-shell">
      <header className="dash-top">
        <Link href="/dashboard" className="auth-brand">ORBITA</Link>
        <div className="dash-header-actions">
          <Link href="/dashboard" className="settings-header-link">العودة للوحة التحكم</Link>
          <Link href="/dashboard/settings" className="settings-header-link">الإعدادات</Link>
        </div>
      </header>
      <nav className="dash-subnav" aria-label="التنقل">
        <Link href="/dashboard">لوحة التحكم</Link>
        <Link href="/dashboard/chat" className="active">Orbita Chat</Link>
      </nav>
      <ChatWorkspace organizationId={organizationId} planCode={planCode} />
    </main>
  );
}
