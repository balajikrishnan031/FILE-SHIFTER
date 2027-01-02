import { NextResponse } from "next/server";

/**
 * Direct password registration is disabled so every account completes
 * the 3-step email OTP verification flow:
 *   1. POST /api/auth/otp/send      (name + email -> 6-digit OTP)
 *   2. POST /api/auth/otp/verify    (email + otp -> signed verificationToken)
 *   3. POST /api/auth/otp/complete  (verificationToken + password -> account)
 */
export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: "Email OTP verification is required to register. Please use the Get Started signup flow.",
    },
    { status: 403 }
  );
}
