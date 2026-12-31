import type { ToolCategory, ToolDefinition } from "./types";

export const TOOL_CATEGORIES: { id: "all" | ToolCategory; name: string; shortDesc: string }[] = [
  { id: "all", name: "All Tools", shortDesc: "Complete catalog" },
  { id: "document", name: "Documents", shortDesc: "PDF, DOCX, TXT, HTML" },
  { id: "image", name: "Images", shortDesc: "JPG, PNG, WEBP, GIF, SVG" },
  { id: "compressor", name: "Compressors", shortDesc: "Shrink file sizes" },
  { id: "utility", name: "Utilities", shortDesc: "QR, resize, watermark, bg" },
  { id: "archive", name: "Archives", shortDesc: "ZIP packaging" },
  { id: "audio", name: "Audio", shortDesc: "MP3, WAV, FLAC, OGG" },
  { id: "video", name: "Video", shortDesc: "MP4, MOV, MKV, WEBM" },
  { id: "ebook", name: "E-books", shortDesc: "EPUB, MOBI, PDF" },
];

export const TOOL_CATALOG: ToolDefinition[] = [
  // Documents (Real native engines via pdf-lib, pdf-parse, adm-zip OpenXML!)
  { id: "pdf-docx", name: "PDF to DOCX", desc: "Extract PDF text into a real Word (.docx) OpenXML document.", from: "pdf", to: "docx", category: "document", engine: "native", engineLabel: "pdf-parse + OpenXML", popular: true },
  { id: "docx-pdf", name: "DOCX to PDF", desc: "Extract Word text from XML and render clean paginated PDF.", from: "docx", to: "pdf", category: "document", engine: "native", engineLabel: "adm-zip + pdf-lib", popular: true },
  { id: "pdf-txt", name: "PDF to TXT", desc: "Extract raw readable text from every page of a PDF.", from: "pdf", to: "txt", category: "document", engine: "native", engineLabel: "pdf-parse", popular: true },
  { id: "txt-pdf", name: "TXT to PDF", desc: "Format plain text files into clean multi-page PDFs.", from: "txt", to: "pdf", category: "document", engine: "native", engineLabel: "pdf-lib", popular: true },
  { id: "html-pdf", name: "HTML to PDF", desc: "Convert HTML markup content into a printable PDF document.", from: "html", to: "pdf", category: "document", engine: "native", engineLabel: "pdf-lib" },
  { id: "pdf-html", name: "PDF to HTML", desc: "Export extracted PDF text into a styled HTML web page.", from: "pdf", to: "html", category: "document", engine: "native", engineLabel: "pdf-parse" },
  { id: "docx-txt", name: "DOCX to TXT", desc: "Extract plain text cleanly from Word .docx files.", from: "docx", to: "txt", category: "document", engine: "native", engineLabel: "adm-zip XML" },
  { id: "txt-docx", name: "TXT to DOCX", desc: "Package plain text into a valid Microsoft Word .docx file.", from: "txt", to: "docx", category: "document", engine: "native", engineLabel: "OpenXML" },
  { id: "html-txt", name: "HTML to TXT", desc: "Strip HTML tags and export clean plain text.", from: "html", to: "txt", category: "document", engine: "native", engineLabel: "Native Parser" },
  { id: "txt-html", name: "TXT to HTML", desc: "Wrap plain text in a clean semantic dark/light HTML file.", from: "txt", to: "html", category: "document", engine: "native", engineLabel: "Native Builder" },

  // Images (Real native Sharp engine!)
  { id: "jpg-png", name: "JPG to PNG", desc: "Convert JPEG photos into lossless PNG images.", from: "jpg", to: "png", category: "image", engine: "native", engineLabel: "Sharp", popular: true },
  { id: "png-jpg", name: "PNG to JPG", desc: "Convert PNG graphics into compact JPEG images.", from: "png", to: "jpg", category: "image", engine: "native", engineLabel: "Sharp", popular: true },
  { id: "png-webp", name: "PNG to WEBP", desc: "Optimize PNGs into modern lightweight WEBP format.", from: "png", to: "webp", category: "image", engine: "native", engineLabel: "Sharp", popular: true },
  { id: "jpg-webp", name: "JPG to WEBP", desc: "Shrink JPEGs into crisp web-ready WEBP images.", from: "jpg", to: "webp", category: "image", engine: "native", engineLabel: "Sharp" },
  { id: "webp-jpg", name: "WEBP to JPG", desc: "Convert WEBP images into universal JPEG format.", from: "webp", to: "jpg", category: "image", engine: "native", engineLabel: "Sharp" },
  { id: "webp-png", name: "WEBP to PNG", desc: "Convert WEBP images into lossless transparent PNG.", from: "webp", to: "png", category: "image", engine: "native", engineLabel: "Sharp" },
  { id: "svg-png", name: "SVG to PNG", desc: "Rasterize vector SVG graphics into high-res PNG.", from: "svg", to: "png", category: "image", engine: "native", engineLabel: "Sharp" },
  { id: "svg-jpg", name: "SVG to JPG", desc: "Rasterize vector SVG drawings into compact JPEG.", from: "svg", to: "jpg", category: "image", engine: "native", engineLabel: "Sharp" },
  { id: "gif-png", name: "GIF to PNG", desc: "Convert GIF image frames into clean PNG format.", from: "gif", to: "png", category: "image", engine: "native", engineLabel: "Sharp" },
  { id: "jpg-pdf", name: "JPG to PDF", desc: "Embed a JPEG image inside a fitted PDF page.", from: "jpg", to: "pdf", category: "image", engine: "native", engineLabel: "pdf-lib" },
  { id: "png-pdf", name: "PNG to PDF", desc: "Embed a PNG image inside a fitted PDF page.", from: "png", to: "pdf", category: "image", engine: "native", engineLabel: "pdf-lib" },

  // Compressors
  { id: "photo-compress", name: "Photo Size Compressor", desc: "Reduce JPG/PNG/WEBP file size with custom quality slider.", tool: "photocompress", category: "compressor", engine: "native", engineLabel: "Sharp", popular: true },
  { id: "pdf-compress", name: "PDF Compressor", desc: "Optimize PDF streams and metadata to cut file size.", tool: "pdfcompress", category: "compressor", engine: "native", engineLabel: "pdf-lib", popular: true },
  { id: "video-compress", name: "Video Size Compressor", desc: "Compress video files via H.264 CRF encoding (requires FFmpeg).", tool: "videocompress", category: "compressor", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "audio-compress", name: "Audio Size Compressor", desc: "Lower audio bitrate for smaller files (requires FFmpeg).", tool: "audiocompress", category: "compressor", engine: "ffmpeg", engineLabel: "FFmpeg" },

  // Utilities (Real native engines!)
  { id: "qr-gen", name: "QR Generator", desc: "Generate downloadable high-res PNG QR codes from any text or URL.", tool: "qr", category: "utility", engine: "native", engineLabel: "qrcode", popular: true },
  { id: "qr-scan", name: "QR Scanner", desc: "Decode embedded text or links from uploaded QR images.", tool: "qrscan", category: "utility", engine: "native", engineLabel: "jsQR", popular: true },
  { id: "img-resize", name: "Image Resizer", desc: "Resize images to exact pixel width and height dimensions.", tool: "resize", category: "utility", engine: "native", engineLabel: "Sharp" },
  { id: "bg-remove", name: "Background Remover", desc: "Removes uniform corner-matched backgrounds into transparent PNG.", tool: "bgremove", category: "utility", engine: "native", engineLabel: "Sharp Alpha" },
  { id: "watermark", name: "Watermark Adder", desc: "Stamp diagonal custom text watermarks onto PDFs or images.", tool: "watermark", category: "utility", engine: "native", engineLabel: "pdf-lib / Sharp" },

  // Archives
  { id: "to-zip", name: "Pack File to ZIP", desc: "Compress any uploaded file into a standard ZIP archive.", from: "txt", to: "zip", category: "archive", engine: "native", engineLabel: "adm-zip" },
  { id: "zip-manifest", name: "Inspect ZIP Contents", desc: "Extract a structured manifest list of files inside a ZIP archive.", from: "zip", to: "txt", category: "archive", engine: "native", engineLabel: "adm-zip" },

  // Audio (FFmpeg)
  { id: "mp3-wav", name: "MP3 to WAV", desc: "Transcode MP3 tracks to uncompressed WAV (requires FFmpeg).", from: "mp3", to: "wav", category: "audio", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "wav-mp3", name: "WAV to MP3", desc: "Encode lossless WAV tracks into compact MP3 (requires FFmpeg).", from: "wav", to: "mp3", category: "audio", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "aac-mp3", name: "AAC to MP3", desc: "Transcode AAC audio into MP3 (requires FFmpeg).", from: "aac", to: "mp3", category: "audio", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "ogg-mp3", name: "OGG to MP3", desc: "Transcode OGG audio into MP3 (requires FFmpeg).", from: "ogg", to: "mp3", category: "audio", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "flac-mp3", name: "FLAC to MP3", desc: "Convert high-res FLAC into portable MP3 (requires FFmpeg).", from: "flac", to: "mp3", category: "audio", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "m4a-mp3", name: "M4A to MP3", desc: "Convert Apple M4A tracks into MP3 (requires FFmpeg).", from: "m4a", to: "mp3", category: "audio", engine: "ffmpeg", engineLabel: "FFmpeg" },

  // Video (FFmpeg)
  { id: "mp4-mp3", name: "MP4 to MP3", desc: "Extract audio track from MP4 videos (requires FFmpeg).", from: "mp4", to: "mp3", category: "video", engine: "ffmpeg", engineLabel: "FFmpeg", popular: true },
  { id: "mp4-avi", name: "MP4 to AVI", desc: "Transcode MP4 video clips to AVI (requires FFmpeg).", from: "mp4", to: "avi", category: "video", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "avi-mp4", name: "AVI to MP4", desc: "Transcode AVI clips to modern MP4 (requires FFmpeg).", from: "avi", to: "mp4", category: "video", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "mov-mp4", name: "MOV to MP4", desc: "Convert Apple MOV clips to web-ready MP4 (requires FFmpeg).", from: "mov", to: "mp4", category: "video", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "mkv-mp4", name: "MKV to MP4", desc: "Convert MKV containers into standard MP4 (requires FFmpeg).", from: "mkv", to: "mp4", category: "video", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "webm-mp4", name: "WEBM to MP4", desc: "Convert WebM videos into MP4 (requires FFmpeg).", from: "webm", to: "mp4", category: "video", engine: "ffmpeg", engineLabel: "FFmpeg" },
  { id: "mp4-gif", name: "MP4 to GIF", desc: "Turn short MP4 clips into animated GIFs (requires FFmpeg).", from: "mp4", to: "gif", category: "video", engine: "ffmpeg", engineLabel: "FFmpeg" },

  // E-books (Planned / Partial)
  { id: "txt-epub", name: "TXT to PDF E-book", desc: "Format plain text manuscripts into printable PDF books.", from: "txt", to: "pdf", category: "ebook", engine: "native", engineLabel: "pdf-lib" },
  { id: "pdf-epub", name: "PDF to EPUB (Roadmap)", desc: "Planned Calibre/EPUB worker integration for full reflowable e-books.", from: "pdf", to: "epub", category: "ebook", engine: "partial", engineLabel: "Planned" },
];

