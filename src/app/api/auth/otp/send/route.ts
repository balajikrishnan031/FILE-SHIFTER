import { NextResponse } from "next/server";
import { generateOtpCode, hashOtp, OTP_TTL_MINUTES } from "@/server/auth/otp";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/server/auth/rateLimit";
import { otpRepo } from "@/server/db/repositories/otpRepo";
import { userRepo } from "@/server/db/repositories/userRepo";
import { sendOtpEmail } from "@/server/services/mailer";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`otp-send:${getClientIp(req)}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Too many code requests. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();

    if (name.length < 2 || name.length > 60) {
      return NextResponse.json({ success: false, error: "Please enter your full name (2–60 characters)." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Please enter a valid email address." }, { status: 400 });
    }

    const existing = await userRepo.findByEmail(email);
    if (existing) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const code = generateOtpCode();
    const otpHash = hashOtp(email, code);
    await otpRepo.upsert(email, name, otpHash, OTP_TTL_MINUTES);

    const delivery = await sendOtpEmail(email, name, code, OTP_TTL_MINUTES);
    const isLocalDev = process.env.NODE_ENV !== "production";

    if (!delivery.sent) {
      if (isLocalDev) {
        console.log(`[Shifto AI DEV OTP] ${email} -> ${code} (expires in ${OTP_TTL_MINUTES}m)`);
        return NextResponse.json({
          success: true,
          emailSent: false,
          provider: delivery.provider,
          devOtp: code,
          expiresInMinutes: OTP_TTL_MINUTES,
          message:
            "Email provider is not configured locally yet (add SMTP_* or RESEND_API_KEY in .env.local). Using local development verification code.",
        });
      }
      // Honest production error: never fake OTP delivery in production!
      return NextResponse.json(
        {
          success: false,
          emailSent: false,
          provider: delivery.provider,
          error:
            delivery.error ||
            "Email OTP delivery is not configured on this server yet. Please add SMTP_HOST/SMTP_USER/SMTP_PASS (Gmail App Password) or RESEND_API_KEY in environment variables.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      emailSent: true,
      provider: delivery.provider,
      expiresInMinutes: OTP_TTL_MINUTES,
      message: `A 6-digit verification code was sent to ${email}.`,
    });
  } catch (err) {
    console.error("[API /auth/otp/send] Error:", err);
    return NextResponse.json({ success: false, error: "Could not send verification code." }, { status: 500 });
  }
}
