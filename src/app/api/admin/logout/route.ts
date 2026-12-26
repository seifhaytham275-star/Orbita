import { NextResponse } from "next/server";
import { adminCookieOptions, ORBITA_ADMIN_COOKIE, isSameOriginRequest } from "@/lib/admin/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "الطلب غير صالح." }, { status: 403 });
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ORBITA_ADMIN_COOKIE, "", adminCookieOptions(0));
  return response;
}
