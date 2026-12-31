"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { CONVERSION_MAP } from "@/shared/tools";
import { formatBytes, getExtension } from "@/shared/format";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Upload, ArrowRight, CheckCircle2, Download, AlertTriangle, RefreshCw } from "lucide-react";

export const QuickUploadSection: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [target, setTarget] = useState("pdf");
  const [status, setStatus] = useState<"idle" | "processing" | "done" | "error">("idle");
  const [result, setResult] = useState<{ url: string; name: string; size: number } | null>(null);
  const [error, setError] = useState("");

  const pickFile = (f: File | null) => {
    if (!f) return;
    setFile(f);
    setResult(null);
    setError("");
    setStatus("idle");
    const ext = getExtension(f.name);
    const next = CONVERSION_MAP[ext]?.[0];
    if (next) setTarget(next);
  };

  const runQuickConvert = async () => {
    if (!file) return;
    setStatus("processing");
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("toFormat", target);
      const res = await fetch("/api/convert", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Conversion failed.");
      setResult({ url: data.downloadUrl, name: data.fileName, size: data.outputSize });
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to convert file.");
      setStatus("error");
    }
  };

  const ext = file ? getExtension(file.name) : "";
  const options = ext && CONVERSION_MAP[ext] ? CONVERSION_MAP[ext] : ["pdf", "docx", "png", "webp", "zip"];

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl sm:text-[42px] font-bold tracking-[-0.025em] text-[#142D4E]">
          Your Files. <span className="font-editorial text-[#2878F0] font-normal">One Simple Start.</span>
        </h2>
        <p className="mt-2.5 text-base text-[#647B95]">
          Drop your files here and choose what you want to do.
        </p>
      </div>

      <div
        onDragEnter={(e) => { e.preventDefault(); setDrag(true); }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={(e) => { e.preventDefault(); setDrag(false); }}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pickFile(e.dataTransfer.files?.[0] || null);
        }}
        className={`surface-glass rounded-3xl p-6 sm:p-10 transition-all duration-200 ${
          drag ? "!border-[#2878F0] shadow-[0_0_0_6px_rgba(40,120,240,0.12)]" : ""
        }`}
      >
        <input
          ref={inputRef}
          id="quick-upload-input"
          name="quick-upload-input"
          type="file"
          className="hidden"
          onChange={(e) => pickFile(e.target.files?.[0] || null)}
        />

        {!file ? (
          <div className="flex flex-col items-center text-center gap-4">
            <div
              onClick={() => inputRef.current?.click()}
              className={`h-14 w-14 rounded-2xl bg-[#EAF4FF] border border-[#DCE9F5] text-[#2878F0] flex items-center justify-center cursor-pointer transition-transform duration-200 ${
                drag ? "-translate-y-1.5 scale-105" : "hover:-translate-y-1"
              }`}
            >
              <Upload className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-semibold text-[#142D4E]">
                Drag &amp; drop a file, or{" "}
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="text-[#2878F0] hover:underline cursor-pointer"
                >
                  browse files
                </button>
              </p>
              <p className="mt-1.5 text-xs text-[#647B95] font-mono-tech">
                PDF · DOCX · TXT · HTML · JPG · PNG · WEBP · SVG · ZIP · QR
              </p>
            </div>
            <p className="text-xs text-[#94A6B8]">
              Max 50 MB &middot; Automatic 24-hour temporary file expiration &middot; Guest conversions supported
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#142D4E] truncate">{file.name}</p>
                <p className="text-xs text-[#647B95] font-mono-tech mt-0.5">
                  {formatBytes(file.size)} &middot; {ext.toUpperCase() || "FILE"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 text-xs text-[#647B95]">
                  Convert to
                  <select
                    id="quick-upload-target"
                    name="quick-upload-target"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="ui-input rounded-lg px-2.5 py-1.5 text-xs font-mono-tech font-semibold uppercase"
                  >
                    {options.map((fmt) => (
                      <option key={fmt} value={fmt}>
                        {fmt.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>

                <MagneticButton onClick={runQuickConvert} disabled={status === "processing"} className="!py-2 !px-4 !text-sm">
                  {status === "processing" ? (
                    <><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Processing...</>
                  ) : (
                    <>Convert <ArrowRight className="h-3.5 w-3.5" /></>
                  )}
                </MagneticButton>

                <button
                  type="button"
                  onClick={() => { setFile(null); setResult(null); setError(""); setStatus("idle"); }}
                  className="text-xs text-[#94A6B8] hover:text-[#142D4E] cursor-pointer px-2"
                >
                  Clear
                </button>
              </div>
            </div>

            {status === "processing" && (
              <div className="h-1.5 w-full rounded-full bg-[#EAF4FF] overflow-hidden">
                <div className="h-full w-3/4 rounded-full bg-[#2878F0] progress-sweep" />
              </div>
            )}

            {status === "error" && error && (
              <div className="flex items-center gap-2 rounded-xl bg-[#E05252]/10 border border-[#E05252]/20 px-4 py-2.5 text-xs text-[#E05252]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {status === "done" && result && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#16A675]/10 border border-[#16A675]/25 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-medium text-[#142D4E]">
                  <CheckCircle2 className="h-4 w-4 text-[#16A675]" />
                  <span>{result.name}</span>
                  <span className="text-xs font-mono-tech text-[#647B95]">({formatBytes(result.size)})</span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={result.url}
                    download={result.name}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2878F0] hover:bg-[#1559C7] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                  <Link href="/converter/run" className="text-xs font-medium text-[#2878F0] hover:underline">
                    Full options
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
