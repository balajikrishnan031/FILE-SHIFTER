import { NextResponse } from "next/server";
import { SERVER_CONFIG } from "@/server/config";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/server/auth/rateLimit";
import { getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { conversionRepo } from "@/server/db/repositories/conversionRepo";
import { userRepo } from "@/server/db/repositories/userRepo";
import { convertFile } from "@/server/services/conversionEngine";
import { validateMagicSignature } from "@/server/storage/magicBytes";
import { saveTempFile } from "@/server/storage/tempStorage";
import { getExtension } from "@/shared/format";
import { checkFileUploadLimit, checkUserStorageQuota } from "@/shared/limits";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`convert:${getClientIp(req)}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Rate limit exceeded. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }
  const startedAt = Date.now();
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Please sign in to convert files with Shifto AI." },
      { status: 401 }
    );
  }
  const actorId = user.id;
  const actorEmail = user.email;

  let originalName = "";
  let fromFormat = "";
  let toFormat = "";
  let tool: string | undefined;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    toFormat = String(formData.get("toFormat") || "").trim().toLowerCase();
    tool = String(formData.get("tool") || "").trim().toLowerCase() || undefined;
    const qualityRaw = formData.get("quality");
    const quality = qualityRaw ? Number(qualityRaw) : user?.defaultQuality ?? 80;
    const watermarkText = String(formData.get("watermarkText") || "").trim() || undefined;
    const widthRaw = formData.get("width");
    const width = widthRaw ? Number(widthRaw) : undefined;
    const heightRaw = formData.get("height");
    const height = heightRaw ? Number(heightRaw) : undefined;
    const toleranceRaw = formData.get("tolerance");
    const tolerance = toleranceRaw ? Number(toleranceRaw) : undefined;

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: "Please attach a valid file to convert." }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ success: false, error: "Uploaded file is empty." }, { status: 400 });
    }

    if (file.size > SERVER_CONFIG.maxUploadSizeBytes) {
      return NextResponse.json(
        { success: false, error: `File exceeds the ${SERVER_CONFIG.maxUploadSizeMb} MB upload limit.` },
        { status: 413 }
      );
    }

    originalName = file.name;
    fromFormat = getExtension(originalName);
    const typeLimit = checkFileUploadLimit(fromFormat, file.size);
    if (!typeLimit.ok) {
      return NextResponse.json({ success: false, error: typeLimit.error }, { status: 413 });
    }
    const quotaCheck = checkUserStorageQuota(user.storageUsedBytes || 0, file.size, user.plan);
    if (!quotaCheck.ok) {
      return NextResponse.json({ success: false, error: quotaCheck.error }, { status: 413 });
    }
    if (!toFormat && tool) {
      if (tool === "photocompress") toFormat = fromFormat || "jpg";
      else if (tool === "pdfcompress") toFormat = "pdf";
      else if (tool === "bgremove" || tool === "qr") toFormat = "png";
      else if (tool === "qrscan") toFormat = "txt";
      else if (tool === "resize" || tool === "watermark") toFormat = fromFormat || "png";
      else if (tool === "videocompress") toFormat = fromFormat || "mp4";
      else if (tool === "audiocompress") toFormat = fromFormat || "mp3";
    }

    if (!toFormat) {
      return NextResponse.json({ success: false, error: "Target format is required." }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const sig = validateMagicSignature(inputBuffer, fromFormat);
    if (!sig.valid) {
      return NextResponse.json({ success: false, error: sig.reason }, { status: 400 });
    }
    const result = await convertFile(inputBuffer, originalName, fromFormat, toFormat, {
      quality,
      width,
      height,
      watermarkText,
      tool,
      tolerance,
    });

    const { storedFileName } = saveTempFile(result.buffer, result.fileName);
    const downloadUrl = `/api/convert/download?file=${encodeURIComponent(storedFileName)}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SERVER_CONFIG.fileTtlHours * 60 * 60 * 1000);
    const durationMs = Date.now() - startedAt;

    const record = await conversionRepo.create({
      userId: actorId,
      isGuest: !user,
      originalName,
      originalSize: file.size,
      outputFileName: result.fileName,
      outputSize: result.buffer.length,
      fromFormat: fromFormat || "bin",
      toFormat: getExtension(result.fileName) || toFormat,
      tool,
      engine: result.engine,
      durationMs,
      status: "completed",
      storedFileName,
      downloadUrl,
      mimeType: result.mimeType,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });

    if (user) {
      await userRepo.incrementUsage(user.id, file.size);
    }

    await auditRepo.log({
      actorId,
      actorEmail,
      action: "conversion.completed",
      details: `${originalName} (${fromFormat.toUpperCase()} -> ${record.toFormat.toUpperCase()}) via ${result.engine} in ${durationMs}ms`,
    });

    return NextResponse.json({
      success: true,
      record,
      downloadUrl,
      fileName: result.fileName,
      originalSize: file.size,
      outputSize: result.buffer.length,
      engine: result.engine,
      durationMs,
      mimeType: result.mimeType,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to process conversion.";
    console.error("[API /convert] Error:", message);

    await auditRepo.log({
      actorId,
      actorEmail,
      action: "conversion.failed",
      details: `${originalName || "unknown"} (${fromFormat} -> ${toFormat}): ${message}`,
    });

    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
