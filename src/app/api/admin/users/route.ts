import { NextResponse } from "next/server";
import { toPublicUser } from "@/server/auth/serialize";
import { getAuthenticatedUser } from "@/server/auth/session";
import { userRepo } from "@/server/db/repositories/userRepo";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json({ success: false, error: "Admin access required." }, { status: 403 });
  }

  const users = await userRepo.listAll();
  return NextResponse.json({
    success: true,
    users: users.map(toPublicUser),
  });
}
