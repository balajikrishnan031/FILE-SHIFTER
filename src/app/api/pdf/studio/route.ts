import { NextResponse } from "next/server";
import { PDFDocument, PageSizes, StandardFonts, degrees, rgb } from "pdf-lib";
import sharp from "sharp";
import AdmZip from "adm-zip";
import { SERVER_CONFIG } from "@/server/config";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/server/auth/rateLimit";
import { getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { conversionRepo } from "@/server/db/repositories/conversionRepo";
import { userRepo } from "@/server/db/repositories/userRepo";
import { saveTempFile } from "@/server/storage/tempStorage";
import { getExtension, sanitizeBaseName } from "@/shared/format";
import { checkFileUploadLimit, checkUserStorageQuota } from "@/shared/limits";

function parsePageRanges(spec: string, totalPages: number): number[] {
  const indices = new Set<number>();
  const cleaned = spec.trim();
  if (!cleaned) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  for (const part of cleaned.split(",")) {
    const token = part.trim();
    if (!token) continue;
    if (token.includes("-")) {
      const [aRaw, bRaw] = token.split("-").map((s) => Number(s.trim()));
      if (!Number.isFinite(aRaw) || !Number.isFinite(bRaw)) continue;
      const start = Math.max(1, Math.min(aRaw, bRaw));
      const end = Math.min(totalPages, Math.max(aRaw, bRaw));
      for (let p = start; p <= end; p++) indices.add(p - 1);
    } else {
      const p = Number(token);
      if (Number.isFinite(p) && p >= 1 && p <= totalPages) indices.add(p - 1);
    }
  }
  return [...indices].sort((a, b) => a - b);
}

/**
 * Multi-operation PDF Studio Endpoint:
 * operation = "merge" | "split" | "transform" | "images-to-pdf"
 */
export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`pdfstudio:${getClientIp(req)}`, 20, 60_000);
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
      { success: false, error: "Please sign in to use PDF Power Studio." },
      { status: 401 }
    );
  }
  const actorId = user.id;
  const actorEmail = user.email;

  try {
    const fd = await req.formData();
    const operation = String(fd.get("operation") || "merge").toLowerCase();
    const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

    if (files.length === 0) {
      return NextResponse.json({ success: false, error: "Please upload at least one file." }, { status: 400 });
    }
    if (files.length > 20) {
      return NextResponse.json({ success: false, error: "Maximum 20 files per studio operation." }, { status: 400 });
    }

    const totalSize = files.reduce((sum, f) => sum + f.size, 0);
    for (const f of files) {
      const lim = checkFileUploadLimit(getExtension(f.name), f.size);
      if (!lim.ok) {
        return NextResponse.json({ success: false, error: `${f.name}: ${lim.error}` }, { status: 413 });
      }
    }
    const quotaCheck = checkUserStorageQuota(user.storageUsedBytes || 0, totalSize, user.plan);
    if (!quotaCheck.ok) {
      return NextResponse.json({ success: false, error: quotaCheck.error }, { status: 413 });
    }
    if (totalSize > SERVER_CONFIG.maxUploadSizeBytes * 2) {
      return NextResponse.json(
        { success: false, error: `Total upload exceeds ${SERVER_CONFIG.maxUploadSizeMb * 2} MB limit.` },
        { status: 413 }
      );
    }

    let outputBuffer: Buffer;
    let outputName: string;
    let mimeType = "application/pdf";
    let pageCount = 0;
    let engine = "pdf-lib";

    if (operation === "merge") {
      if (files.length < 2) {
        return NextResponse.json({ success: false, error: "Select at least 2 PDF files to merge." }, { status: 400 });
      }
      const merged = await PDFDocument.create();
      for (const file of files) {
        const buf = Buffer.from(await file.arrayBuffer());
        const src = await PDFDocument.load(buf, { ignoreEncryption: true });
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      merged.setProducer("Shifter PDF Studio");
      pageCount = merged.getPageCount();
      outputBuffer = Buffer.from(await merged.save({ useObjectStreams: true }));
      outputName = `shifter_merged_${pageCount}pages.pdf`;
    } else if (operation === "split") {
      const rangeSpec = String(fd.get("ranges") || "");
      const asZip = String(fd.get("asZip") || "false") === "true";
      const file = files[0];
      const base = sanitizeBaseName(file.name);
      const src = await PDFDocument.load(Buffer.from(await file.arrayBuffer()), { ignoreEncryption: true });
      const total = src.getPageCount();
      const chosen = parsePageRanges(rangeSpec, total);
      if (chosen.length === 0) {
        return NextResponse.json(
          { success: false, error: `No valid pages matched "${rangeSpec}". Document has ${total} page(s).` },
          { status: 400 }
        );
      }

      if (asZip) {
        const zip = new AdmZip();
        for (const idx of chosen) {
          const single = await PDFDocument.create();
          const [p] = await single.copyPages(src, [idx]);
          single.addPage(p);
          const bytes = Buffer.from(await single.save({ useObjectStreams: true }));
          zip.addFile(`${base}_page_${idx + 1}.pdf`, bytes);
        }
        outputBuffer = zip.toBuffer();
        outputName = `${base}_split_${chosen.length}pages.zip`;
        mimeType = "application/zip";
        pageCount = chosen.length;
        engine = "pdf-lib + adm-zip";
      } else {
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, chosen);
        copied.forEach((p) => out.addPage(p));
        out.setProducer("Shifter PDF Studio");
        pageCount = out.getPageCount();
        outputBuffer = Buffer.from(await out.save({ useObjectStreams: true }));
        outputName = `${base}_extracted_${pageCount}pages.pdf`;
      }
    } else if (operation === "transform") {
      const rotateDeg = Number(fd.get("rotate") || 0);
      const addPageNumbers = String(fd.get("pageNumbers") || "false") === "true";
      const stripMeta = String(fd.get("stripMeta") || "false") === "true";
      const file = files[0];
      const base = sanitizeBaseName(file.name);
      const doc = await PDFDocument.load(Buffer.from(await file.arrayBuffer()), { ignoreEncryption: true });
      const pages = doc.getPages();
      const font = addPageNumbers ? await doc.embedFont(StandardFonts.Helvetica) : null;

      pages.forEach((page, i) => {
        if ([90, 180, 270].includes(rotateDeg)) {
          const cur = page.getRotation().angle;
          page.setRotation(degrees((cur + rotateDeg) % 360));
        }
        if (addPageNumbers && font) {
          const { width } = page.getSize();
          const label = `Page ${i + 1} of ${pages.length}`;
          const textW = font.widthOfTextAtSize(label, 9);
          page.drawText(label, {
            x: width / 2 - textW / 2,
            y: 20,
            size: 9,
            font,
            color: rgb(0.42, 0.35, 0.29),
          });
        }
      });

      if (stripMeta) {
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setCreator("Shifter");
        doc.setProducer("Shifter");
      }

      pageCount = pages.length;
      outputBuffer = Buffer.from(await doc.save({ useObjectStreams: true }));
      outputName = `${base}_transformed.pdf`;
    } else if (operation === "images-to-pdf") {
      const pageSizeMode = String(fd.get("pageSize") || "a4").toLowerCase();
      const margin = Math.max(0, Math.min(72, Number(fd.get("margin") || 24)));
      const doc = await PDFDocument.create();

      for (const file of files) {
        const rawBuf = Buffer.from(await file.arrayBuffer());
        const pngBuf = await sharp(rawBuf).rotate().png().toBuffer();
        const embedded = await doc.embedPng(pngBuf);

        let pw = embedded.width;
        let ph = embedded.height;
        if (pageSizeMode === "a4") [pw, ph] = PageSizes.A4;
        else if (pageSizeMode === "letter") [pw, ph] = PageSizes.Letter;

        const page = doc.addPage([pw, ph]);
        if (pageSizeMode === "fit") {
          page.drawImage(embedded, { x: 0, y: 0, width: pw, height: ph });
        } else {
          const availW = pw - margin * 2;
          const availH = ph - margin * 2;
          const scale = Math.min(availW / embedded.width, availH / embedded.height, 1);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          page.drawImage(embedded, {
            x: (pw - drawW) / 2,
            y: (ph - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      doc.setProducer("Shifter PDF Studio");
      pageCount = doc.getPageCount();
      outputBuffer = Buffer.from(await doc.save({ useObjectStreams: true }));
      outputName = `shifter_images_${pageCount}pages.pdf`;
      engine = "sharp + pdf-lib";
    } else {
      return NextResponse.json({ success: false, error: `Unknown operation "${operation}".` }, { status: 400 });
    }

    const { storedFileName } = saveTempFile(outputBuffer, outputName);
    const downloadUrl = `/api/convert/download?file=${encodeURIComponent(storedFileName)}`;
    const durationMs = Date.now() - startedAt;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SERVER_CONFIG.fileTtlHours * 60 * 60 * 1000);

    await conversionRepo.create({
      userId: actorId,
      isGuest: !user,
      originalName: files.length === 1 ? files[0].name : `${files.length} files (${operation})`,
      originalSize: totalSize,
      outputFileName: outputName,
      outputSize: outputBuffer.length,
      fromFormat: operation === "images-to-pdf" ? "img" : "pdf",
      toFormat: mimeType === "application/zip" ? "zip" : "pdf",
      tool: `pdf-${operation}`,
      engine,
      durationMs,
      status: "completed",
      storedFileName,
      downloadUrl,
      mimeType,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });

    if (user) {
      await userRepo.incrementUsage(user.id, totalSize);
    }

    await auditRepo.log({
      actorId,
      actorEmail,
      action: "conversion.completed",
      details: `PDF Studio (${operation}): ${files.length} file(s) -> ${outputName} (${pageCount} pages, ${durationMs}ms)`,
    });

    return NextResponse.json({
      success: true,
      downloadUrl,
      fileName: outputName,
      originalSize: totalSize,
      outputSize: outputBuffer.length,
      pageCount,
      durationMs,
      engine,
      mimeType,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "PDF Studio operation failed.";
    console.error("[API /pdf/studio] Error:", message);
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
