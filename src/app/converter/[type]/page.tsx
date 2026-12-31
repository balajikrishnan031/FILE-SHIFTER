"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { FileUpload } from "@/components/converter/FileUpload";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TOOL_CATALOG } from "@/shared/tools";
import {
  FileText,
  Image as ImageIcon,
  Music,
  Video,
  Archive,
  QrCode,
  ArrowLeft,
  Download,
  ArrowRight,
} from "lucide-react";

const CATEGORY_META: Record<
  string,
  { title: string; desc: string; icon: React.ComponentType<{ className?: string }>; defaultFrom?: string; defaultTo?: string }
> = {
  document: {
    title: "Documents",
    desc: "Convert PDF, OpenXML Word (.docx), plain text, and HTML files.",
    icon: FileText,
    defaultFrom: "txt",
    defaultTo: "pdf",
  },
  image: {
    title: "Images",
    desc: "Optimize, resize, watermark, and convert JPG, PNG, WEBP, SVG, and GIF via Sharp.",
    icon: ImageIcon,
    defaultFrom: "png",
    defaultTo: "webp",
  },
  audio: {
    title: "Audio",
    desc: "Transcode and compress MP3, WAV, FLAC, OGG, AAC, and M4A tracks via FFmpeg.",
    icon: Music,
    defaultFrom: "mp3",
    defaultTo: "wav",
  },
  video: {
    title: "Video",
    desc: "Convert MP4, AVI, MOV, MKV, WEBM, extract MP3 audio, or export GIFs via FFmpeg.",
    icon: Video,
    defaultFrom: "mp4",
    defaultTo: "mp3",
  },
  archive: {
    title: "Archives",
    desc: "Package files into ZIP archives or extract readable ZIP manifests.",
    icon: Archive,
    defaultFrom: "txt",
    defaultTo: "zip",
  },
  utility: {
    title: "QR & Utilities",
    desc: "Generate high-resolution QR codes, decode QR images, resize, watermark, or remove solid backgrounds.",
    icon: QrCode,
    defaultFrom: "png",
    defaultTo: "qrscan",
  },
};

export default function ConverterTypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = use(params);
  const meta = CATEGORY_META[type] || CATEGORY_META.document;
  const Icon = meta.icon;
  const relatedTools = TOOL_CATALOG.filter((t) =>
    type === "utility" ? t.category === "utility" || t.category === "compressor" : t.category === type
  );

  const [qrText, setQrText] = useState("https://shifter.app");
  const [qrLoading, setQrLoading] = useState(false);
  const [qrUrl, setQrUrl] = useState("");
  const [qrErr, setQrErr] = useState("");

  const handleGenerateQr = async () => {
    if (!qrText.trim()) return;
    setQrLoading(true);
    setQrErr("");
    try {
      const fd = new FormData();
      fd.append("file", new Blob([qrText], { type: "text/plain" }), "qr_payload.txt");
      fd.append("toFormat", "qr");
      const res = await fetch("/api/convert", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "QR generation failed");
      setQrUrl(data.downloadUrl);
    } catch (e) {
      setQrErr(e instanceof Error ? e.message : "Failed to generate QR.");
    } finally {
      setQrLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="flex flex-col gap-6 max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 rule-b">
          <div>
            <Link href="/converters" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94826D] hover:text-[#2B2118] mb-2">
              <ArrowLeft className="h-3.5 w-3.5" /> Directory
            </Link>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#2B2118] flex items-center gap-2.5">
              <Icon className="h-6 w-6 text-[#C8922A]" /> {meta.title}
            </h1>
            <p className="text-sm text-[#6A5A49] mt-1">{meta.desc}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-5">
            {type === "utility" && (
              <div className="surface-solid rounded-2xl p-6 flex flex-col gap-4">
                <h2 className="text-[15px] font-semibold text-[#2B2118]">QR code generator</h2>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={qrText}
                    onChange={(e) => setQrText(e.target.value)}
                    placeholder="Enter URL or text..."
                    className="ui-input flex-1 rounded-lg px-3.5 py-2 text-sm"
                  />
                  <MagneticButton onClick={handleGenerateQr} disabled={qrLoading || !qrText.trim()}>
                    {qrLoading ? "Generating..." : "Generate"}
                  </MagneticButton>
                </div>
                {qrErr && <p className="text-xs text-[#C84646]">{qrErr}</p>}
                {qrUrl && (
                  <div className="pt-4 rule-t flex flex-wrap items-center gap-5">
                    <img src={`${qrUrl}&inline=1`} alt="Generated QR Code" className="h-32 w-32 rounded-lg border border-[#2B2118]/10 p-1.5 bg-white" />
                    <div className="flex flex-col gap-2">
                      <p className="text-sm font-medium text-[#2B2118]">QR PNG ready</p>
                      <a
                        href={qrUrl}
                        download="shifter_qr.png"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2B2118] hover:bg-[#3E2F21] px-3.5 py-2 text-xs font-medium text-white w-fit"
                      >
                        <Download className="h-3.5 w-3.5" /> Download PNG
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            <FileUpload initialFrom={meta.defaultFrom} initialTo={meta.defaultTo} />
          </div>

          <aside className="lg:col-span-4 surface-solid rounded-2xl overflow-hidden">
            <div className="px-4 py-3 rule-b bg-[#FDF9F2] text-xs font-semibold text-[#6A5A49]">
              In this category
            </div>
            <div className="divide-y divide-[#2B2118]/6">
              {relatedTools.map((t) => {
                const href = t.tool
                  ? `/converter/run?tool=${encodeURIComponent(t.tool)}`
                  : `/converter/run?from=${encodeURIComponent(t.from || "")}&to=${encodeURIComponent(t.to || "")}`;
                return (
                  <Link
                    key={t.id}
                    href={href}
                    className="flex items-center justify-between px-4 py-2.5 text-[13px] text-[#2B2118] hover:bg-[#FBF7F0] hover:text-[#C8922A] transition-colors"
                  >
                    <span>{t.name}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#94826D]" />
                  </Link>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
