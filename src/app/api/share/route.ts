import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/server/auth/rateLimit";
import { getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { conversionRepo } from "@/server/db/repositories/conversionRepo";
import { shareRepo } from "@/server/db/repositories/shareRepo";
import { resolveTempFilePath } from "@/server/storage/tempStorage";
import { getExtension, getMimeType } from "@/shared/format";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`share:${getClientIp(req)}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Rate limit exceeded. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Please sign in to create share links." },
      { status: 401 }
    );
  }
  try {
    const body = await req.json();
    const rawFile = String(body?.storedFileName || "").trim();
    const ttlHours = Number(body?.ttlHours || 24);
    const maxDownloads = Number(body?.maxDownloads || 25);

    if (!rawFile) {
      return NextResponse.json({ success: false, error: "Missing storedFileName." }, { status: 400 });
    }

    const fullPath = resolveTempFilePath(rawFile);
    if (!fullPath) {
      return NextResponse.json({ success: false, error: "Converted file no longer exists on disk." }, { status: 404 });
    }

    const stat = fs.statSync(fullPath);
    const displayFileName = String(body?.displayFileName || path.basename(fullPath).replace(/^\d+_[a-f0-9]+_/, ""));
    const mimeType = getMimeType(getExtension(displayFileName));

    // Verify ownership when a matching DB conversion record belongs to another registered user
    const allRecent = await conversionRepo.listAll(500);
    const matched = allRecent.find((c) => c.storedFileName === path.basename(fullPath));
    if (matched && matched.userId !== user.id && user.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "You do not have permission to share this file." },
        { status: 403 }
      );
    }

    const record = await shareRepo.create({
      storedFileName: path.basename(fullPath),
      displayFileName,
      fileSizeBytes: stat.size,
      mimeType,
      createdBy: user?.email || "guest@shifter.local",
      ttlHours,
      maxDownloads,
    });

    const origin = req.headers.get("origin") || new URL(req.url).origin;
    const shareUrl = `${origin}/share/${record.token}`;
    const qrDataUrl = await QRCode.toDataURL(shareUrl, { width: 220, margin: 1 });

    await auditRepo.log({
      actorId: user?.id || "guest",
      actorEmail: user?.email || "guest@shifter.local",
      action: "share.create",
      details: `Created share link for ${displayFileName} (expires in ${ttlHours}h, max ${maxDownloads} downloads)`,
    });

    return NextResponse.json({
      success: true,
      share: record,
      sharePath: `/share/${record.token}`,
      shareUrl,
      qrDataUrl,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create share link.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
