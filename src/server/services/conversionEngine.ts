import sharp from "sharp";
import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
import AdmZip from "adm-zip";
import QRCode from "qrcode";
import jsQR from "jsqr";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { execFile } from "child_process";
import { SERVER_CONFIG } from "@/server/config";
import { ensureTempDir } from "@/server/storage/tempStorage";
import { isFfmpegAvailable } from "@/server/services/capabilities";
import { getMimeType, sanitizeBaseName } from "@/shared/format";

export interface ConversionOptions {
  quality?: number;
  width?: number;
  height?: number;
  watermarkText?: string;
  tool?: string;
  tolerance?: number;
}

export interface ConversionResult {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  engine: string;
}

const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif", "bmp", "svg"]);
const AUDIO_EXTS = new Set(["mp3", "wav", "aac", "ogg", "flac", "m4a"]);
const VIDEO_EXTS = new Set(["mp4", "avi", "mov", "mkv", "webm"]);

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)));
}

function sanitizePdfText(str: string): string {
  // Standard PDF WinAnsi fonts safely support printable ASCII + Latin-1 range
  return str.replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, " ");
}

function wrapText(text: string, maxChars: number): string[] {
  const output: string[] = [];
  for (const rawLine of text.replace(/\r\n/g, "\n").split("\n")) {
    const trimmed = rawLine.trimEnd();
    if (!trimmed) {
      output.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxChars) {
        current += " " + word;
      } else {
        output.push(current);
        current = word;
      }
    }
    if (current) output.push(current);
  }
  return output;
}

async function renderTextToPdf(title: string, text: string): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const margin = 50;
  const fontSize = 10.5;
  const lineHeight = 15;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  if (title) {
    page.drawText(sanitizePdfText(title).slice(0, 80), {
      x: margin,
      y,
      size: 16,
      font: boldFont,
      color: rgb(0.08, 0.08, 0.14),
    });
    y -= 28;
  }

  const lines = wrapText(sanitizePdfText(text), 86);
  for (const line of lines) {
    if (y < margin) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
    if (line) {
      page.drawText(line, {
        x: margin,
        y,
        size: fontSize,
        font,
        color: rgb(0.15, 0.15, 0.2),
      });
    }
    y -= lineHeight;
  }

  return Buffer.from(await pdfDoc.save({ useObjectStreams: true }));
}

function buildValidDocx(text: string): Buffer {
  const zip = new AdmZip();

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const paragraphs = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => `<w:p><w:r><w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`)
    .join("");

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paragraphs || "<w:p/>"}
    <w:sectPr/>
  </w:body>
