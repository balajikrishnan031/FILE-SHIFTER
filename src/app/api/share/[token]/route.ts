import fs from "fs";
import { NextResponse } from "next/server";
import { shareRepo } from "@/server/db/repositories/shareRepo";
import { resolveTempFilePath } from "@/server/storage/tempStorage";

export async function GET(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const { searchParams } = new URL(req.url);
  const metaOnly = searchParams.get("meta") === "1";

  const record = await shareRepo.findByToken(token);
  if (!record) {
    return NextResponse.json({ success: false, error: "Share link not found." }, { status: 404 });
  }

  const expired = Date.now() > Date.parse(record.expiresAt);
  const exhausted = record.downloads >= record.maxDownloads;
  const fullPath = resolveTempFilePath(record.storedFileName);

  if (metaOnly) {
    return NextResponse.json({
      success: true,
      share: {
        ...record,
        expired,
        exhausted,
        fileAvailable: Boolean(fullPath),
      },
    });
  }

  if (expired) {
    return NextResponse.json({ success: false, error: "This share link has expired." }, { status: 410 });
  }
  if (exhausted) {
    return NextResponse.json({ success: false, error: "Maximum download limit reached." }, { status: 410 });
  }
  if (!fullPath) {
    return NextResponse.json({ success: false, error: "File has been cleaned up or removed." }, { status: 404 });
  }

  const buf = fs.readFileSync(fullPath);
  await shareRepo.incrementDownload(token);

  const headers = new Headers();
  headers.set("Content-Type", record.mimeType || "application/octet-stream");
  headers.set("Content-Length", String(buf.length));
  headers.set("Content-Disposition", `attachment; filename="${record.displayFileName}"`);
  headers.set("X-Content-Type-Options", "nosniff");

  return new Response(buf, { status: 200, headers });
}
