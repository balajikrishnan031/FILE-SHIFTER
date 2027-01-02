import { NextResponse } from "next/server";
import AdmZip from "adm-zip";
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

interface BatchItemResult {
  originalName: string;
  outputName?: string;
  originalSize: number;
  outputSize?: number;
  engine?: string;
  ok: boolean;
  error?: string;
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`batch:${getClientIp(req)}`, 15, 60_000);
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
      { success: false, error: "Please sign in to use the Batch Converter." },
      { status: 401 }
    );
  }
  const actorId = user.id;
  const actorEmail = user.email;

  try {
    const fd = await req.formData();
    const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    const toFormat = String(fd.get("toFormat") || "").trim().toLowerCase();
    const quality = fd.get("quality") ? Number(fd.get("quality")) : user?.defaultQuality ?? 80;
    const width = fd.get("width") ? Number(fd.get("width")) : undefined;
    const height = fd.get("height") ? Number(fd.get("height")) : undefined;
    const tool = String(fd.get("tool") || "").trim().toLowerCase() || undefined;

    if (files.length === 0) {
      return NextResponse.json({ success: false, error: "Attach at least one file." }, { status: 400 });
    }
    if (files.length > 15) {
      return NextResponse.json({ success: false, error: "Maximum 15 files per batch." }, { status: 400 });
    }
    if (!toFormat && !tool) {
      return NextResponse.json({ success: false, error: "Select a target format or tool." }, { status: 400 });
    }

    const totalInputBytes = files.reduce((sum, f) => sum + f.size, 0);
    for (const f of files) {
      const lim = checkFileUploadLimit(getExtension(f.name), f.size);
      if (!lim.ok) {
        return NextResponse.json({ success: false, error: `${f.name}: ${lim.error}` }, { status: 413 });
      }
    }
    const quotaCheck = checkUserStorageQuota(user.storageUsedBytes || 0, totalInputBytes, user.plan);
    if (!quotaCheck.ok) {
      return NextResponse.json({ success: false, error: quotaCheck.error }, { status: 413 });
    }
    if (totalInputBytes > SERVER_CONFIG.maxUploadSizeBytes * 2) {
      return NextResponse.json(
        { success: false, error: `Total batch exceeds ${SERVER_CONFIG.maxUploadSizeMb * 2} MB limit.` },
        { status: 413 }
      );
    }

    const zip = new AdmZip();
    const usedNames = new Map<string, number>();
    const results: BatchItemResult[] = [];
    let totalOutputBytes = 0;
    let successCount = 0;

    for (const file of files) {
      const fromExt = getExtension(file.name);
      const effectiveTo = toFormat || fromExt || "png";
      try {
        const inputBuf = Buffer.from(await file.arrayBuffer());
        const sig = validateMagicSignature(inputBuf, fromExt);
        if (!sig.valid) {
          throw new Error(sig.reason);
        }
        const out = await convertFile(inputBuf, file.name, fromExt, effectiveTo, {
          quality,
          width,
          height,
          tool,
        });

        // Deduplicate filenames inside the ZIP
        const count = usedNames.get(out.fileName) || 0;
        usedNames.set(out.fileName, count + 1);
        const entryName =
          count === 0 ? out.fileName : out.fileName.replace(/(\.[^.]+)$/, `_${count + 1}$1`);

        zip.addFile(entryName, out.buffer);
        totalOutputBytes += out.buffer.length;
        successCount += 1;

        results.push({
          originalName: file.name,
          outputName: entryName,
          originalSize: file.size,
          outputSize: out.buffer.length,
          engine: out.engine,
          ok: true,
        });
      } catch (err) {
        results.push({
          originalName: file.name,
          originalSize: file.size,
          ok: false,
          error: err instanceof Error ? err.message : "Conversion failed",
        });
      }
    }

    if (successCount === 0) {
      return NextResponse.json(
        { success: false, error: "None of the files could be converted.", results },
        { status: 400 }
      );
    }

    const zipBuf = zip.toBuffer();
    const zipName = `shifter_batch_${successCount}files_${(toFormat || tool || "out").toLowerCase()}.zip`;
    const { storedFileName } = saveTempFile(zipBuf, zipName);
    const downloadUrl = `/api/convert/download?file=${encodeURIComponent(storedFileName)}`;
    const durationMs = Date.now() - startedAt;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SERVER_CONFIG.fileTtlHours * 60 * 60 * 1000);

    const record = await conversionRepo.create({
      userId: actorId,
      isGuest: !user,
      originalName: `Batch (${successCount}/${files.length} files)`,
      originalSize: totalInputBytes,
      outputFileName: zipName,
      outputSize: zipBuf.length,
      fromFormat: "batch",
      toFormat: "zip",
      tool: tool || "batch-convert",
      engine: "batch-zip",
      durationMs,
      status: "completed",
      storedFileName,
      downloadUrl,
      mimeType: "application/zip",
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });

    if (user) {
      await userRepo.incrementUsage(user.id, totalInputBytes);
    }

    await auditRepo.log({
      actorId,
      actorEmail,
      action: "conversion.completed",
      details: `Batch convert: ${successCount}/${files.length} -> ${zipName} (${durationMs}ms)`,
    });

    return NextResponse.json({
      success: true,
      record,
      downloadUrl,
      fileName: zipName,
      successCount,
      failedCount: files.length - successCount,
      totalInputBytes,
      totalOutputBytes,
      zipSize: zipBuf.length,
      durationMs,
      results,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Batch conversion failed.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
