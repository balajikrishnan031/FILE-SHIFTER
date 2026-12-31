import crypto from "crypto";
import { cookies } from "next/headers";
import { SERVER_CONFIG } from "@/server/config";
import type { PublicUser, UserRole } from "@/shared/types";
import { userRepo } from "@/server/db/repositories/userRepo";
import { toPublicUser } from "./serialize";

interface SessionPayload {
  sub: string;
  role: UserRole;
  email: string;
  exp: number;
}

function sign(data: string): string {
  return crypto
    .createHmac("sha256", SERVER_CONFIG.sessionSecret)
    .update(data)
    .digest("base64url");
}

export function createSessionToken(user: { id: string; role: UserRole; email: string }): string {
  const payload: SessionPayload = {
    sub: user.id,
    role: user.role,
    email: user.email,
    exp: Date.now() + SERVER_CONFIG.sessionTtlDays * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expected = sign(encoded);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8")) as SessionPayload;
    if (!payload.sub || !payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function isSecureRequest(req?: Request): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  if (!req) return SERVER_CONFIG.isProduction;
  const proto = req.headers.get("x-forwarded-proto") || "";
  if (proto) return proto.split(",")[0].trim() === "https";
  return req.url.startsWith("https://");
}

export function buildSessionCookieHeader(token: string, req?: Request) {
  return {
    name: SERVER_CONFIG.sessionCookieName,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureRequest(req),
    path: "/",
    maxAge: SERVER_CONFIG.sessionTtlDays * 24 * 60 * 60,
  };
}

export function buildClearSessionCookie(req?: Request) {
  return {
    name: SERVER_CONFIG.sessionCookieName,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureRequest(req),
    path: "/",
    maxAge: 0,
  };
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SERVER_CONFIG.sessionCookieName)?.value;
  return verifySessionToken(token);
}

export async function getAuthenticatedUser(): Promise<PublicUser | null> {
  const payload = await getSessionPayload();
  if (!payload) return null;
  const user = await userRepo.findById(payload.sub);
  if (!user) return null;
  return toPublicUser(user);
}
