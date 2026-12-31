"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { EngineBadge } from "@/components/ui/StatusBadge";
import { TOOL_CATALOG, TOOL_CATEGORIES } from "@/shared/tools";
import {
  FileText,
  Image as ImageIcon,
  Music,
  Video,
  Archive,
  QrCode,
  BookOpen,
  Search,
  ArrowRight,
  Gauge,
  LayoutGrid,
  List,
  Layers,
  FileStack,
  ScanSearch,
  Code2,
  Star,
} from "lucide-react";

const CATEGORY_ICONS = {
  document: FileText,
  image: ImageIcon,
  audio: Music,
  video: Video,
  archive: Archive,
  ebook: BookOpen,
  utility: QrCode,
  compressor: Gauge,
};

export default function ConvertersPage() {
  const { user, toggleFavoriteTool } = useAuth();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [engineFilter, setEngineFilter] = useState<"all" | "native" | "ffmpeg">("all");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [ffmpegAvailable, setFfmpegAvailable] = useState(false);
  const favSet = new Set(user?.favoriteTools || []);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.health) setFfmpegAvailable(Boolean(d.health.ffmpegAvailable));
      })
      .catch(() => {});
  }, []);

  const filtered = TOOL_CATALOG.filter((tool) => {
    const matchesCat = category === "all" || tool.category === category;
    const matchesEngine = engineFilter === "all" || tool.engine === engineFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tool.name.toLowerCase().includes(q) ||
      tool.desc.toLowerCase().includes(q) ||
      (tool.from || "").includes(q) ||
      (tool.to || "").includes(q);
    return matchesCat && matchesEngine && matchesSearch;
  });

  return (
    <AppShell>
      <div className="flex flex-col gap-6 max-w-5xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 rule-b">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#2B2118]">
              Tools directory
            </h1>
            <p className="text-sm text-[#6A5A49] mt-1 tabular-nums">
              {filtered.length} of {TOOL_CATALOG.length} tools shown. Select any row to launch the converter.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-[#F5ECE0] p-0.5 border border-[#2B2118]/6">
              {(["all", "native", "ffmpeg"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setEngineFilter(mode)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-all ${
                    engineFilter === mode
                      ? "bg-white text-[#2B2118] shadow-[0_1px_2px_rgba(43,33,24,0.08)]"
                      : "text-[#6A5A49] hover:text-[#2B2118]"
                  }`}
                >
                  {mode === "all" ? "All" : mode === "native" ? "Native" : "FFmpeg"}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg bg-[#F5ECE0] p-0.5 border border-[#2B2118]/6">
              <button
                onClick={() => setViewMode("list")}
                aria-label="List view"
                className={`p-1.5 rounded-md cursor-pointer ${viewMode === "list" ? "bg-white text-[#2B2118] shadow-sm" : "text-[#94826D] hover:text-[#2B2118]"}`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={`p-1.5 rounded-md cursor-pointer ${viewMode === "grid" ? "bg-white text-[#2B2118] shadow-sm" : "text-[#94826D] hover:text-[#2B2118]"}`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Pinned Advanced Studios */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { name: "PDF Studio", desc: "Merge, split & stamp", href: "/pdf-studio", icon: FileStack },
            { name: "Batch Converter", desc: "Up to 15 files → ZIP", href: "/batch", icon: Layers },
            { name: "File Inspector", desc: "Hashes & strip EXIF", href: "/inspector", icon: ScanSearch },
            { name: "Dev Utilities", desc: "JSON, Base64 & JWT", href: "/dev-tools", icon: Code2 },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.href}
                href={s.href}
                className="group surface-glass glass-sheen rounded-xl p-3.5 flex items-center gap-3 hover:border-[#C8922A] transition-colors"
              >
                <div className="h-9 w-9 rounded-lg bg-[#C8922A]/12 text-[#A47118] flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#2B2118] truncate">{s.name}</p>
                  <p className="text-[11px] text-[#6A5A49] truncate">{s.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Search + Tabs */}
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#94826D]" />
            <input
              id="tools-search"
              name="tools-search"
              type="text"
              placeholder="Filter by name, format (pdf, webp, docx), or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ui-input w-full rounded-xl py-2 pl-10 pr-4 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TOOL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  category === cat.id
                    ? "bg-[#2B2118] text-white"
                    : "bg-white border border-[#2B2118]/10 text-[#6A5A49] hover:border-[#2B2118]/25 hover:text-[#2B2118]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="surface-solid rounded-2xl p-12 text-center text-sm text-[#6A5A49]">
            No tools match your filters. Try clearing the search box.
          </div>
        ) : viewMode === "list" ? (
          <div className="surface-solid rounded-2xl overflow-hidden divide-y divide-[#2B2118]/8">
            {filtered.map((tool) => {
              const Icon = CATEGORY_ICONS[tool.category] || FileText;
              const href = tool.tool
                ? `/converter/run?tool=${encodeURIComponent(tool.tool)}`
                : `/converter/run?from=${encodeURIComponent(tool.from || "")}&to=${encodeURIComponent(tool.to || "")}`;
              return (
                <Link
                  key={tool.id}
                  href={href}
                  className="group grid grid-cols-1 md:grid-cols-12 items-center gap-2 md:gap-4 px-5 py-3.5 hover:bg-[#FBF7F0] transition-colors"
                >
                  <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-[#F5ECE0] text-[#C8922A] flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-[#2B2118] truncate">{tool.name}</span>
                  </div>
                  <p className="md:col-span-5 text-xs text-[#6A5A49] truncate">{tool.desc}</p>
                  <div className="md:col-span-3 flex items-center md:justify-end gap-2.5">
                    {user && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFavoriteTool(tool.id);
                        }}
                        aria-label="Toggle favourite"
                        className="p-1 rounded hover:bg-[#F5ECE0] cursor-pointer"
                      >
                        <Star className={`h-3.5 w-3.5 ${favSet.has(tool.id) ? "fill-[#C8922A] text-[#C8922A]" : "text-[#94826D]"}`} />
                      </button>
                    )}
                    <EngineBadge engine={tool.engine} label={tool.engineLabel} ffmpegAvailable={ffmpegAvailable} />
                    <ArrowRight className="h-3.5 w-3.5 text-[#94826D] group-hover:text-[#C8922A] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filtered.map((tool) => {
              const Icon = CATEGORY_ICONS[tool.category] || FileText;
              const href = tool.tool
                ? `/converter/run?tool=${encodeURIComponent(tool.tool)}`
                : `/converter/run?from=${encodeURIComponent(tool.from || "")}&to=${encodeURIComponent(tool.to || "")}`;
              return (
                <Link
                  key={tool.id}
                  href={href}
                  className="group surface-solid rounded-xl p-4.5 hover:border-[#C8922A]/35 hover:shadow-[0_6px_18px_-10px_rgba(200,146,42,0.28)] transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="h-8 w-8 rounded-lg bg-[#F5ECE0] text-[#C8922A] flex items-center justify-center">
                        <Icon className="h-4 w-4" />
                      </div>
                      <EngineBadge engine={tool.engine} label={tool.engineLabel} ffmpegAvailable={ffmpegAvailable} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#2B2118]">{tool.name}</h3>
                      <p className="text-xs text-[#6A5A49] mt-0.5 leading-relaxed line-clamp-2">{tool.desc}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C8922A]">
                    Open <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
