import { NextResponse } from "next/server";
import { readVerificationToken } from "@/server/auth/otp";
import { hashPassword } from "@/server/auth/password";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/server/auth/rateLimit";
import { toPublicUser } from "@/server/auth/serialize";
import { buildSessionCookieHeader, createSessionToken } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { userRepo } from "@/server/db/repositories/userRepo";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`otp-complete:${getClientIp(req)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Too many requests. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const verificationToken = String(body?.verificationToken || "").trim();
    const password = String(body?.password || "");
    const confirmPassword = String(body?.confirmPassword || "");

    const verified = readVerificationToken(verificationToken);
    if (!verified) {
      return NextResponse.json(
        { success: false, error: "Verification session expired. Please verify your email again." },
        { status: 401 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ success: false, error: "Passwords do not match." }, { status: 400 });
    }

    const existing = await userRepo.findByEmail(verified.email);
    if (existing) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const created = await userRepo.create({
      name: verified.name,
      email: verified.email,
      passwordHash: hashPassword(password),
      role: "user",
      plan: "Free",
    });

    await auditRepo.log({
      actorId: created.id,
      actorEmail: created.email,
      action: "auth.register",
      details: `Verified email OTP signup (${created.email})`,
    });

    const token = createSessionToken(created);
    const res = NextResponse.json({ success: true, user: toPublicUser(created) }, { status: 201 });
    res.cookies.set(buildSessionCookieHeader(token, req));
    return res;
  } catch (err) {
    console.error("[API /auth/otp/complete] Error:", err);
    return NextResponse.json({ success: false, error: "Could not finish account setup." }, { status: 500 });
  }
}
