import { NextResponse } from "next/server";
import { OTP_MAX_ATTEMPTS, signVerificationToken, verifyOtpHash } from "@/server/auth/otp";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/server/auth/rateLimit";
import { otpRepo } from "@/server/db/repositories/otpRepo";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`otp-verify:${getClientIp(req)}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Too many attempts. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const otp = String(body?.otp || "").replace(/\s+/g, "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Invalid email address." }, { status: 400 });
    }
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json({ success: false, error: "Please enter the 6-digit code." }, { status: 400 });
    }

    const record = await otpRepo.findByEmail(email);
    if (!record) {
      return NextResponse.json(
        { success: false, error: "No pending code found. Please request a new verification code." },
        { status: 404 }
      );
    }

    if (new Date(record.expiresAt).getTime() <= Date.now()) {
      await otpRepo.delete(email);
      return NextResponse.json(
        { success: false, error: "This verification code has expired. Please request a new one." },
        { status: 410 }
      );
    }

    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      await otpRepo.delete(email);
      return NextResponse.json(
        { success: false, error: "Too many incorrect attempts. Please request a new code." },
        { status: 429 }
      );
    }

    const valid = verifyOtpHash(email, otp, record.otpHash);
    if (!valid) {
      const attempts = await otpRepo.incrementAttempts(email);
      const remaining = Math.max(0, OTP_MAX_ATTEMPTS - attempts);
      return NextResponse.json(
        {
          success: false,
          error:
            remaining > 0
              ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
              : "Too many incorrect attempts. Please request a new code.",
        },
        { status: 400 }
      );
    }

    // Success — delete OTP & issue short-lived signed verification token for Step 3 (Set Password)
    await otpRepo.delete(email);
    const verificationToken = signVerificationToken(record.email, record.name);

    return NextResponse.json({
      success: true,
      verificationToken,
      email: record.email,
      name: record.name,
      message: "Email verified! Now create your password.",
    });
  } catch (err) {
    console.error("[API /auth/otp/verify] Error:", err);
    return NextResponse.json({ success: false, error: "Verification failed." }, { status: 500 });
  }
}
