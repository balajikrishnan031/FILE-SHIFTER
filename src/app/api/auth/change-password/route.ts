import { NextResponse } from "next/server";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/server/auth/rateLimit";
import { getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { userRepo } from "@/server/db/repositories/userRepo";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`pwd:${getClientIp(req)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Too many attempts. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const sessionUser = await getAuthenticatedUser();
  if (!sessionUser) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const currentPassword = String(body?.currentPassword || "");
    const newPassword = String(body?.newPassword || "");

    if (!currentPassword || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: "Current password and a new password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    const stored = await userRepo.findById(sessionUser.id);
    if (!stored || !verifyPassword(currentPassword, stored.passwordHash)) {
      return NextResponse.json({ success: false, error: "Current password is incorrect." }, { status: 401 });
    }

    await userRepo.updateProfile(sessionUser.id, { passwordHash: hashPassword(newPassword) });
    await auditRepo.log({
      actorId: sessionUser.id,
      actorEmail: sessionUser.email,
      action: "auth.password_change",
      details: "Account password updated successfully.",
    });

    return NextResponse.json({ success: true, message: "Password updated successfully." });
  } catch (err) {
    console.error("[API /auth/change-password] Error:", err);
    return NextResponse.json({ success: false, error: "Failed to change password." }, { status: 500 });
  }
}
