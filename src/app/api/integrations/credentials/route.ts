import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { encryptUserApiKey } from "@/lib/ai/user-openrouter-key";
import { platformFetch } from "@/lib/integrations/platform-token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Provider = "supabase" | "vercel";
const providers: Provider[] = ["supabase", "vercel"];
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
async function session() {
  const db = await createSupabaseServerClient();
  const { data: { user } } = await db.auth.getUser();
  return { db, user };
}
export async function GET() {
  const { db, user } = await session();
  if (!user) return fail("سجّل الدخول أولًا.", 401);
  const { data, error } = await db.from("platform_integrations").select("provider,updated_at").eq("user_id", user.id);
  if (error) return fail("تعذر تحميل حالة التكاملات. طبّق migration رقم 0027.", 503);
  return NextResponse.json({ integrations: Object.fromEntries(providers.map(p => {
    const row = data?.find(x => x.provider === p);
    return [p, { connected: Boolean(row), updatedAt: row?.updated_at ?? null }];
  })) });
}
export async function POST(request: Request) {
  const { db, user } = await session();
  if (!user) return fail("سجّل الدخول أولًا.", 401);
  const body = await request.json().catch(() => null) as { provider?: unknown; token?: unknown } | null;
  if (!body || !providers.includes(body.provider as Provider)) return fail("نوع التكامل غير صالح.");
  if (typeof body.token !== "string" || body.token.trim().length < 12 || body.token.trim().length > 4000) return fail("أدخل access token صالحًا.");
  const provider = body.provider as Provider;
  const rawToken = body.token.trim();
  try {
    await platformFetch(provider === "supabase" ? "https://api.supabase.com/v1/projects" : "https://api.vercel.com/v9/projects?limit=1", rawToken);
  } catch (e) { return fail(e instanceof Error ? `تعذر التحقق من المفتاح: ${e.message}` : "المفتاح غير صالح أو لا يملك الصلاحيات المطلوبة.", 401); }
  let encrypted: ReturnType<typeof encryptUserApiKey>;
  try { encrypted = encryptUserApiKey(rawToken); }
  catch (e) { return fail(e instanceof Error ? e.message : "تعذر تشفير المفتاح.", 500); }
  const { error } = await db.from("platform_integrations").upsert({
    user_id: user.id, provider, ...encrypted, updated_at: new Date().toISOString()
  }, { onConflict: "user_id,provider" });
  if (error) return fail("تعذر حفظ بيانات التكامل. تأكد من تطبيق migration رقم 0027.", 503);
  return NextResponse.json({ saved: true, provider });
}
export async function DELETE(request: Request) {
  const { db, user } = await session();
  if (!user) return fail("سجّل الدخول أولًا.", 401);
  const body = await request.json().catch(() => null) as { provider?: unknown } | null;
  if (!body || !providers.includes(body.provider as Provider)) return fail("نوع التكامل غير صالح.");
  const { error } = await db.from("platform_integrations").delete().eq("user_id", user.id).eq("provider", body.provider);
  if (error) return fail("تعذر فصل التكامل.", 503);
  return NextResponse.json({ deleted: true, provider: body.provider });
}
