import { NextResponse } from "next/server";
import { hashPassword } from "@/server/auth/password";
import { checkRateLimit, getClientIp } from "@/server/auth/rateLimit";
import { toPublicUser } from "@/server/auth/serialize";
import { buildSessionCookieHeader, createSessionToken } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { userRepo } from "@/server/db/repositories/userRepo";

export async function POST(req: Request) {
  try {
    const rl = checkRateLimit(`register:${getClientIp(req)}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many registration attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (name.length < 2 || name.length > 60) {
      return NextResponse.json({ success: false, error: "Name must be between 2 and 60 characters." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Please enter a valid email address." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ success: false, error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const existing = await userRepo.findByEmail(email);
    if (existing) {
      return NextResponse.json({ success: false, error: "An account with this email already exists." }, { status: 409 });
    }

    const created = await userRepo.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role: "user",
      plan: "Free",
    });

    await auditRepo.log({
      actorId: created.id,
      actorEmail: created.email,
      action: "auth.register",
      details: `New account created (${created.email})`,
    });

    const token = createSessionToken(created);
    const res = NextResponse.json({ success: true, user: toPublicUser(created) }, { status: 201 });
    res.cookies.set(buildSessionCookieHeader(token, req));
    return res;
  } catch (err) {
    console.error("[API /auth/register] Error:", err);
    return NextResponse.json({ success: false, error: "Registration failed." }, { status: 500 });
  }
}
