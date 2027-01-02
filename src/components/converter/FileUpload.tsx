"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { ALL_SOURCE_FORMATS, CONVERSION_MAP, isFfmpegPair } from "@/shared/tools";
import { formatBytes, formatDuration, formatSavingsPercent, getExtension } from "@/shared/format";
import { EngineBadge } from "@/components/ui/StatusBadge";
import { MagneticButton } from "@/components/ui/MagneticButton";
import {
  Upload,
  File as FileIcon,
  CheckCircle2,
  AlertTriangle,
  Download,
  ArrowRight,
  RefreshCw,
  SlidersHorizontal,
  X,
  Share2,
  Copy,
  Check,
} from "lucide-react";

interface FileUploadProps {
  initialFrom?: string;
  initialTo?: string;
  initialTool?: string;
  onSuccess?: () => void;
}

interface ConversionOutcome {
  downloadUrl: string;
  fileName: string;
  storedFileName: string;
  originalSize: number;
  outputSize: number;
  engine: string;
  durationMs: number;
  mimeType: string;
}

const TOOL_LABELS: Record<string, string> = {
  photocompress: "Photo Compressor",
  pdfcompress: "PDF Compressor",
  videocompress: "Video Compressor",
  audiocompress: "Audio Compressor",
  bgremove: "Background Remover",
  resize: "Image Resizer",
  watermark: "Watermark Adder",
  qr: "QR Generator",
  qrscan: "QR Scanner",
};

