import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { conversionRepo } from "@/server/db/repositories/conversionRepo";
import { deleteTempFile } from "@/server/storage/tempStorage";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await conversionRepo.findById(id);
  if (!existing) {
    return NextResponse.json({ success: false, error: "Conversion record not found." }, { status: 404 });
  }

  if (existing.userId !== user.id && user.role !== "admin") {
    return NextResponse.json({ success: false, error: "Forbidden." }, { status: 403 });
  }

  await conversionRepo.deleteById(id);
  if (existing.storedFileName) {
    deleteTempFile(existing.storedFileName);
  }

  await auditRepo.log({
    actorId: user.id,
    actorEmail: user.email,
    action: "history.delete",
    details: `Deleted conversion ${existing.originalName} (${existing.id})`,
  });

  return NextResponse.json({ success: true });
}
