"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { Modal } from "@/components/ui/Modal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { formatBytes, formatDuration, formatSavingsPercent } from "@/shared/format";
import type { ConversionRecord } from "@/shared/types";
import Link from "next/link";
import { Download, Trash2, Search, ArrowRight, RefreshCw, Eye, RotateCcw, Share2, Copy, Check } from "lucide-react";

export default function HistoryPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [records, setRecords] = useState<ConversionRecord[]>([]);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<"all" | "pdf" | "images" | "batch" | "other">("all");
  const [fetching, setFetching] = useState(true);
  const [selected, setSelected] = useState<ConversionRecord | null>(null);
  const [shareInfo, setShareInfo] = useState<{ url: string; qr: string } | null>(null);
  const [sharing, setSharing] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const loadHistory = useCallback(async () => {
    setFetching(true);
    try {
      const res = await fetch("/api/history", { cache: "no-store" });
      const data = await res.json();
      if (data.success) setRecords(data.records || []);
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (!user) return;
    let active = true;
    fetch("/api/history", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success) setRecords(data.records || []);
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [user, loading, router]);

  const handleDeleteOne = async (id: string) => {
    const res = await fetch(`/api/history/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setRecords((prev) => prev.filter((r) => r.id !== id));
      if (selected?.id === id) setSelected(null);
    }
  };

  const handleClearAll = async () => {
    const res = await fetch("/api/history", { method: "DELETE" });
    if (res.ok) setRecords([]);
    setConfirmClearOpen(false);
  };

  const filtered = records.filter((r) => {
    const q = search.toLowerCase();
    const matchesQuery =
      !q ||
      r.originalName.toLowerCase().includes(q) ||
      r.fromFormat.toLowerCase().includes(q) ||
      r.toFormat.toLowerCase().includes(q) ||
      r.engine.toLowerCase().includes(q);
    const isPdf = r.fromFormat === "pdf" || r.toFormat === "pdf";
    const isImg = ["jpg", "jpeg", "png", "webp", "gif", "svg", "bmp"].includes(r.fromFormat) || ["jpg", "png", "webp", "gif"].includes(r.toFormat);
    const isBatch = r.fromFormat === "batch" || r.engine === "batch-zip";
    const matchesCat =
      filterCat === "all" ||
      (filterCat === "pdf" && isPdf) ||
      (filterCat === "images" && isImg) ||
      (filterCat === "batch" && isBatch) ||
      (filterCat === "other" && !isPdf && !isImg && !isBatch);
    return matchesQuery && matchesCat;
  });

  const createShareFromHistory = async (rec: ConversionRecord) => {
    if (!rec.storedFileName) return;
    setSharing(true);
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storedFileName: rec.storedFileName,
          displayFileName: rec.outputFileName,
          ttlHours: 24,
          maxDownloads: 25,
        }),
      });
      const data = await res.json();
      if (data.success) setShareInfo({ url: data.shareUrl, qr: data.qrDataUrl });
    } finally {
      setSharing(false);
    }
  };

  if (loading || !user) {
    return (
      <AppShell>
        <div className="py-24 text-center text-[#94A6B8] text-sm">Loading history...</div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-6 max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 rule-b">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#142D4E]">Conversion History</h1>
            <p className="text-sm text-[#647B95] mt-1 tabular-nums">
              {records.length} saved conversion{records.length === 1 ? "" : "s"}.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadHistory}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE9F5] bg-white hover:bg-[#F4F9FF] px-3.5 py-2 text-xs font-semibold text-[#142D4E] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#2878F0] ${fetching ? "animate-spin" : ""}`} /> Refresh
            </button>
            {records.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E05252]/25 bg-[#E05252]/8 hover:bg-[#E05252]/15 px-3.5 py-2 text-xs font-semibold text-[#E05252] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear All
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#94A6B8]" />
            <input
              id="history-search"
              name="history-search"
              type="text"
              placeholder="Search filename, format, or engine..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ui-input w-full rounded-xl py-2 pl-10 pr-4 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["all", "pdf", "images", "batch", "other"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer transition-colors ${
                  filterCat === cat
                    ? "bg-[#2878F0] text-white"
                    : "bg-white border border-[#DCE9F5] text-[#647B95] hover:text-[#142D4E]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="surface-solid rounded-2xl overflow-hidden">
          {fetching ? (
            <div className="py-16 text-center text-xs text-[#94A6B8]">Loading records...</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-semibold text-[#142D4E]">No conversions found</p>
              <p className="text-xs text-[#647B95] mt-1">
                {search ? "Try clearing your search filter." : "Convert a file while signed in to save it here."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="rule-b bg-[#F4F9FF] text-[11px] font-semibold uppercase tracking-wider text-[#94A6B8]">
                    <th className="py-3 pl-5 pr-4">File</th>
                    <th className="py-3 px-4">From &rarr; To</th>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-4">Engine / Speed</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 pl-4 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE9F5] text-[13px]">
                  {filtered.map((rec) => {
                    const diff = formatSavingsPercent(rec.originalSize, rec.outputSize);
                    return (
                      <tr key={rec.id} className="hover:bg-[#F4F9FF]/70 transition-colors">
                        <td className="py-3.5 pl-5 pr-4 font-semibold text-[#142D4E] max-w-[200px] truncate">
                          {rec.originalName}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono-tech text-xs">
                          <span className="text-[#647B95] uppercase">{rec.fromFormat}</span>
                          <ArrowRight className="inline h-3 w-3 mx-1.5 text-[#94A6B8]" />
                          <span className="text-[#2878F0] font-semibold uppercase">{rec.toFormat}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#647B95] tabular-nums">
                          {formatBytes(rec.originalSize)} &rarr; {formatBytes(rec.outputSize)}
                          {diff && <span className="ml-1.5 text-[#16A675] font-medium">{diff}</span>}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                          <span className="text-[#142D4E] font-medium font-mono-tech">{rec.engine}</span>
                          <span className="text-[#94A6B8] ml-1.5 tabular-nums">{formatDuration(rec.durationMs)}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#647B95] tabular-nums">
                          {new Date(rec.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => { setSelected(rec); setShareInfo(null); }}
                              className="rounded-lg border border-[#DCE9F5] bg-white hover:bg-[#EAF4FF] p-1.5 text-[#647B95] hover:text-[#2878F0] cursor-pointer"
                              title="View details"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            {rec.fromFormat !== "batch" && rec.fromFormat !== "img" && (
                              <Link
                                href={`/converter/run?from=${encodeURIComponent(rec.fromFormat)}&to=${encodeURIComponent(rec.toFormat)}`}
                                className="rounded-lg border border-[#DCE9F5] bg-white hover:bg-[#EAF4FF] p-1.5 text-[#647B95] hover:text-[#2878F0]"
                                title="Run this conversion again"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </Link>
                            )}
                            <a
                              href={rec.downloadUrl}
                              download={rec.outputFileName}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#EAF4FF] hover:bg-[#2878F0] text-[#2878F0] hover:text-white px-2.5 py-1 text-xs font-semibold transition-colors"
                            >
                              <Download className="h-3 w-3" /> Save
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteOne(rec.id)}
                              className="rounded-lg hover:bg-[#E05252]/10 p-1.5 text-[#94A6B8] hover:text-[#E05252] cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* History Details Modal (Screen #20) */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.originalName || "Conversion Details"}
        description="Individual conversion metadata recorded in the database."
        footer={
          selected && (
            <>
              <MagneticButton variant="secondary" onClick={() => setSelected(null)} className="!py-2 !text-xs">
                Close
              </MagneticButton>
              <button
                type="button"
                onClick={() => createShareFromHistory(selected)}
                disabled={sharing}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#DCE9F5] bg-white hover:bg-[#EAF4FF] px-3.5 py-2 text-xs font-semibold text-[#142D4E] cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5 text-[#2878F0]" /> {sharing ? "Sharing..." : "Share Link"}
              </button>
              <a
                href={selected.downloadUrl}
                download={selected.outputFileName}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#2878F0] hover:bg-[#1559C7] px-4 py-2 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" /> Download Output
              </a>
            </>
          )
        }
      >
        {selected && (
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#F4F9FF] p-3">
              <dt className="text-[#94A6B8]">Format</dt>
              <dd className="font-mono-tech font-semibold text-[#142D4E] mt-0.5 uppercase">
                {selected.fromFormat} &rarr; {selected.toFormat}
              </dd>
            </div>
            <div className="rounded-xl bg-[#F4F9FF] p-3">
              <dt className="text-[#94A6B8]">Status</dt>
              <dd className="font-semibold text-[#16A675] mt-0.5 capitalize">{selected.status}</dd>
            </div>
            <div className="rounded-xl bg-[#F4F9FF] p-3">
              <dt className="text-[#94A6B8]">Original Size</dt>
              <dd className="font-mono-tech font-medium text-[#142D4E] mt-0.5">{formatBytes(selected.originalSize)}</dd>
            </div>
            <div className="rounded-xl bg-[#F4F9FF] p-3">
              <dt className="text-[#94A6B8]">Output Size</dt>
              <dd className="font-mono-tech font-medium text-[#142D4E] mt-0.5">{formatBytes(selected.outputSize)}</dd>
            </div>
            <div className="rounded-xl bg-[#F4F9FF] p-3">
              <dt className="text-[#94A6B8]">Engine</dt>
              <dd className="font-mono-tech font-medium text-[#142D4E] mt-0.5">{selected.engine}</dd>
            </div>
            <div className="rounded-xl bg-[#F4F9FF] p-3">
              <dt className="text-[#94A6B8]">Duration</dt>
              <dd className="font-mono-tech font-medium text-[#142D4E] mt-0.5">{formatDuration(selected.durationMs)}</dd>
            </div>
            {shareInfo && (
              <div className="col-span-2 rounded-xl border border-[#DCE9F5] bg-[#F4F9FF] p-3 flex items-center gap-3">
                <img src={shareInfo.qr} alt="Share QR" className="h-16 w-16 rounded-md border border-[#DCE9F5] bg-white" />
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <span className="font-bold text-[#142D4E]">Expiring Share Link</span>
                  <div className="flex items-center gap-1.5">
                    <input readOnly value={shareInfo.url} className="ui-input flex-1 rounded-md px-2 py-1 text-[11px] font-mono-tech" />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(shareInfo.url);
                        setCopiedShare(true);
                        setTimeout(() => setCopiedShare(false), 1500);
                      }}
                      className="rounded-md bg-[#EAF4FF] px-2 py-1 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      {copiedShare ? <Check className="h-3 w-3 text-[#16A675]" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </dl>
        )}
      </Modal>

      {/* Clear All Confirm Modal */}
      <Modal
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title="Clear all conversion history?"
        description="This permanently deletes all your saved conversion records and associated temporary files on disk."
        footer={
          <>
            <MagneticButton variant="secondary" onClick={() => setConfirmClearOpen(false)} className="!py-2 !text-xs">
              Cancel
            </MagneticButton>
            <MagneticButton variant="danger" onClick={handleClearAll} className="!py-2 !text-xs">
              Delete All History
            </MagneticButton>
          </>
        }
      />
    </AppShell>
  );
}
