"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { formatBytes } from "@/shared/format";
import { Download, FileCheck2, AlertTriangle, Clock, ShieldCheck, ArrowRight } from "lucide-react";

interface ShareMeta {
  token: string;
  displayFileName: string;
  fileSizeBytes: number;
  mimeType: string;
  downloads: number;
  maxDownloads: number;
  expiresAt: string;
  expired: boolean;
  exhausted: boolean;
  fileAvailable: boolean;
}

export default function ShareDownloadPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [meta, setMeta] = useState<ShareMeta | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/share/${encodeURIComponent(token)}?meta=1`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) setError(d.error || "Link unavailable.");
        else setMeta(d.share);
      })
      .catch(() => setError("Failed to verify share link."))
      .finally(() => setLoading(false));
  }, [token]);

  const unavailable = !meta || meta.expired || meta.exhausted || !meta.fileAvailable;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="surface-glass rounded-3xl p-8 sm:p-10 w-full max-w-md text-center flex flex-col items-center gap-5">
          {loading ? (
            <p className="text-sm text-[#6A5A49]">Verifying shared file...</p>
          ) : error || unavailable ? (
            <>
              <div className="h-14 w-14 rounded-2xl bg-[#C84646]/10 text-[#C84646] flex items-center justify-center">
                <AlertTriangle className="h-7 w-7" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#2B2118]">Link Unavailable</h1>
                <p className="text-sm text-[#6A5A49] mt-1.5">
                  {error ||
                    (meta?.expired
                      ? "This expiring link has passed its retention window."
                      : meta?.exhausted
                      ? "This link has reached its maximum download limit."
                      : "This temporary file has been removed from disk.")}
                </p>
              </div>
              <Link
                href="/converter/run"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8922A] hover:bg-[#A47118] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Convert a File <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <>
              <div className="h-14 w-14 rounded-2xl bg-[#F5ECE0] text-[#C8922A] border border-white flex items-center justify-center">
                <FileCheck2 className="h-7 w-7" />
              </div>
              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-widest text-[#C8922A]">
                  Shared via Shifto AI
                </p>
                <h1 className="text-xl font-bold text-[#2B2118] mt-1 break-all">
                  {meta.displayFileName}
                </h1>
                <p className="text-xs text-[#6A5A49] font-mono-tech mt-1">
                  {formatBytes(meta.fileSizeBytes)} · {meta.downloads}/{meta.maxDownloads} downloads used
                </p>
              </div>

              <div className="w-full rounded-xl bg-white/80 border border-[#E8DBC6] p-3.5 text-xs text-[#6A5A49] flex flex-col gap-1.5">
                <span className="inline-flex items-center justify-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#C8922A]" /> Expires {new Date(meta.expiresAt).toLocaleString()}
                </span>
                <span className="inline-flex items-center justify-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#1E8A63]" /> Verified path-safe download
                </span>
              </div>

              <a
                href={`/api/share/${encodeURIComponent(meta.token)}`}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C8922A] hover:bg-[#A47118] py-3 text-sm font-semibold text-white shadow-sm transition-colors"
              >
                <Download className="h-4 w-4" /> Download File
              </a>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
