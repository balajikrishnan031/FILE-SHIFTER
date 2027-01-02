import crypto from "crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";
import AdmZip from "adm-zip";
import { SERVER_CONFIG } from "@/server/config";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/server/auth/rateLimit";
import { getAuthenticatedUser } from "@/server/auth/session";
import { getExtension, sanitizeBaseName } from "@/shared/format";
import { checkFileUploadLimit } from "@/shared/limits";
import { saveTempFile } from "@/server/storage/tempStorage";

function detectMagicType(buf: Buffer): string {
  if (buf.length < 4) return "Unknown (file too short)";
  const hex = buf.subarray(0, 12).toString("hex").toUpperCase();
  if (hex.startsWith("25504446")) return "PDF Document (%PDF)";
  if (hex.startsWith("89504E470D0A1A0A")) return "PNG Image";
  if (hex.startsWith("FFD8FF")) return "JPEG Image";
  if (hex.startsWith("47494638")) return "GIF Image";
  if (hex.startsWith("52494646") && buf.subarray(8, 12).toString("ascii") === "WEBP") return "WEBP Image";
  if (hex.startsWith("504B0304")) return "ZIP / Office OpenXML Archive";
  if (hex.startsWith("52617221")) return "RAR Archive";
  if (hex.startsWith("377ABCAF271C")) return "7-Zip Archive";
  if (hex.startsWith("494433") || hex.startsWith("FFFB")) return "MP3 Audio";
  if (hex.startsWith("664C6143")) return "FLAC Audio";
  if (hex.startsWith("4F676753")) return "OGG Media";
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") return "MP4 / MOV / M4A Container";
  if (buf.subarray(0, 120).toString("utf-8").trimStart().startsWith("<svg")) return "SVG Vector Graphic";
  if (buf.subarray(0, 120).toString("utf-8").trimStart().toLowerCase().startsWith("<!doctype html")) return "HTML Document";
  return "Text / Generic Binary";
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * Real File Inspector + Metadata Privacy Stripper.
 * action="inspect" (default) | action="strip"
 */
export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`inspect:${getClientIp(req)}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Rate limit exceeded. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Please sign in to use File Inspector." },
      { status: 401 }
    );
  }
  try {
    const fd = await req.formData();
    const file = fd.get("file");
    const action = String(fd.get("action") || "inspect").toLowerCase();

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ success: false, error: "Attach a non-empty file to inspect." }, { status: 400 });
    }
    if (file.size > SERVER_CONFIG.maxUploadSizeBytes) {
      return NextResponse.json({ success: false, error: `Max size is ${SERVER_CONFIG.maxUploadSizeMb} MB.` }, { status: 413 });
    }
    const typeLimit = checkFileUploadLimit(getExtension(file.name), file.size);
    if (!typeLimit.ok) {
      return NextResponse.json({ success: false, error: typeLimit.error }, { status: 413 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const ext = getExtension(file.name);
    const base = sanitizeBaseName(file.name);

    // Metadata Privacy Stripper (images + PDFs)
    if (action === "strip") {
      if (["jpg", "jpeg", "png", "webp"].includes(ext)) {
        const outExt = ext === "jpeg" ? "jpg" : ext;
        let pipeline = sharp(buf).rotate();
        if (outExt === "jpg") pipeline = pipeline.jpeg({ quality: 92, mozjpeg: true });
        else if (outExt === "png") pipeline = pipeline.png();
        else pipeline = pipeline.webp({ quality: 92 });
        const clean = await pipeline.toBuffer();
        const fileName = `${base}_clean.${outExt}`;
        const { storedFileName } = saveTempFile(clean, fileName);
        return NextResponse.json({
          success: true,
          downloadUrl: `/api/convert/download?file=${encodeURIComponent(storedFileName)}`,
          fileName,
          originalSize: buf.length,
          outputSize: clean.length,
        });
      }
      if (ext === "pdf") {
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setCreator("");
        doc.setProducer("");
        const clean = Buffer.from(await doc.save({ useObjectStreams: true }));
        const fileName = `${base}_clean.pdf`;
        const { storedFileName } = saveTempFile(clean, fileName);
        return NextResponse.json({
          success: true,
          downloadUrl: `/api/convert/download?file=${encodeURIComponent(storedFileName)}`,
          fileName,
          originalSize: buf.length,
          outputSize: clean.length,
        });
      }
      return NextResponse.json(
        { success: false, error: "Metadata stripping is supported for JPG, PNG, WEBP, and PDF files." },
        { status: 400 }
      );
    }

    // Cryptographic Hashes + Magic Bytes
    const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
    const md5 = crypto.createHash("md5").update(buf).digest("hex");
    const magic = detectMagicType(buf);
    const hexHeader = buf.subarray(0, 16).toString("hex").toUpperCase().match(/.{1,2}/g)?.join(" ") || "";

    const info: Record<string, unknown> = {
      name: file.name,
      extension: ext || "none",
      declaredMime: file.type || "application/octet-stream",
      sizeBytes: file.size,
      magicType: magic,
      hexHeader,
      sha256,
      md5,
      canStripMetadata: ["jpg", "jpeg", "png", "webp", "pdf"].includes(ext),
    };

    // Deep Image Inspection + Dominant Color Swatches
    if (["jpg", "jpeg", "png", "webp", "gif", "svg", "bmp"].includes(ext)) {
      try {
        const meta = await sharp(buf).metadata();
        const stats = await sharp(buf).stats();
        const dominantHex = stats.dominant ? rgbToHex(stats.dominant.r, stats.dominant.g, stats.dominant.b) : null;
        // Extract 5 sample palette colors via tiny 5x1 resize
        const pal = await sharp(buf).resize(5, 1, { fit: "cover" }).removeAlpha().raw().toBuffer();
        const palette: string[] = [];
        for (let i = 0; i + 2 < pal.length; i += 3) {
          const hex = rgbToHex(pal[i], pal[i + 1], pal[i + 2]);
          if (!palette.includes(hex)) palette.push(hex);
        }

        info.image = {
          width: meta.width,
          height: meta.height,
          megapixels: meta.width && meta.height ? Number(((meta.width * meta.height) / 1_000_000).toFixed(2)) : null,
          format: meta.format,
          space: meta.space,
          channels: meta.channels,
          hasAlpha: Boolean(meta.hasAlpha),
          density: meta.density || null,
          hasExif: Boolean(meta.exif),
          hasIcc: Boolean(meta.icc),
          dominantHex,
          palette,
        };
      } catch {
        // ignore invalid image
      }
    }

    // Deep PDF Inspection
    if (ext === "pdf") {
      try {
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
        const first = doc.getPages()[0];
        const size = first ? first.getSize() : null;
        info.pdf = {
          pageCount: doc.getPageCount(),
          firstPageSize: size ? `${Math.round(size.width)} × ${Math.round(size.height)} pt` : null,
          title: doc.getTitle() || null,
          author: doc.getAuthor() || null,
          subject: doc.getSubject() || null,
          creator: doc.getCreator() || null,
          producer: doc.getProducer() || null,
          isEncrypted: Boolean(doc.isEncrypted),
        };
      } catch {
        // ignore corrupt PDF
      }
    }

    // Deep ZIP / DOCX Inspection
    if (["zip", "docx", "epub", "xlsx", "pptx"].includes(ext)) {
      try {
        const zip = new AdmZip(buf);
        const entries = zip.getEntries();
        const uncompressed = entries.reduce((sum, e) => sum + e.header.size, 0);
        info.archive = {
          entryCount: entries.length,
          uncompressedBytes: uncompressed,
          compressionRatio: uncompressed > 0 ? Number((((uncompressed - buf.length) / uncompressed) * 100).toFixed(1)) : 0,
          entries: entries.slice(0, 40).map((e) => ({
            name: e.entryName,
            size: e.header.size,
            isDir: e.isDirectory,
          })),
        };
      } catch {
        // ignore corrupt archive
      }
    }

    // Deep Text Inspection
    if (["txt", "md", "csv", "json", "html", "xml", "css", "js", "ts"].includes(ext)) {
      const text = buf.toString("utf-8");
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      info.text = {
        lines: text.split(/\r\n|\r|\n/).length,
        words,
        characters: text.length,
        readingTimeMin: Math.max(1, Math.ceil(words / 220)),
      };
    }

    return NextResponse.json({ success: true, info });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to inspect file.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
