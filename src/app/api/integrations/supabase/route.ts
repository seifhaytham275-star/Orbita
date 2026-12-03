import { NextResponse } from "next/server";
import { getPlatformToken, platformFetch } from "@/lib/integrations/platform-token";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function GET() {
  try {
    const token = await getPlatformToken("supabase");
    if (!token) return fail("وصّل حساب Supabase أولًا.", 409);
    const result = await platformFetch("https://api.supabase.com/v1/projects", token);
    const rows = Array.isArray(result) ? result as Record<string, unknown>[] : [];
    const projects = rows.map(p => ({
      id: typeof p.id === "string" ? p.id : "",
      name: typeof p.name === "string" ? p.name : "Unnamed project",
      region: typeof p.region === "string" ? p.region : null,
      status: typeof p.status === "string" ? p.status : null,
      createdAt: typeof p.created_at === "string" ? p.created_at : null
    }));
    return NextResponse.json({ projects });
  } catch (e) { return fail(e instanceof Error ? e.message : "تعذر الاتصال بـ Supabase.", 502); }
}
export async function POST(request: Request) {
  try {
    const token = await getPlatformToken("supabase");
    if (!token) return fail("وصّل حساب Supabase أولًا.", 409);
    const body = await request.json().catch(() => null) as { projectRef?: unknown; query?: unknown } | null;
    if (typeof body?.projectRef !== "string" || !/^[a-z0-9]{20}$/.test(body.projectRef)) return fail("معرّف مشروع Supabase غير صالح.");
    if (typeof body.query !== "string" || body.query.length > 4000) return fail("الاستعلام غير صالح.");
    const query = body.query.trim();
    // Restrict the console to simple reads over public-schema tables; no functions or subqueries.
    const unsafeSyntax = /[;()'"]|--|\/\*|\*\//.test(query);
    const unsafeWords = /\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|execute|call|copy|into|for\s+update)\b/i.test(query);
    const nonPublicTable = /\b(from|join)\s+(?!public\.)[a-z_][a-z0-9_.]*/i.test(query);
    if (!/^select\b/i.test(query) || unsafeSyntax || unsafeWords || nonPublicTable) {
      return fail("المسموح استعلام SELECT بسيط على جداول public فقط. الدوال وsubqueries وأوامر التعديل غير مدعومة.");
    }
    const result = await platformFetch(`https://api.supabase.com/v1/projects/${body.projectRef}/database/query`, token, {
      method: "POST", body: JSON.stringify({ query })
    });
    return NextResponse.json({ result });
  } catch (e) { return fail(e instanceof Error ? e.message : "فشل تنفيذ استعلام القراءة.", 502); }
}