export const FileUpload: React.FC<FileUploadProps> = ({
  initialFrom,
  initialTo,
  initialTool,
  onSuccess,
}) => {
  const { user, refreshUser } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  const [tool, setTool] = useState<string>(initialTool || "");
  const [fromFormat, setFromFormat] = useState<string>(initialFrom || "png");
  const [toFormat, setToFormat] = useState<string>(
    initialTo || (initialFrom ? CONVERSION_MAP[initialFrom]?.[0] || "jpg" : "webp")
  );
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [quality, setQuality] = useState<number>(user?.defaultQuality ?? 80);
  const [width, setWidth] = useState<string>("");
  const [height, setHeight] = useState<string>("");
  const [watermarkText, setWatermarkText] = useState<string>("Shifto AI");
  const [tolerance, setTolerance] = useState<number>(42);

  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
  const abortRef = useRef<AbortController | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [outcome, setOutcome] = useState<ConversionOutcome | null>(null);
  const [origPreviewUrl, setOrigPreviewUrl] = useState<string>("");
  const [comparePct, setComparePct] = useState<number>(50);
  const [shareState, setShareState] = useState<{ url: string; qr: string } | null>(null);
  const [sharing, setSharing] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [ffmpegAvailable, setFfmpegAvailable] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.health) setFfmpegAvailable(Boolean(d.health.ffmpegAvailable));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (user?.defaultQuality) setQuality(user.defaultQuality);
    }, 0);
    return () => window.clearTimeout(id);
  }, [user?.defaultQuality]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setTool(initialTool || "");
      if (initialFrom) {
        setFromFormat(initialFrom);
        const targets = CONVERSION_MAP[initialFrom] || [];
        if (initialTo) setToFormat(initialTo);
        else if (targets.length > 0) setToFormat(targets[0]);
      } else if (initialTo) {
        setToFormat(initialTo);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [initialFrom, initialTo, initialTool]);

  const handleSelectFile = (selected: File | null) => {
    if (!selected) return;
    if (origPreviewUrl) URL.revokeObjectURL(origPreviewUrl);
    setFile(selected);
    setOrigPreviewUrl(selected.type.startsWith("image/") ? URL.createObjectURL(selected) : "");
    setOutcome(null);
    setShareState(null);
    setErrorMsg("");
    setStatus("idle");

    const ext = getExtension(selected.name);
    if (ext && CONVERSION_MAP[ext] && !tool) {
      setFromFormat(ext);
      const targets = CONVERSION_MAP[ext];
      if (!targets.includes(toFormat)) setToFormat(targets[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) handleSelectFile(dropped);
  };

  const handleConvert = async () => {
    if (!file) {
      setErrorMsg("Select or drop a file before converting.");
      setStatus("error");
      return;
    }

    setStatus("processing");
    setErrorMsg("");
    setOutcome(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      if (tool) fd.append("tool", tool);
      fd.append("toFormat", tool === "bgremove" ? "png" : tool === "qrscan" ? "txt" : toFormat);
      fd.append("quality", String(quality));
      if (width) fd.append("width", width);
      if (height) fd.append("height", height);
      if (tool === "watermark" && watermarkText.trim()) fd.append("watermarkText", watermarkText.trim());
      if (tool === "bgremove") fd.append("tolerance", String(tolerance));

      const controller = new AbortController();
      abortRef.current = controller;
      const res = await fetch("/api/convert", { method: "POST", body: fd, signal: controller.signal });
      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.error || "Conversion failed.");

      setOutcome({
        downloadUrl: data.downloadUrl,
        fileName: data.fileName,
        storedFileName: data.record?.storedFileName || "",
        originalSize: data.originalSize,
        outputSize: data.outputSize,
        engine: data.engine,
        durationMs: data.durationMs,
        mimeType: data.mimeType,
      });
      setShareState(null);
      setComparePct(50);
      setStatus("success");
      if (user) refreshUser();
      onSuccess?.();
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMsg("Conversion cancelled.");
      } else {
        setErrorMsg(err instanceof Error ? err.message : "Unexpected error during conversion.");
      }
      setStatus("error");
    } finally {
      abortRef.current = null;
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleCreateShare = async () => {
    if (!outcome?.storedFileName) return;
    setSharing(true);
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storedFileName: outcome.storedFileName,
          displayFileName: outcome.fileName,
          ttlHours: 24,
          maxDownloads: 25,
        }),
      });
      const data = await res.json();
      if (data.success) setShareState({ url: data.shareUrl, qr: data.qrDataUrl });
    } finally {
      setSharing(false);
    }
  };

  const reset = () => {
    if (origPreviewUrl) URL.revokeObjectURL(origPreviewUrl);
    setOrigPreviewUrl("");
    setShareState(null);
    setFile(null);
    setOutcome(null);
    setErrorMsg("");
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
  };

  const effectiveFrom = file ? getExtension(file.name) || fromFormat : fromFormat;
  const availableTargets = CONVERSION_MAP[effectiveFrom] || ["zip", "pdf", "txt"];
  const usesFfmpeg = isFfmpegPair(effectiveFrom, toFormat, tool);
  const savingsLabel = outcome ? formatSavingsPercent(outcome.originalSize, outcome.outputSize) : null;

  return (
    <div className="surface-solid rounded-2xl overflow-hidden">
      {/* Top Bar */}
      <div className="px-6 py-4 rule-b flex flex-wrap items-center justify-between gap-3 bg-[#FDF9F2]">
        <div>
          <h2 className="text-[15px] font-semibold text-[#2B2118]">
            {tool ? TOOL_LABELS[tool] || tool.toUpperCase() : "File conversion workspace"}
          </h2>
          <p className="text-xs text-[#94826D] mt-0.5">
            {user
              ? "Results are saved to your account history."
              : "Guest mode — no account required to convert."}
          </p>
        </div>
        <EngineBadge
          engine={usesFfmpeg ? "ffmpeg" : "native"}
          label={usesFfmpeg ? "FFmpeg" : "Native engine"}
          ffmpegAvailable={ffmpegAvailable}
        />
      </div>

      <div className="p-6 flex flex-col gap-5">
        {/* Format Pair Row */}
        {!tool && (
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#6A5A49]">From</span>
              <select
                id="source-format"
                name="source-format"
                value={fromFormat}
                onChange={(e) => {
                  const next = e.target.value;
                  setFromFormat(next);
                  const t = CONVERSION_MAP[next]?.[0];
                  if (t) setToFormat(t);
                }}
                className="ui-input rounded-lg px-3 py-2 text-sm font-medium uppercase cursor-pointer"
              >
                {ALL_SOURCE_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>

            <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5ECE0] text-[#6A5A49]">
              <ArrowRight className="h-4 w-4" />
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#6A5A49]">To</span>
              <select
                id="target-format"
                name="target-format"
                value={toFormat}
                onChange={(e) => setToFormat(e.target.value)}
                className="ui-input !border-[#C8922A]/35 !text-[#C8922A] rounded-lg px-3 py-2 text-sm font-semibold uppercase cursor-pointer"
              >
                {(availableTargets.includes(toFormat) ? availableTargets : [toFormat, ...availableTargets]).map(
                  (fmt) => (
                    <option key={fmt} value={fmt} className="text-[#2B2118]">
                      {fmt.toUpperCase()}
                    </option>
                  )
                )}
              </select>
            </label>
          </div>
        )}

        {/* Dropzone */}
        <div
          onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`relative cursor-pointer rounded-xl border border-dashed p-8 text-center transition-all ${
            dragActive
              ? "border-[#C8922A] bg-[#F5ECE0] ring-4 ring-[#C8922A]/10"
              : file
              ? "border-[#1E8A63]/40 bg-[#1E8A63]/6"
              : "border-[#2B2118]/18 bg-[#FDF9F2] hover:border-[#C8922A]/50 hover:bg-[#F5ECE0]"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => handleSelectFile(e.target.files?.[0] || null)}
          />

          {file ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-[#1E8A63]/15 text-[#166E4E] flex items-center justify-center">
                  <FileIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2B2118] truncate">{file.name}</p>
                  <p className="text-xs text-[#94826D] tabular-nums">
                    {formatBytes(file.size)} &middot;{" "}
                    <span className="uppercase font-medium text-[#C8922A]">
                      {getExtension(file.name) || "FILE"}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  reset();
                }}
                className="rounded-lg border border-[#2B2118]/12 bg-white hover:bg-[#C84646]/10 hover:border-[#C84646]/25 p-1.5 text-[#94826D] hover:text-[#C84646] transition-colors cursor-pointer"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2.5">
              <div className="h-11 w-11 rounded-xl bg-white border border-[#2B2118]/10 shadow-sm flex items-center justify-center text-[#C8922A]">
                <Upload className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#2B2118]">
                  Drop a file here, or <span className="text-[#C8922A] underline underline-offset-2">browse</span>
                </p>
                <p className="text-xs text-[#94826D] mt-1">
                  Up to 50 MB &middot; Automatic 24-hour file expiration
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="rounded-xl bg-[#FBF7F0] border border-[#2B2118]/7 p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#6A5A49]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#94826D]" /> Output options
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {["photocompress", "videocompress", "audiocompress", "watermark", "resize", ""].includes(tool) && (
              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#6A5A49]">Quality</span>
                  <span className="font-semibold text-[#2B2118] tabular-nums">{quality}%</span>
                </div>
                <input
                  id="output-quality"
                  name="output-quality"
                  type="range"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="accent-[#C8922A] cursor-pointer"
                />
              </label>
            )}

            {tool === "watermark" && (
              <label className="flex flex-col gap-1">
                <span className="text-xs text-[#6A5A49]">Watermark text</span>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="CONFIDENTIAL"
                  className="ui-input rounded-lg px-3 py-1.5 text-sm"
                />
              </label>
            )}

            {tool === "bgremove" && (
              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#6A5A49]">Color tolerance</span>
                  <span className="font-semibold text-[#2B2118] tabular-nums">{tolerance}</span>
                </div>
                <input
                  id="bg-tolerance"
                  name="bg-tolerance"
                  type="range"
                  min={10}
                  max={110}
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="accent-[#C8922A] cursor-pointer"
                />
              </label>
            )}

            {tool === "resize" && (
              <>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#6A5A49]">Max width (px)</span>
                  <input type="number" value={width} onChange={(e) => setWidth(e.target.value)} placeholder="1280" className="ui-input rounded-lg px-3 py-1.5 text-sm tabular-nums" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-[#6A5A49]">Max height (px)</span>
                  <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="720" className="ui-input rounded-lg px-3 py-1.5 text-sm tabular-nums" />
                </label>
              </>
            )}
          </div>
        </div>

        {/* FFmpeg Notice */}
        {usesFfmpeg && !ffmpegAvailable && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#E6B84C]/55 bg-[#F6DC8A]/28 p-3.5 text-xs text-[#6E490A]">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#C8922A]" />
            <p>
              Audio/video processing requires <strong>FFmpeg</strong> on the host server. Install FFmpeg to run live media transcoding.
            </p>
          </div>
        )}

        {/* Primary Action */}
        <MagneticButton
          type="button"
          onClick={handleConvert}
          disabled={!file || status === "processing"}
          className="w-full !py-3 !text-sm"
        >
          {status === "processing" ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" /> Processing file...
            </>
          ) : (
            <>
              Convert file <ArrowRight className="h-4 w-4" />
            </>
          )}
        </MagneticButton>

        {status === "processing" && (
          <div className="flex flex-col gap-2">
            <div className="h-1.5 w-full rounded-full bg-[#F5ECE0] overflow-hidden">
              <div className="h-full w-3/4 rounded-full bg-[#C8922A] progress-sweep" />
            </div>
            <button
              type="button"
              onClick={handleCancel}
              className="self-end text-xs font-semibold text-[#C84646] hover:underline cursor-pointer"
            >
              Cancel conversion
            </button>
          </div>
        )}

        <AnimatePresence>
          {status === "error" && errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C84646]/25 bg-[#C84646]/10 p-3.5 text-sm text-[#A33030]"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#C84646]" />
                <span>{errorMsg}</span>
              </div>
              {file && (
                <button
                  type="button"
                  onClick={handleConvert}
                  className="rounded-lg bg-white border border-[#C84646]/30 px-3 py-1 text-xs font-semibold text-[#A33030] hover:bg-[#C84646]/10 cursor-pointer"
                >
                  Retry
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {status === "success" && outcome && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-xl border border-[#1E8A63]/25 bg-[#1E8A63]/8 p-4 flex flex-col gap-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 className="h-5 w-5 text-[#1E8A63] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2B2118] truncate">{outcome.fileName}</p>
                    <p className="text-xs text-[#6A5A49] tabular-nums">
                      {formatBytes(outcome.originalSize)} &rarr; {formatBytes(outcome.outputSize)}
                      {savingsLabel ? (
                        <span className="ml-1.5 font-medium text-[#166E4E]">{savingsLabel}</span>
                      ) : null}{" "}
                      &middot; {formatDuration(outcome.durationMs)} &middot; {outcome.engine}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={outcome.downloadUrl}
                    download={outcome.fileName}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8922A] hover:bg-[#A47118] px-3.5 py-2 text-xs font-medium text-white transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                  {outcome.storedFileName && (
                    <button
                      type="button"
                      onClick={handleCreateShare}
                      disabled={sharing}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8DBC6] bg-white hover:bg-[#F5ECE0] px-3 py-2 text-xs font-medium text-[#2B2118] cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5 text-[#C8922A]" /> {sharing ? "Creating..." : "Share Link"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={reset}
                    className="rounded-lg border border-[#2B2118]/14 bg-white hover:bg-[#FBF7F0] px-3 py-2 text-xs font-medium text-[#2B2118] cursor-pointer"
                  >
                    New file
                  </button>
                </div>
              </div>

              {shareState && (
                <div className="rounded-xl border border-[#E8DBC6] bg-white p-3.5 flex flex-wrap items-center gap-4">
                  <img src={shareState.qr} alt="Share QR" className="h-20 w-20 rounded-lg border border-[#E8DBC6]" />
                  <div className="flex-1 min-w-[180px] flex flex-col gap-1.5">
                    <p className="text-xs font-bold text-[#2B2118]">Expiring Share Link (24h · 25 downloads)</p>
                    <div className="flex items-center gap-2">
                      <input readOnly value={shareState.url} className="ui-input flex-1 rounded-lg px-2.5 py-1.5 text-xs font-mono-tech" />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(shareState.url);
                          setCopiedShare(true);
                          setTimeout(() => setCopiedShare(false), 1500);
                        }}
                        className="rounded-lg bg-[#F5ECE0] hover:bg-[#E8DBC6] px-2.5 py-1.5 text-xs font-semibold text-[#2B2118] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedShare ? <><Check className="h-3.5 w-3.5 text-[#1E8A63]" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {outcome.mimeType.startsWith("image/") && (
                origPreviewUrl ? (
                  <div className="rounded-xl border border-[#E8DBC6] bg-white p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#6A5A49]">
                      <span>Before (Original)</span>
                      <span className="font-mono-tech text-[#C8922A]">Drag slider to compare</span>
                      <span>After (Output)</span>
                    </div>
                    <div className="relative h-56 sm:h-64 w-full overflow-hidden rounded-lg bg-[#FBF7F0] select-none">
                      <img src={`${outcome.downloadUrl}&inline=1`} alt="Converted output" className="absolute inset-0 h-full w-full object-contain" />
                      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - comparePct}% 0 0)` }}>
                        <img src={origPreviewUrl} alt="Original file" className="h-full w-full object-contain" />
                      </div>
                      <div className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#C8922A]" style={{ left: `${comparePct}%` }} />
                    </div>
                    <input
                      id="compare-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={comparePct}
                      onChange={(e) => setComparePct(Number(e.target.value))}
                      className="w-full accent-[#C8922A] cursor-pointer"
                    />
                  </div>
                ) : (
                  <div className="rounded-lg border border-[#2B2118]/8 bg-white p-3 flex justify-center">
                    <img src={`${outcome.downloadUrl}&inline=1`} alt={outcome.fileName} className="max-h-56 rounded object-contain" />
                  </div>
                )
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
