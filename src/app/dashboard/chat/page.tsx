import { redirect } from "next/navigation";
import Link from "next/link";
import ChatWorkspace from "../chat-workspace";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function OrbitaChatPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("memberships")
    .select("organization_id,organizations(plan_code,subscription_status,features_enabled,trial_ends_at,subscription_ends_at)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const organization = Array.isArray(membership?.organizations)
    ? membership.organizations[0]
    : membership?.organizations;
  const accessEndsAt = organization?.subscription_ends_at ?? organization?.trial_ends_at;
  const accessEndsAtMs = accessEndsAt ? Date.parse(accessEndsAt) : Number.NaN;
  const hasActiveAccess = Boolean(
    organization &&
    organization.plan_code === "business" &&
    organization.features_enabled &&
    ["active", "trial"].includes(organization.subscription_status || "") &&
    Number.isFinite(accessEndsAtMs) &&
    accessEndsAtMs > Date.now()
  );

  // Keep the page gate consistent with /api/chat so expired or disabled plans
  // never land on a chat screen that can only return a 403.
  if (!hasActiveAccess || !membership?.organization_id) redirect("/dashboard");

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
      <ChatWorkspace organizationId={membership.organization_id} planCode="business" />
    </main>
  );
}