</w:document>`;

  zip.addFile("[Content_Types].xml", Buffer.from(contentTypes, "utf-8"));
  zip.addFile("_rels/.rels", Buffer.from(rels, "utf-8"));
  zip.addFile("word/document.xml", Buffer.from(documentXml, "utf-8"));
  return zip.toBuffer();
}

function extractTextFromDocx(inputBuffer: Buffer): string {
  const zip = new AdmZip(inputBuffer);
  const entry = zip.getEntry("word/document.xml");
  if (!entry) {
    throw new Error("Invalid DOCX archive: missing word/document.xml");
  }
  const xml = entry.getData().toString("utf-8");
  const withBreaks = xml
    .replace(/<\/w:p>/g, "\n")
    .replace(/<w:tab\/>/g, "\t")
    .replace(/<w:br\/>/g, "\n")
    .replace(/<[^>]+>/g, "");
  return decodeXmlEntities(withBreaks).trim();
}

async function extractTextFromPdf(inputBuffer: Buffer): Promise<string> {
  // Support pdf-parse v2 class export cleanly
  const pdfParseMod = (await import("pdf-parse")) as unknown as {
    PDFParse?: new (data: { data: Uint8Array } | Uint8Array) => { getText: () => Promise<{ text?: string }> };
    default?: (buf: Buffer) => Promise<{ text?: string }>;
  };

  if (typeof pdfParseMod.PDFParse === "function") {
    try {
      const parser = new pdfParseMod.PDFParse({ data: new Uint8Array(inputBuffer) });
      const res = await parser.getText();
      return res?.text || "";
    } catch {
      const parser = new pdfParseMod.PDFParse(new Uint8Array(inputBuffer));
      const res = await parser.getText();
      return res?.text || "";
    }
  }

  if (typeof pdfParseMod.default === "function") {
    const res = await pdfParseMod.default(inputBuffer);
    return res?.text || "";
  }

  throw new Error("PDF text parser is unavailable in the current runtime.");
}

function buildHtmlDocument(title: string, text: string): Buffer {
  const body = text
    .replace(/\r\n/g, "\n")
    .split("\n\n")
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, "<br/>")}</p>`)
    .join("\n    ");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 780px; margin: 40px auto; padding: 0 24px; line-height: 1.65; color: #18181b; background: #ffffff; }
    h1 { font-size: 1.75rem; border-bottom: 1px solid #e4e4e7; padding-bottom: 12px; }
    p { margin: 14px 0; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  ${body}
</body>
</html>`;
  return Buffer.from(html, "utf-8");
}

async function removeUniformBackground(inputBuffer: Buffer, tolerance = 42): Promise<Buffer> {
  const { data, info } = await sharp(inputBuffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  // Average the 4 corner pixels to detect background color
  const sampleOffsets = [
    0,
    (width - 1) * channels,
    (height - 1) * width * channels,
    ((height - 1) * width + (width - 1)) * channels,
  ];

  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const off of sampleOffsets) {
    bgR += data[off];
    bgG += data[off + 1];
    bgB += data[off + 2];
  }
  bgR /= sampleOffsets.length;
  bgG /= sampleOffsets.length;
  bgB /= sampleOffsets.length;

  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += channels) {
    const dr = out[i] - bgR;
    const dg = out[i + 1] - bgG;
    const db = out[i + 2] - bgB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    if (dist <= tolerance) {
      out[i + 3] = 0;
    } else if (dist <= tolerance * 1.35) {
      // Soft edge feathering
      const ratio = (dist - tolerance) / (tolerance * 0.35);
      out[i + 3] = Math.round(out[i + 3] * ratio);
    }
  }

  return sharp(out, { raw: { width, height, channels } }).png().toBuffer();
}

async function runFfmpeg(inputBuffer: Buffer, fromFormat: string, outExt: string, argsBuilder: (inPath: string, outPath: string) => string[]): Promise<Buffer> {
  const available = await isFfmpegAvailable();
  if (!available) {
    throw new Error(
      "FFmpeg is not installed on this server yet. Install FFmpeg (and add it to PATH) to enable live audio/video transcoding."
    );
  }

  ensureTempDir();
  const token = `${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
  const safeFrom = fromFormat.replace(/[^a-z0-9]/g, "") || "bin";
  const safeOut = outExt.replace(/[^a-z0-9]/g, "") || "bin";
  const inPath = path.join(SERVER_CONFIG.tempDir, `.ff_in_${token}.${safeFrom}`);
  const outPath = path.join(SERVER_CONFIG.tempDir, `.ff_out_${token}.${safeOut}`);

  fs.writeFileSync(inPath, inputBuffer);
  try {
    const args = argsBuilder(inPath, outPath);
    await new Promise<void>((resolve, reject) => {
      execFile("ffmpeg", args, { timeout: 120_000 }, (err, _stdout, stderr) => {
        if (err) {
          reject(new Error(`FFmpeg failed: ${stderr?.slice(-200) || err.message}`));
        } else {
          resolve();
        }
      });
    });
    return fs.readFileSync(outPath);
  } finally {
    if (fs.existsSync(inPath)) fs.unlinkSync(inPath);
    if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
  }
}

export async function convertFile(
  inputBuffer: Buffer,
  originalName: string,
  rawFromFormat: string,
  rawToFormat: string,
  options: ConversionOptions = {}
): Promise<ConversionResult> {
  const fromFormat = rawFromFormat.toLowerCase().replace(/[^a-z0-9]/g, "");
  const toFormat = rawToFormat.toLowerCase().replace(/[^a-z0-9]/g, "");
  const baseName = sanitizeBaseName(originalName);
  const quality = Math.min(100, Math.max(10, Math.round(options.quality ?? 80)));
  const tool = (options.tool || "").toLowerCase();

  const isImage = IMAGE_EXTS.has(fromFormat);
  const isAudio = AUDIO_EXTS.has(fromFormat);
  const isVideo = VIDEO_EXTS.has(fromFormat);

  // ----------------------------------------
  // 1. UTILITIES & COMPRESSORS
  // ----------------------------------------

  if (tool === "pdfcompress" || (tool === "compress" && fromFormat === "pdf")) {
    const pdfDoc = await PDFDocument.load(inputBuffer, { ignoreEncryption: true });
    pdfDoc.setProducer("Shifter PDF Engine");
    const buffer = Buffer.from(await pdfDoc.save({ useObjectStreams: true, addDefaultPage: false }));
    return { buffer, fileName: `${baseName}_compressed.pdf`, mimeType: "application/pdf", engine: "pdf-lib" };
  }

  if (tool === "photocompress" && isImage) {
    let targetExt = toFormat && ["jpg", "jpeg", "png", "webp"].includes(toFormat) ? toFormat : fromFormat;
    if (targetExt === "jpeg" || !["jpg", "png", "webp"].includes(targetExt)) targetExt = "jpg";

    let pipeline = sharp(inputBuffer);
    if (targetExt === "jpg") pipeline = pipeline.jpeg({ quality, mozjpeg: true });
    else if (targetExt === "png") pipeline = pipeline.png({ compressionLevel: 9, palette: true, quality });
    else pipeline = pipeline.webp({ quality });

    const buffer = await pipeline.toBuffer();
    return { buffer, fileName: `${baseName}_compressed.${targetExt}`, mimeType: getMimeType(targetExt), engine: "sharp" };
  }

  if (tool === "videocompress") {
    const crf = Math.round(18 + (100 - quality) * 0.25);
    const outExt = isVideo ? fromFormat : "mp4";
    const buffer = await runFfmpeg(inputBuffer, fromFormat || "mp4", outExt, (i, o) => [
      "-y", "-i", i, "-vcodec", "libx264", "-crf", String(crf), "-preset", "fast", "-b:a", "128k", o,
    ]);
    return { buffer, fileName: `${baseName}_compressed.${outExt}`, mimeType: getMimeType(outExt), engine: "ffmpeg" };
  }

  if (tool === "audiocompress") {
    const bitrate = Math.round(64 + (quality / 100) * 192);
    const outExt = isAudio ? fromFormat : "mp3";
    const buffer = await runFfmpeg(inputBuffer, fromFormat || "mp3", outExt, (i, o) => [
      "-y", "-i", i, "-b:a", `${bitrate}k`, o,
    ]);
    return { buffer, fileName: `${baseName}_compressed.${outExt}`, mimeType: getMimeType(outExt), engine: "ffmpeg" };
  }

  if (tool === "bgremove" && isImage) {
    const buffer = await removeUniformBackground(inputBuffer, options.tolerance ?? 42);
    return { buffer, fileName: `${baseName}_no_bg.png`, mimeType: "image/png", engine: "sharp-alpha" };
  }

  if (tool === "resize" && isImage) {
    const width = options.width && options.width > 0 ? Math.min(options.width, 8000) : undefined;
    const height = options.height && options.height > 0 ? Math.min(options.height, 8000) : undefined;
    if (!width && !height) {
      throw new Error("Please specify a target width or height in pixels.");
    }
    const outExt = ["jpg", "jpeg", "png", "webp"].includes(toFormat) ? toFormat : "png";
    let pipeline = sharp(inputBuffer).resize(width, height, { fit: "inside", withoutEnlargement: false });
    if (outExt === "jpg" || outExt === "jpeg") pipeline = pipeline.jpeg({ quality });
    else if (outExt === "webp") pipeline = pipeline.webp({ quality });
    else pipeline = pipeline.png();
    const buffer = await pipeline.toBuffer();
    return { buffer, fileName: `${baseName}_resized.${outExt === "jpeg" ? "jpg" : outExt}`, mimeType: getMimeType(outExt), engine: "sharp" };
  }

  if (tool === "watermark" || options.watermarkText) {
    const text = (options.watermarkText || "SHIFTER").slice(0, 60);
    if (fromFormat === "pdf") {
      const pdfDoc = await PDFDocument.load(inputBuffer, { ignoreEncryption: true });
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      for (const page of pdfDoc.getPages()) {
        const { width, height } = page.getSize();
        const fontSize = Math.max(24, Math.min(54, Math.floor(width / 12)));
        page.drawText(sanitizePdfText(text), {
          x: Math.max(40, width * 0.18),
          y: height * 0.35,
          size: fontSize,
          font,
          color: rgb(0.55, 0.55, 0.6),
          opacity: 0.28,
          rotate: degrees(35),
        });
      }
      const buffer = Buffer.from(await pdfDoc.save());
      return { buffer, fileName: `${baseName}_watermarked.pdf`, mimeType: "application/pdf", engine: "pdf-lib" };
    }
    if (isImage) {
      const meta = await sharp(inputBuffer).metadata();
      const w = meta.width || 800;
      const h = meta.height || 600;
      const fontSize = Math.max(18, Math.round(Math.min(w, h) / 10));
      const svg = `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
        <text x="50%" y="50%" font-family="sans-serif" font-size="${fontSize}" font-weight="700"
          fill="rgba(255,255,255,0.45)" stroke="rgba(0,0,0,0.25)" stroke-width="1"
          text-anchor="middle" dominant-baseline="middle" transform="rotate(-30 ${w / 2} ${h / 2})">
          ${escapeXml(text)}
        </text>
      </svg>`;
      const outExt = ["jpg", "jpeg", "png", "webp"].includes(toFormat) ? toFormat : "png";
      let pipeline = sharp(inputBuffer).composite([{ input: Buffer.from(svg), top: 0, left: 0 }]);
      if (outExt === "jpg" || outExt === "jpeg") pipeline = pipeline.jpeg({ quality });
      else if (outExt === "webp") pipeline = pipeline.webp({ quality });
      else pipeline = pipeline.png();
      const buffer = await pipeline.toBuffer();
      return { buffer, fileName: `${baseName}_watermarked.${outExt === "jpeg" ? "jpg" : outExt}`, mimeType: getMimeType(outExt), engine: "sharp" };
    }
    throw new Error("Watermarking is supported for PDF and image files.");
  }

  // ----------------------------------------
  // 2. QR TOOLS
  // ----------------------------------------

  if (toFormat === "qr" || tool === "qr") {
    const text = inputBuffer.toString("utf-8").trim();
    if (!text) throw new Error("Cannot generate a QR code from empty text.");
    const buffer = await QRCode.toBuffer(text, { width: 512, margin: 2 });
    return { buffer, fileName: `${baseName}_qr.png`, mimeType: "image/png", engine: "qrcode" };
  }

  if (toFormat === "qrscan" || tool === "qrscan") {
    if (!isImage) throw new Error("QR Scanner requires an image file (PNG, JPG, WEBP).");
    const { data, info } = await sharp(inputBuffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const decoded = jsQR(new Uint8ClampedArray(data), info.width, info.height);
    const content = decoded ? decoded.data : "No QR code detected in the uploaded image.";
    return { buffer: Buffer.from(content, "utf-8"), fileName: `${baseName}_qr_decoded.txt`, mimeType: "text/plain; charset=utf-8", engine: "jsqr" };
  }

  // ----------------------------------------
  // 3. ARCHIVE PACKAGING & INSPECTION
  // ----------------------------------------

  if (toFormat === "zip" && fromFormat !== "zip") {
    const zip = new AdmZip();
    zip.addFile(path.basename(originalName), inputBuffer);
    return { buffer: zip.toBuffer(), fileName: `${baseName}.zip`, mimeType: "application/zip", engine: "adm-zip" };
  }

  if (fromFormat === "zip" && toFormat === "txt") {
    const zip = new AdmZip(inputBuffer);
    const entries = zip.getEntries();
    const lines = [
      `ZIP Archive Manifest: ${originalName}`,
      `Total Entries: ${entries.length}`,
      "--------------------------------------------------",
      ...entries.map(
        (e) => `${e.isDirectory ? "[DIR] " : "[FILE]"} ${e.entryName} (${e.header.size} bytes uncompressed)`
      ),
    ];
    return {
      buffer: Buffer.from(lines.join("\n"), "utf-8"),
      fileName: `${baseName}_manifest.txt`,
      mimeType: "text/plain; charset=utf-8",
      engine: "adm-zip",
    };
  }

  // ----------------------------------------
  // 4. IMAGE CONVERSIONS (Sharp + pdf-lib)
  // ----------------------------------------

  if (isImage && toFormat === "pdf") {
    const pngBuffer = await sharp(inputBuffer).png().toBuffer();
    const pdfDoc = await PDFDocument.create();
    const embedded = await pdfDoc.embedPng(pngBuffer);
    const page = pdfDoc.addPage([embedded.width, embedded.height]);
    page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
    const buffer = Buffer.from(await pdfDoc.save());
    return { buffer, fileName: `${baseName}.pdf`, mimeType: "application/pdf", engine: "sharp + pdf-lib" };
  }

  if (isImage && ["jpg", "jpeg", "png", "webp", "gif", "bmp"].includes(toFormat)) {
    const normalizedOut = toFormat === "jpeg" ? "jpg" : toFormat;
    let pipeline = sharp(inputBuffer);
    if (options.width || options.height) {
      pipeline = pipeline.resize(options.width || undefined, options.height || undefined, { fit: "inside" });
    }
    if (normalizedOut === "jpg") pipeline = pipeline.jpeg({ quality, mozjpeg: true });
    else if (normalizedOut === "png") pipeline = pipeline.png({ compressionLevel: 8 });
    else if (normalizedOut === "webp") pipeline = pipeline.webp({ quality });
    else if (normalizedOut === "gif") pipeline = pipeline.gif();
    else pipeline = pipeline.png(); // BMP safe fallback output as PNG data if libvips lacks BMP encode
    const buffer = await pipeline.toBuffer();
    return { buffer, fileName: `${baseName}.${normalizedOut}`, mimeType: getMimeType(normalizedOut), engine: "sharp" };
  }

  // ----------------------------------------
  // 5. DOCUMENT CONVERSIONS (pdf-lib, pdf-parse, OpenXML)
  // ----------------------------------------

  if (fromFormat === "txt" && toFormat === "pdf") {
    const text = inputBuffer.toString("utf-8");
    const buffer = await renderTextToPdf(baseName, text);
    return { buffer, fileName: `${baseName}.pdf`, mimeType: "application/pdf", engine: "pdf-lib" };
  }

  if (fromFormat === "txt" && toFormat === "docx") {
    const buffer = buildValidDocx(inputBuffer.toString("utf-8"));
    return { buffer, fileName: `${baseName}.docx`, mimeType: getMimeType("docx"), engine: "openxml" };
  }

  if (fromFormat === "txt" && toFormat === "html") {
    const buffer = buildHtmlDocument(baseName, inputBuffer.toString("utf-8"));
    return { buffer, fileName: `${baseName}.html`, mimeType: getMimeType("html"), engine: "native-html" };
  }

  if (fromFormat === "html" && toFormat === "txt") {
    const raw = inputBuffer.toString("utf-8");
    const stripped = decodeXmlEntities(raw.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    return { buffer: Buffer.from(stripped, "utf-8"), fileName: `${baseName}.txt`, mimeType: getMimeType("txt"), engine: "native-parser" };
  }

  if (fromFormat === "html" && toFormat === "pdf") {
    const raw = inputBuffer.toString("utf-8");
    const stripped = decodeXmlEntities(raw.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<\/(p|div|h1|h2|h3|li|tr|br)>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").trim());
    const buffer = await renderTextToPdf(baseName, stripped);
    return { buffer, fileName: `${baseName}.pdf`, mimeType: "application/pdf", engine: "pdf-lib" };
  }

  if (fromFormat === "docx" && toFormat === "txt") {
    const text = extractTextFromDocx(inputBuffer);
    return { buffer: Buffer.from(text, "utf-8"), fileName: `${baseName}.txt`, mimeType: getMimeType("txt"), engine: "adm-zip-xml" };
  }

  if (fromFormat === "docx" && toFormat === "html") {
    const text = extractTextFromDocx(inputBuffer);
    return { buffer: buildHtmlDocument(baseName, text), fileName: `${baseName}.html`, mimeType: getMimeType("html"), engine: "adm-zip-xml" };
  }

  if (fromFormat === "docx" && toFormat === "pdf") {
    const text = extractTextFromDocx(inputBuffer);
    const buffer = await renderTextToPdf(baseName, text || "(Empty document)");
    return { buffer, fileName: `${baseName}.pdf`, mimeType: "application/pdf", engine: "adm-zip + pdf-lib" };
  }

  if (fromFormat === "pdf" && toFormat === "txt") {
    const text = await extractTextFromPdf(inputBuffer);
    return { buffer: Buffer.from(text || "", "utf-8"), fileName: `${baseName}.txt`, mimeType: getMimeType("txt"), engine: "pdf-parse" };
  }

  if (fromFormat === "pdf" && toFormat === "html") {
    const text = await extractTextFromPdf(inputBuffer);
    return { buffer: buildHtmlDocument(baseName, text || ""), fileName: `${baseName}.html`, mimeType: getMimeType("html"), engine: "pdf-parse" };
  }

  if (fromFormat === "pdf" && toFormat === "docx") {
    const text = await extractTextFromPdf(inputBuffer);
    const buffer = buildValidDocx(text || "No extractable text found in PDF.");
    return { buffer, fileName: `${baseName}.docx`, mimeType: getMimeType("docx"), engine: "pdf-parse + openxml" };
  }

  // ----------------------------------------
  // 6. AUDIO & VIDEO (FFmpeg via safe execFile)
  // ----------------------------------------

  if (isAudio || isVideo || AUDIO_EXTS.has(toFormat) || VIDEO_EXTS.has(toFormat)) {
    const buffer = await runFfmpeg(inputBuffer, fromFormat, toFormat, (i, o) => ["-y", "-i", i, o]);
    return { buffer, fileName: `${baseName}.${toFormat}`, mimeType: getMimeType(toFormat), engine: "ffmpeg" };
  }

  throw new Error(`Conversion from .${fromFormat.toUpperCase()} to .${toFormat.toUpperCase()} is not yet supported natively.`);
}
