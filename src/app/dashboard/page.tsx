"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { FileUpload } from "@/components/converter/FileUpload";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { formatBytes, formatDuration } from "@/shared/format";
import { getUserQuotaBytes } from "@/shared/limits";
import { TOOL_CATALOG } from "@/shared/tools";
import { getRecentToolIds } from "@/shared/recentTools";
import type { ConversionRecord } from "@/shared/types";
import { ArrowRight, Download, FileStack, Layers, ScanSearch, Code2, Star, Clock } from "lucide-react";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [recent, setRecent] = useState<ConversionRecord[]>([]);
  const [recentToolIds] = useState<string[]>(() => getRecentToolIds());
  const [loadingHistory, setLoadingHistory] = useState(true);

  const fetchRecent = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/history", { cache: "no-store" });
      const data = await res.json();
      if (data.success) setRecent((data.records || []).slice(0, 6));
    } finally {
      setLoadingHistory(false);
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
        if (active && data.success) setRecent((data.records || []).slice(0, 6));
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <AppShell>
        <div className="py-24 text-center text-[#94826D] text-sm">Loading workspace...</div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-7 max-w-6xl">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 rule-b">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#2B2118]">
              Overview
            </h1>
            <p className="text-sm text-[#6A5A49] mt-1">
              Signed in as {user.name} ({user.email})
            </p>
          </div>
          <MagneticButton href="/converters" variant="secondary" className="!py-2 !text-xs">
            All tools <ArrowRight className="h-3.5 w-3.5" />
          </MagneticButton>
        </div>

        {/* Single Ruled KPI Bar */}
        {(() => {
          const { quotaBytes, quotaMb } = getUserQuotaBytes(user.plan);
          const pct = Math.min(100, Math.round(((user.storageUsedBytes || 0) / quotaBytes) * 100));
          return (
            <div className="surface-solid rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#2B2118]/8">
              <div className="p-5">
                <p className="text-xs text-[#756553]">Total conversions</p>
                <p className="mt-1 text-2xl font-semibold text-[#2B2118] tabular-nums">{user.totalConversions}</p>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-[#756553]">
                  <span>Account quota ({user.plan})</span>
                  <span className="font-mono-tech text-[#845910]">{pct}%</span>
                </div>
                <p className="mt-1 text-xl font-semibold text-[#2B2118] tabular-nums">
                  {formatBytes(user.storageUsedBytes)} <span className="text-xs font-normal text-[#756553]">/ {quotaMb} MB</span>
                </p>
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#F5ECE0] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      pct >= 90 ? "bg-[#C84646]" : pct >= 70 ? "bg-[#D48A1E]" : "bg-[#A47118]"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#756553]">Default quality</p>
                <p className="mt-1 text-2xl font-semibold text-[#2B2118] tabular-nums">{user.defaultQuality}%</p>
              </div>
            </div>
          );
        })()}

        {/* Pinned Favourite Tools (from DB) */}
        {(user.favoriteTools?.length || 0) > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A47118] mr-1">
              <Star className="h-3.5 w-3.5 fill-[#C8922A] text-[#C8922A]" /> Favourites:
            </span>
            {user.favoriteTools.map((id) => {
              const t = TOOL_CATALOG.find((x) => x.id === id);
              if (!t) return null;
              const href = t.tool
                ? `/converter/run?tool=${encodeURIComponent(t.tool)}`
                : `/converter/run?from=${encodeURIComponent(t.from || "")}&to=${encodeURIComponent(t.to || "")}`;
              return (
                <Link
                  key={id}
                  href={href}
                  className="rounded-lg border border-[#E8DBC6] bg-white hover:border-[#C8922A] px-2.5 py-1 text-xs font-medium text-[#2B2118]"
                >
                  {t.name}
                </Link>
              );
            })}
          </div>
        )}

        {/* Recently Used Tools (localStorage) */}
        {recentToolIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6A5A49] mr-1">
              <Clock className="h-3.5 w-3.5 text-[#C8922A]" /> Recent:
            </span>
            {recentToolIds.map((id) => {
              const t = TOOL_CATALOG.find((x) => x.id === id);
              if (!t) return null;
              const href = t.tool
                ? `/converter/run?tool=${encodeURIComponent(t.tool)}`
                : `/converter/run?from=${encodeURIComponent(t.from || "")}&to=${encodeURIComponent(t.to || "")}`;
              return (
                <Link
                  key={id}
                  href={href}
                  className="rounded-lg border border-[#E8DBC6] bg-[#F5ECE0]/60 hover:bg-white hover:border-[#C8922A] px-2.5 py-1 text-xs font-medium text-[#2B2118] transition-colors"
                >
                  {t.name}
                </Link>
              );
            })}
          </div>
        )}

        {/* Quick Advanced Studios Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "PDF Studio", desc: "Merge, split, rotate", href: "/pdf-studio", icon: FileStack },
            { label: "Batch Convert", desc: "15 files → ZIP", href: "/batch", icon: Layers },
            { label: "File Inspector", desc: "Hashes & EXIF strip", href: "/inspector", icon: ScanSearch },
            { label: "Dev Utilities", desc: "JSON, Base64, JWT", href: "/dev-tools", icon: Code2 },
          ].map((st) => {
            const Icon = st.icon;
            return (
              <Link
                key={st.href}
                href={st.href}
                className="surface-solid rounded-xl p-3.5 flex items-center gap-3 hover:border-[#C8922A] transition-colors"
              >
                <div className="h-9 w-9 rounded-lg bg-[#F5ECE0] text-[#C8922A] flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#2B2118] truncate">{st.label}</p>
                  <p className="text-[11px] text-[#94826D] truncate">{st.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Split Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7">
            <FileUpload onSuccess={fetchRecent} />
          </div>

          <section className="xl:col-span-5 surface-solid rounded-2xl overflow-hidden">
            <div className="px-5 py-4 rule-b bg-[#FDF9F2] flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[#2B2118]">Recent shifts</h2>
              <Link href="/history" className="text-xs font-medium text-[#C8922A] hover:underline">
                View all
              </Link>
            </div>

            {loadingHistory ? (
              <p className="text-xs text-[#94826D] py-12 text-center">Loading...</p>
            ) : recent.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#94826D]">
                No conversions yet. Convert a file on the left to populate your activity.
              </div>
            ) : (
              <div className="divide-y divide-[#2B2118]/8">
                {recent.map((item) => (
                  <div key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FBF7F0] transition-colors">
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[#2B2118] truncate">{item.originalName}</p>
                      <p className="text-[11px] text-[#94826D] mt-0.5 tabular-nums">
                        <span className="uppercase">{item.fromFormat}</span> &rarr;{" "}
                        <span className="uppercase font-medium text-[#C8922A]">{item.toFormat}</span> &middot;{" "}
                        {formatDuration(item.durationMs)}
                      </p>
                    </div>
                    <a
                      href={item.downloadUrl}
                      download={item.outputFileName}
                      className="shrink-0 rounded-lg border border-[#2B2118]/12 bg-white hover:bg-[#F5ECE0] p-1.5 text-[#6A5A49] hover:text-[#C8922A] transition-colors"
                      title="Download"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