export const CONVERSION_MAP: Record<string, string[]> = {
  pdf: ["docx", "txt", "html", "zip"],
  docx: ["pdf", "txt", "html", "zip"],
  txt: ["pdf", "docx", "html", "zip", "qr"],
  html: ["pdf", "txt", "zip"],
  jpg: ["png", "webp", "pdf", "gif", "zip", "qrscan"],
  jpeg: ["png", "webp", "pdf", "gif", "zip", "qrscan"],
  png: ["jpg", "webp", "pdf", "gif", "zip", "qrscan"],
  webp: ["jpg", "png", "pdf", "gif", "zip", "qrscan"],
  svg: ["png", "jpg", "webp", "zip"],
  gif: ["png", "jpg", "webp", "zip"],
  bmp: ["png", "jpg", "webp", "zip"],
  zip: ["txt"],
  mp3: ["wav", "ogg", "flac", "aac", "m4a", "zip"],
  wav: ["mp3", "ogg", "flac", "aac", "zip"],
  aac: ["mp3", "wav", "flac", "zip"],
  ogg: ["mp3", "wav", "flac", "zip"],
  flac: ["mp3", "wav", "ogg", "zip"],
  m4a: ["mp3", "wav", "flac", "zip"],
  mp4: ["mp3", "avi", "mov", "mkv", "webm", "gif", "zip"],
  avi: ["mp4", "mov", "webm", "zip"],
  mov: ["mp4", "avi", "webm", "zip"],
  mkv: ["mp4", "avi", "webm", "zip"],
  webm: ["mp4", "avi", "mov", "zip"],
};

export const ALL_SOURCE_FORMATS = Object.keys(CONVERSION_MAP).sort();

export function getCategoryForFormat(ext: string): ToolCategory {
  const f = ext.toLowerCase();
  if (["pdf", "docx", "txt", "html", "ppt", "xlsx"].includes(f)) return "document";
  if (["jpg", "jpeg", "png", "webp", "svg", "gif", "bmp"].includes(f)) return "image";
  if (["mp3", "wav", "aac", "ogg", "flac", "m4a"].includes(f)) return "audio";
  if (["mp4", "avi", "mov", "mkv", "webm"].includes(f)) return "video";
  if (["zip", "tar", "7z", "rar"].includes(f)) return "archive";
  if (["epub", "mobi"].includes(f)) return "ebook";
  return "utility";
}

export function isFfmpegPair(fromFormat: string, toFormat: string, tool?: string): boolean {
  if (tool === "videocompress" || tool === "audiocompress") return true;
  if (toFormat === "zip") return false;
  const media = ["mp3", "wav", "aac", "ogg", "flac", "m4a", "mp4", "avi", "mov", "mkv", "webm"];
  return media.includes(fromFormat.toLowerCase()) || media.includes(toFormat.toLowerCase());
}
