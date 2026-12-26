import { createHmac, timingSafeEqual } from "node:crypto";

export const ORBITA_ADMIN_COOKIE = "orbita_admin_session";
const SESSION_TTL_SECONDS = 8 * 60 * 60;

type AdminSession = { username: string; exp: number };

function sessionSecret() {
  const value = process.env.ORBITA_ADMIN_SESSION_SECRET?.trim();
  if (!value || value.length < 32) throw new Error("Admin session signing is not configured.");
  return value;
}

export function createAdminSessionToken(username: string) {
  const payload: AdminSession = {
    username: username.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", sessionSecret()).update(encoded).digest("base64url");
  return { token: encoded + "." + signature, maxAge: SESSION_TTL_SECONDS };
}

export function readAdminSession(request: Request): AdminSession | null {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const raw = cookieHeader.split(";").map(part => part.trim())
      .find(part => part.startsWith(ORBITA_ADMIN_COOKIE + "="))
      ?.slice(ORBITA_ADMIN_COOKIE.length + 1);
    if (!raw) return null;
    const [encoded, signature] = raw.split(".");
    if (!encoded || !signature) return null;
    const expected = createHmac("sha256", sessionSecret()).update(encoded).digest();
    const supplied = Buffer.from(signature, "base64url");
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as AdminSession;
    if (!payload || typeof payload.username !== "string" || !Number.isInteger(payload.exp) || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function adminCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge
  };
}
