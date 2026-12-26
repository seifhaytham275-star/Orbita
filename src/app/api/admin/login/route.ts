import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { adminCookieOptions, createAdminSessionToken, isSameOriginRequest, ORBITA_ADMIN_COOKIE } from "@/lib/admin/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Admin database access is not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "الطلب غير صالح." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const input = body && typeof body === "object" && !Array.isArray(body)
    ? body as { username?: unknown; password?: unknown } : null;
  const username = typeof input?.username === "string" ? input.username.trim() : "";
  const password = typeof input?.password === "string" ? input.password : "";
  if (!/^[A-Za-z0-9_.-]{3,64}$/.test(username) || password.length < 12 || password.length > 200) {
    return NextResponse.json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة." }, { status: 401 });
  }

  try {
    const supabase = getAdminClient();
    const { data: valid, error } = await supabase.rpc("orbita_verify_admin_login", {
      p_username: username,
      p_password: password
    });
    if (error || valid !== true) return NextResponse.json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة." }, { status: 401 });

    const session = createAdminSessionToken(username);
    const response = NextResponse.json({ authenticated: true, username: username.toLowerCase() });
    response.cookies.set(ORBITA_ADMIN_COOKIE, session.token, adminCookieOptions(session.maxAge));
    return response;
  } catch {
    return NextResponse.json({ error: "خدمة تسجيل دخول الإدارة غير متاحة حاليًا." }, { status: 503 });
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}
