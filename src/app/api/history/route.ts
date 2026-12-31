import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { conversionRepo } from "@/server/db/repositories/conversionRepo";
import { deleteTempFile } from "@/server/storage/tempStorage";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }

  try {
    const records = await conversionRepo.listByUser(user.id, 200);
    return NextResponse.json({ success: true, records });
  } catch (err) {
    console.error("[API /history GET] Error:", err);
    return NextResponse.json({ success: false, error: "Failed to load history." }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }

  try {
    const removed = await conversionRepo.clearByUser(user.id);
    for (const item of removed) {
      if (item.storedFileName) deleteTempFile(item.storedFileName);
    }

    await auditRepo.log({
      actorId: user.id,
      actorEmail: user.email,
      action: "history.clear",
      details: `Cleared ${removed.length} conversion records`,
    });

    return NextResponse.json({ success: true, removedCount: removed.length });
  } catch (err) {
    console.error("[API /history DELETE] Error:", err);
    return NextResponse.json({ success: false, error: "Failed to clear history." }, { status: 500 });
  }
}
