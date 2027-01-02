import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/server/auth/rateLimit";
import { getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { cleanupTempFiles } from "@/server/storage/tempStorage";
import { formatBytes } from "@/shared/format";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json({ success: false, error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const mode = body?.mode === "all" ? "all" : "expired";
    const result = cleanupTempFiles(mode);

    await auditRepo.log({
      actorId: user.id,
      actorEmail: user.email,
      action: "admin.cleanup",
      details: `Temp cleanup (${mode}): removed ${result.removedCount} files, freed ${formatBytes(result.freedBytes)}`,
    });

    return NextResponse.json({ success: true, mode, ...result });
  } catch (err) {
    console.error("[API /admin/cleanup] Error:", err);
    return NextResponse.json({ success: false, error: "Cleanup failed." }, { status: 500 });
  }
}
