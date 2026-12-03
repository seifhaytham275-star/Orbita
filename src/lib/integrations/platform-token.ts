import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { decryptUserApiKey } from "@/lib/ai/user-openrouter-key";

export type PlatformProvider = "supabase" | "vercel";
export async function getPlatformToken(provider: PlatformProvider): Promise<string | null> {
  const db = await createSupabaseServerClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  const { data, error } = await db.from("platform_integrations")
    .select("encrypted_key,iv,auth_tag")
    .eq("user_id", user.id).eq("provider", provider).maybeSingle();
  if (error) throw new Error("تعذر قراءة بيانات التكامل.");
  if (!data) return null;
  return decryptUserApiKey(data);
}
export async function platformFetch(url: string, token: string, init: RequestInit = {}) {
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers
    },
    cache: "no-store"
  });
  const raw = await response.text();
  let payload: unknown;
  try { payload = raw ? JSON.parse(raw) : {}; } catch { payload = { message: raw.slice(0, 500) }; }
  if (!response.ok) {
    const detail = payload && typeof payload === "object" && "message" in payload
      ? String((payload as { message: unknown }).message) : `HTTP ${response.status}`;
    throw new Error(detail.slice(0, 300));
  }
  return payload as any;
}
