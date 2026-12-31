import { NextResponse } from "next/server";
import { verifyPassword } from "@/server/auth/password";
import { checkRateLimit, getClientIp } from "@/server/auth/rateLimit";
import { toPublicUser } from "@/server/auth/serialize";
import { buildSessionCookieHeader, createSessionToken } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { userRepo } from "@/server/db/repositories/userRepo";

export async function POST(req: Request) {
  try {
    const rl = checkRateLimit(`login:${getClientIp(req)}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many sign-in attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json({ success: false, error: "Email and password are required." }, { status: 400 });
    }

    const user = await userRepo.findByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ success: false, error: "Invalid email or password." }, { status: 401 });
    }

    const updated = await userRepo.updateProfile(user.id, { lastLoginAt: new Date().toISOString() });
    await auditRepo.log({
      actorId: user.id,
      actorEmail: user.email,
      action: "auth.login",
      details: `Signed in as ${user.role}`,
    });

    const token = createSessionToken(updated || user);
    const res = NextResponse.json({ success: true, user: toPublicUser(updated || user) });
    res.cookies.set(buildSessionCookieHeader(token, req));
    return res;
  } catch (err) {
    console.error("[API /auth/login] Error:", err);
    return NextResponse.json({ success: false, error: "Sign in failed." }, { status: 500 });
  }
}
