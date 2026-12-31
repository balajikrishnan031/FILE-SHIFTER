import { NextResponse } from "next/server";
import { buildClearSessionCookie, getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";

export async function POST(req: Request) {
  const user = await getAuthenticatedUser();
  if (user) {
    await auditRepo.log({
      actorId: user.id,
      actorEmail: user.email,
      action: "auth.logout",
      details: "Signed out of session",
    });
  }
  const res = NextResponse.json({ success: true });
  res.cookies.set(buildClearSessionCookie(req));
  return res;
}
