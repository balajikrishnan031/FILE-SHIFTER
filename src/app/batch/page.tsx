"use client";

import React, { useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { formatBytes, formatDuration, formatSavingsPercent } from "@/shared/format";
import { Layers, Upload, X, Download, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";

interface BatchResultItem {
  originalName: string;
  outputName?: string;
  originalSize: number;
  outputSize?: number;
  engine?: string;
  ok: boolean;
  error?: string;
}

interface BatchResponse {
  downloadUrl: string;
  fileName: string;
  successCount: number;
  failedCount: number;
  totalInputBytes: number;
  totalOutputBytes: number;
  zipSize: number;
  durationMs: number;
  results: BatchResultItem[];
}

export default function BatchConverterPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [toFormat, setToFormat] = useState("webp");
  const [quality, setQuality] = useState(80);
  const [width, setWidth] = useState("");
  const [status, setStatus] = useState<"idle" | "processing" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [resp, setResp] = useState<BatchResponse | null>(null);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)].slice(0, 15));
    setResp(null);
    setError("");
    setStatus("idle");
  };

  const runBatch = async () => {
    if (files.length === 0) return;
    setStatus("processing");
    setError("");
    setResp(null);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("files", f));
      fd.append("toFormat", toFormat);
      fd.append("quality", String(quality));
      if (width) fd.append("width", width);

      const res = await fetch("/api/convert/batch", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Batch conversion failed.");
      setResp(data);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run batch job.");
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
            <Layers className="h-7 w-7 text-[#2878F0]" /> Batch File Converter
          </h1>
          <p className="text-sm text-[#647B95] mt-1">
            Convert up to 15 files simultaneously and download everything bundled as one clean ZIP archive.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
              <input ref={inputRef} id="batch-files" type="file" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} />
              <Upload className="h-7 w-7 text-[#2878F0] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#142D4E]">Drop multiple files here or click to browse</p>
              <p className="text-xs text-[#94A6B8] mt-1">Up to 15 files per batch · output bundled into ZIP</p>
            </div>

            {files.length > 0 && (
              <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                {files.map((f, idx) => (
                  <div key={`${f.name}-${idx}`} className="surface-solid rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#142D4E] truncate">{f.name}</p>
                      <p className="font-mono-tech text-[11px] text-[#94A6B8]">{formatBytes(f.size)}</p>
                    </div>
                    <button type="button" onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))} className="p-1 text-[#94A6B8] hover:text-[#E05252] cursor-pointer">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {status === "error" && error && (
              <div className="flex items-center gap-2 rounded-xl border border-[#E05252]/25 bg-[#E05252]/10 px-4 py-3 text-xs text-[#B53535]">
                <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 surface-solid rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-[#142D4E]">Batch Settings</h2>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#142D4E]">Target Format</span>
              <select value={toFormat} onChange={(e) => setToFormat(e.target.value)} className="ui-input rounded-xl px-3 py-2 text-sm font-mono-tech uppercase">
                {["webp", "jpg", "png", "pdf", "docx", "txt", "html", "zip"].map((fmt) => (
                  <option key={fmt} value={fmt}>{fmt.toUpperCase()}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#142D4E]">Quality</span>
                <span className="font-mono-tech text-[#2878F0]">{quality}%</span>
              </div>
              <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="accent-[#2878F0]" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#142D4E]">Optional Max Width (images, px)</span>
              <input value={width} onChange={(e) => setWidth(e.target.value)} type="number" placeholder="e.g. 1280" className="ui-input rounded-xl px-3 py-2 text-sm font-mono-tech" />
            </label>

            <MagneticButton onClick={runBatch} disabled={files.length === 0 || status === "processing"} className="w-full glass-sheen !py-3 mt-1">
              {status === "processing" ? (
                <><RefreshCw className="h-4 w-4 animate-spin" /> Converting {files.length} file(s)...</>
              ) : (
                `Convert ${files.length || ""} File(s) to ZIP`
              )}
            </MagneticButton>
          </div>
        </div>

        {/* Batch Results Breakdown */}
        {resp && (
          <div className="surface-solid rounded-2xl overflow-hidden">
            <div className="px-6 py-4 rule-b bg-[#F8FBFF] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-[#16A675]" />
                <div>
                  <p className="text-sm font-bold text-[#142D4E]">
                    {resp.successCount} converted · {resp.failedCount} failed · {formatDuration(resp.durationMs)}
                  </p>
                  <p className="text-xs font-mono-tech text-[#647B95]">
                    {formatBytes(resp.totalInputBytes)} → {formatBytes(resp.totalOutputBytes)} ({formatSavingsPercent(resp.totalInputBytes, resp.totalOutputBytes) || "Done"}) · ZIP: {formatBytes(resp.zipSize)}
                  </p>
                </div>
              </div>
              <a
                href={resp.downloadUrl}
                download={resp.fileName}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2878F0] hover:bg-[#1559C7] px-4 py-2 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" /> Download ZIP
              </a>
            </div>
            <div className="divide-y divide-[#DCE9F5] text-xs">
              {resp.results.map((r, i) => (
                <div key={i} className="px-6 py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#142D4E] truncate">{r.originalName}</p>
                    {r.ok ? (
                      <p className="text-[#647B95] font-mono-tech">
                        → {r.outputName} · {formatBytes(r.originalSize)} → {formatBytes(r.outputSize || 0)}
                      </p>
                    ) : (
                      <p className="text-[#E05252]">{r.error}</p>
                    )}
                  </div>
                  <span className={`font-semibold shrink-0 ${r.ok ? "text-[#16A675]" : "text-[#E05252]"}`}>
                    {r.ok ? r.engine : "Failed"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
