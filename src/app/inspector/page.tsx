"use client";

import React, { useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { formatBytes } from "@/shared/format";
import { ScanSearch, Upload, ShieldCheck, Copy, Check, Download, AlertTriangle } from "lucide-react";

interface InspectedInfo {
  name: string;
  extension: string;
  declaredMime: string;
  sizeBytes: number;
  magicType: string;
  hexHeader: string;
  sha256: string;
  md5: string;
  canStripMetadata: boolean;
  image?: {
    width: number;
    height: number;
    megapixels: number | null;
    format: string;
    space: string;
    channels: number;
    hasAlpha: boolean;
    density: number | null;
    hasExif: boolean;
    hasIcc: boolean;
    dominantHex: string | null;
    palette: string[];
  };
  pdf?: {
    pageCount: number;
    firstPageSize: string | null;
    title: string | null;
    author: string | null;
    subject: string | null;
    creator: string | null;
    producer: string | null;
    isEncrypted: boolean;
  };
  archive?: {
    entryCount: number;
    uncompressedBytes: number;
    compressionRatio: number;
    entries: { name: string; size: number; isDir: boolean }[];
  };
  text?: { lines: number; words: number; characters: number; readingTimeMin: number };
}

export default function FileInspectorPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<InspectedInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [stripping, setStripping] = useState(false);
  const [cleanResult, setCleanResult] = useState<{ downloadUrl: string; fileName: string; outputSize: number } | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const inspectFile = async (f: File | null) => {
    if (!f) return;
    setFile(f);
    setLoading(true);
    setError("");
    setCleanResult(null);
    try {
      const fd = new FormData();
      fd.append("file", f);
      fd.append("action", "inspect");
      const res = await fetch("/api/inspect", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Inspect failed.");
      setInfo(data.info);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Inspection error.");
    } finally {
      setLoading(false);
    }
  };

  const stripMetadata = async () => {
    if (!file) return;
    setStripping(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("action", "strip");
      const res = await fetch("/api/inspect", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Strip failed.");
      setCleanResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Metadata stripping failed.");
    } finally {
      setStripping(false);
    }
  };

  const copyText = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  };

  return (
    <AppShell>
      <div className="flex flex-col gap-6 max-w-5xl">
        <div className="pb-5 rule-b">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#2878F0] mb-1">
            Advanced Studio
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#142D4E] flex items-center gap-2.5">
            <ScanSearch className="h-7 w-7 text-[#2878F0]" /> File Inspector &amp; Privacy Stripper
          </h1>
          <p className="text-sm text-[#647B95] mt-1">
            Verify file integrity with SHA-256/MD5 hashes, detect real magic-byte signatures, extract dominant color palettes, and strip EXIF/PDF metadata.
          </p>
        </div>

        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            inspectFile(e.dataTransfer.files?.[0] || null);
          }}
          className="surface-glass cursor-pointer rounded-2xl p-8 text-center border-2 border-dashed border-[#67BCFF]/60 hover:border-[#2878F0] transition-colors"
        >
          <input ref={inputRef} id="inspect-file" type="file" className="hidden" onChange={(e) => inspectFile(e.target.files?.[0] || null)} />
          <Upload className="h-7 w-7 text-[#2878F0] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#142D4E]">
            {loading ? "Analyzing binary headers & metadata..." : "Drop any file here to inspect its contents & hashes"}
          </p>
          <p className="text-xs text-[#94A6B8] mt-1">Supports Images, PDF, ZIP/DOCX, TXT/JSON/HTML, and generic binaries</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-[#E05252]/25 bg-[#E05252]/10 px-4 py-3 text-xs text-[#B53535]">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {info && (
          <div className="flex flex-col gap-5">
            {/* Core Fingerprint */}
            <div className="surface-solid rounded-2xl p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rule-b pb-4">
                <div>
                  <h2 className="text-base font-bold text-[#142D4E]">{info.name}</h2>
                  <p className="text-xs text-[#647B95] font-mono-tech mt-0.5">
                    {formatBytes(info.sizeBytes)} · Detected: <span className="text-[#1559C7] font-semibold">{info.magicType}</span>
                  </p>
                </div>
                {info.canStripMetadata && (
                  <MagneticButton onClick={stripMetadata} disabled={stripping} className="!py-2 !px-4 !text-xs">
                    <ShieldCheck className="h-4 w-4" />
                    {stripping ? "Stripping..." : "Strip Metadata & Clean"}
                  </MagneticButton>
                )}
              </div>

              {cleanResult && (
                <div className="rounded-xl bg-[#16A675]/10 border border-[#16A675]/25 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[#107E58] font-semibold">
                    Clean file ready: {cleanResult.fileName} ({formatBytes(cleanResult.outputSize)})
                  </span>
                  <a href={cleanResult.downloadUrl} download={cleanResult.fileName} className="inline-flex items-center gap-1 rounded-lg bg-[#16A675] text-white px-3 py-1.5 font-semibold">
                    <Download className="h-3.5 w-3.5" /> Download Clean Copy
                  </a>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  { key: "sha256", label: "SHA-256 Hash", val: info.sha256 },
                  { key: "md5", label: "MD5 Hash", val: info.md5 },
                  { key: "hex", label: "Magic Bytes (First 16 Bytes)", val: info.hexHeader },
                  { key: "mime", label: "Declared MIME", val: info.declaredMime },
                ].map((row) => (
                  <div key={row.key} className="rounded-xl bg-[#F4F9FF] border border-[#DCE9F5] p-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#94A6B8]">{row.label}</p>
                      <p className="font-mono-tech text-[#142D4E] break-all mt-1">{row.val}</p>
                    </div>
                    <button type="button" onClick={() => copyText(row.val, row.key)} className="text-[#94A6B8] hover:text-[#2878F0] p-1 shrink-0 cursor-pointer">
                      {copied === row.key ? <Check className="h-3.5 w-3.5 text-[#16A675]" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Image Deep Panel + Dominant Color Palette */}
            {info.image && (
              <div className="surface-solid rounded-2xl p-6 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-[#142D4E]">Image Properties &amp; Extracted Color Palette</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Dimensions</span><p className="font-mono-tech font-bold text-[#142D4E] mt-0.5">{info.image.width} × {info.image.height}</p></div>
                  <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Megapixels</span><p className="font-mono-tech font-bold text-[#142D4E] mt-0.5">{info.image.megapixels ?? "—"} MP</p></div>
                  <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Color Space</span><p className="font-mono-tech font-bold text-[#142D4E] mt-0.5 uppercase">{info.image.space}</p></div>
                  <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">EXIF / ICC</span><p className="font-bold mt-0.5 text-[#1559C7]">{info.image.hasExif ? "EXIF Found" : "No EXIF"} · {info.image.hasIcc ? "ICC" : "No ICC"}</p></div>
                </div>
                {info.image.palette.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {info.image.palette.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => copyText(hex, hex)}
                        className="flex items-center gap-2 rounded-xl border border-[#DCE9F5] bg-white px-3 py-1.5 text-xs font-mono-tech text-[#142D4E] hover:border-[#2878F0] cursor-pointer"
                      >
                        <span className="h-4 w-4 rounded-md border border-black/10" style={{ backgroundColor: hex }} />
                        {copied === hex ? "Copied!" : hex}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PDF Panel */}
            {info.pdf && (
              <div className="surface-solid rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Pages</span><p className="font-mono-tech font-bold text-[#142D4E] mt-0.5">{info.pdf.pageCount}</p></div>
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Page Size</span><p className="font-mono-tech font-bold text-[#142D4E] mt-0.5">{info.pdf.firstPageSize || "—"}</p></div>
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Encrypted</span><p className="font-bold text-[#142D4E] mt-0.5">{info.pdf.isEncrypted ? "Yes" : "No"}</p></div>
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Title</span><p className="font-medium text-[#142D4E] mt-0.5 truncate">{info.pdf.title || "—"}</p></div>
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Author</span><p className="font-medium text-[#142D4E] mt-0.5 truncate">{info.pdf.author || "—"}</p></div>
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Producer</span><p className="font-medium text-[#142D4E] mt-0.5 truncate">{info.pdf.producer || "—"}</p></div>
              </div>
            )}

            {/* Archive Tree Panel */}
            {info.archive && (
              <div className="surface-solid rounded-2xl p-6 flex flex-col gap-3">
                <h3 className="text-sm font-bold text-[#142D4E]">
                  Archive Contents ({info.archive.entryCount} entries · {info.archive.compressionRatio}% compressed)
                </h3>
                <div className="max-h-60 overflow-y-auto rounded-xl border border-[#DCE9F5] bg-[#F4F9FF] divide-y divide-[#DCE9F5] text-xs font-mono-tech">
                  {info.archive.entries.map((e, i) => (
                    <div key={i} className="px-3.5 py-2 flex justify-between gap-3">
                      <span className="truncate text-[#142D4E]">{e.isDir ? "[DIR] " : ""}{e.name}</span>
                      <span className="text-[#94A6B8] shrink-0">{formatBytes(e.size)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Text Stats Panel */}
            {info.text && (
              <div className="surface-solid rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Words</span><p className="font-mono-tech font-bold text-[#142D4E] mt-0.5">{info.text.words}</p></div>
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Lines</span><p className="font-mono-tech font-bold text-[#142D4E] mt-0.5">{info.text.lines}</p></div>
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Characters</span><p className="font-mono-tech font-bold text-[#142D4E] mt-0.5">{info.text.characters}</p></div>
                <div className="rounded-xl bg-[#EAF4FF]/60 p-3"><span className="text-[#94A6B8]">Reading Time</span><p className="font-mono-tech font-bold text-[#142D4E] mt-0.5">~{info.text.readingTimeMin} min</p></div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
