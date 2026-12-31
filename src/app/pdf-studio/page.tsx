"use client";

import React, { useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { formatBytes, formatDuration } from "@/shared/format";
import {
  FileStack,
  Upload,
  ArrowUp,
  ArrowDown,
  X,
  Download,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

type PdfOp = "merge" | "split" | "transform" | "images-to-pdf";

interface StudioResult {
  downloadUrl: string;
  fileName: string;
  originalSize: number;
  outputSize: number;
  pageCount: number;
  durationMs: number;
  engine: string;
}

const OPS: { id: PdfOp; label: string; desc: string; accept: string; multiple: boolean }[] = [
  { id: "merge", label: "Merge PDFs", desc: "Combine 2–20 PDFs in your exact custom order.", accept: ".pdf,application/pdf", multiple: true },
  { id: "split", label: "Split / Extract", desc: "Extract page ranges (e.g. 1-3, 5) or burst into a ZIP.", accept: ".pdf,application/pdf", multiple: false },
  { id: "transform", label: "Rotate & Stamp", desc: "Rotate pages, add page numbers, and strip metadata.", accept: ".pdf,application/pdf", multiple: false },
  { id: "images-to-pdf", label: "Images → PDF", desc: "Combine multiple photos into a clean multi-page PDF book.", accept: "image/*", multiple: true },
];

export default function PdfStudioPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [op, setOp] = useState<PdfOp>("merge");
  const [files, setFiles] = useState<File[]>([]);
  const [ranges, setRanges] = useState("1-2");
  const [asZip, setAsZip] = useState(false);
  const [rotate, setRotate] = useState(90);
  const [pageNumbers, setPageNumbers] = useState(true);
  const [stripMeta, setStripMeta] = useState(false);
  const [pageSize, setPageSize] = useState("a4");
  const [margin, setMargin] = useState(24);
  const [status, setStatus] = useState<"idle" | "processing" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<StudioResult | null>(null);

  const currentOp = OPS.find((o) => o.id === op)!;

  const switchOp = (next: PdfOp) => {
    setOp(next);
    setFiles([]);
    setResult(null);
    setError("");
    setStatus("idle");
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    setFiles((prev) => (currentOp.multiple ? [...prev, ...incoming].slice(0, 20) : [incoming[0]]));
    setResult(null);
    setError("");
    setStatus("idle");
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const runStudio = async () => {
    if (files.length === 0) return;
    setStatus("processing");
    setError("");
    setResult(null);
    try {
      const fd = new FormData();
      fd.append("operation", op);
      files.forEach((f) => fd.append("files", f));
      if (op === "split") {
        fd.append("ranges", ranges);
        fd.append("asZip", String(asZip));
      } else if (op === "transform") {
        fd.append("rotate", String(rotate));
        fd.append("pageNumbers", String(pageNumbers));
        fd.append("stripMeta", String(stripMeta));
      } else if (op === "images-to-pdf") {
        fd.append("pageSize", pageSize);
        fd.append("margin", String(margin));
      }

      const res = await fetch("/api/pdf/studio", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Operation failed.");
      setResult(data);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run PDF Studio.");
      setStatus("error");
    }
  };

  return (
    <AppShell>
      <div className="flex flex-col gap-6 max-w-5xl">
        <div className="pb-5 rule-b">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#2878F0] mb-1">
            Advanced Studio
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#142D4E] flex items-center gap-2.5">
            <FileStack className="h-7 w-7 text-[#2878F0]" /> PDF Power Studio
          </h1>
          <p className="text-sm text-[#647B95] mt-1">{currentOp.desc}</p>
        </div>

        {/* Operation Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#EAF4FF] p-1 border border-[#DCE9F5] w-fit">
          {OPS.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => switchOp(o.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                op === o.id ? "bg-white text-[#1559C7] shadow-sm" : "text-[#647B95] hover:text-[#142D4E]"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Upload + File Queue */}
          <div className="lg:col-span-7 surface-glass rounded-2xl p-6 flex flex-col gap-5">
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                addFiles(e.dataTransfer.files);
              }}
              className="cursor-pointer rounded-xl border-2 border-dashed border-[#67BCFF]/60 bg-[#FFFFFF]/70 hover:bg-white p-8 text-center transition-colors"
            >
              <input
                ref={inputRef}
                id="pdf-studio-files"
                type="file"
                accept={currentOp.accept}
                multiple={currentOp.multiple}
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
              />
              <Upload className="h-7 w-7 text-[#2878F0] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#142D4E]">
                Drop {op === "images-to-pdf" ? "images" : "PDF file(s)"} here or click to browse
              </p>
              <p className="text-xs text-[#94A6B8] mt-1">
                {currentOp.multiple ? "Up to 20 files · reorder below" : "Single PDF file"}
              </p>
            </div>

            {files.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs text-[#647B95]">
                  <span className="font-semibold">{files.length} file(s) queued</span>
                  <button type="button" onClick={() => setFiles([])} className="hover:text-[#E05252] cursor-pointer">
                    Clear all
                  </button>
                </div>
                {files.map((f, idx) => (
                  <div key={`${f.name}-${idx}`} className="surface-solid rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-tech text-[#2878F0] font-semibold w-5">{idx + 1}.</span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#142D4E] truncate">{f.name}</p>
                        <p className="text-[11px] text-[#94A6B8] font-mono-tech">{formatBytes(f.size)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {currentOp.multiple && (
                        <>
                          <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1 rounded hover:bg-[#EAF4FF] disabled:opacity-30 cursor-pointer" title="Move up">
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => move(idx, 1)} disabled={idx === files.length - 1} className="p-1 rounded hover:bg-[#EAF4FF] disabled:opacity-30 cursor-pointer" title="Move down">
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      <button type="button" onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))} className="p-1 rounded hover:bg-[#E05252]/10 text-[#94A6B8] hover:text-[#E05252] cursor-pointer" title="Remove">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {status === "error" && error && (
              <div className="flex items-center gap-2 rounded-xl border border-[#E05252]/25 bg-[#E05252]/10 px-4 py-3 text-xs text-[#B53535]">
                <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}

            {status === "done" && result && (
              <div className="rounded-xl border border-[#16A675]/30 bg-[#16A675]/8 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#16A675]" />
                  <div className="text-xs">
                    <p className="font-bold text-[#142D4E]">{result.fileName}</p>
                    <p className="text-[#647B95] font-mono-tech">
                      {result.pageCount} page(s) · {formatBytes(result.outputSize)} · {formatDuration(result.durationMs)}
                    </p>
                  </div>
                </div>
                <a
                  href={result.downloadUrl}
                  download={result.fileName}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2878F0] hover:bg-[#1559C7] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
              </div>
            )}
          </div>

          {/* Options Panel */}
          <div className="lg:col-span-5 surface-solid rounded-2xl p-6 flex flex-col gap-5">
            <h2 className="text-sm font-bold text-[#142D4E]">Studio Options</h2>

            {op === "merge" && (
              <p className="text-xs text-[#647B95] leading-relaxed">
                Upload 2 or more PDF files and arrange them with the arrow buttons. All pages are combined into a single compressed PDF via <code className="font-mono-tech text-[#1559C7]">pdf-lib</code>.
              </p>
            )}

            {op === "split" && (
              <div className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#142D4E]">Page Ranges</span>
                  <input
                    id="pdf-ranges"
                    value={ranges}
                    onChange={(e) => setRanges(e.target.value)}
                    placeholder="e.g. 1-3, 5, 7"
                    className="ui-input rounded-xl px-3.5 py-2 text-sm font-mono-tech"
                  />
                  <span className="text-[11px] text-[#94A6B8]">Leave blank to include all pages.</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-[#142D4E] cursor-pointer">
                  <input type="checkbox" checked={asZip} onChange={(e) => setAsZip(e.target.checked)} className="accent-[#2878F0]" />
                  Export each selected page as a separate PDF inside a ZIP
                </label>
              </div>
            )}

            {op === "transform" && (
              <div className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#142D4E]">Rotate All Pages</span>
                  <select value={rotate} onChange={(e) => setRotate(Number(e.target.value))} className="ui-input rounded-xl px-3 py-2 text-sm">
                    <option value={0}>No rotation</option>
                    <option value={90}>90° Clockwise</option>
                    <option value={180}>180° Flip</option>
                    <option value={270}>270° Counter-clockwise</option>
                  </select>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-[#142D4E] cursor-pointer">
                  <input type="checkbox" checked={pageNumbers} onChange={(e) => setPageNumbers(e.target.checked)} className="accent-[#2878F0]" />
                  Stamp footer page numbers (Page 1 of N)
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-[#142D4E] cursor-pointer">
                  <input type="checkbox" checked={stripMeta} onChange={(e) => setStripMeta(e.target.checked)} className="accent-[#2878F0]" />
                  Strip Title, Author &amp; Subject metadata
                </label>
              </div>
            )}

            {op === "images-to-pdf" && (
              <div className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#142D4E]">Page Size</span>
                  <select value={pageSize} onChange={(e) => setPageSize(e.target.value)} className="ui-input rounded-xl px-3 py-2 text-sm">
                    <option value="a4">A4 Standard</option>
                    <option value="letter">US Letter</option>
                    <option value="fit">Fit to Image Dimensions</option>
                  </select>
                </label>
                {pageSize !== "fit" && (
                  <label className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-[#142D4E]">Page Margin</span>
                      <span className="font-mono-tech text-[#2878F0]">{margin} pt</span>
                    </div>
                    <input type="range" min={0} max={72} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="accent-[#2878F0]" />
                  </label>
                )}
              </div>
            )}

            <MagneticButton
              type="button"
              onClick={runStudio}
              disabled={files.length === 0 || (op === "merge" && files.length < 2) || status === "processing"}
              className="w-full glass-sheen !py-3"
            >
              {status === "processing" ? (
                <><RefreshCw className="h-4 w-4 animate-spin" /> Processing...</>
              ) : (
                `Run ${currentOp.label}`
              )}
            </MagneticButton>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
