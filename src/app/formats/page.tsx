"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EngineBadge } from "@/components/ui/StatusBadge";
import { Reveal } from "@/components/motion/Reveal";
import { TOOL_CATALOG } from "@/shared/tools";
import { ArrowRight, Search, Layers, CheckCircle2, AlertTriangle, Clock } from "lucide-react";

const CATEGORIES = ["all", "document", "image", "audio", "video", "archive", "ebook", "utility", "compressor"] as const;
const ENGINES = ["all", "native", "ffmpeg", "partial"] as const;

const ENGINE_LABELS: Record<(typeof ENGINES)[number], string> = {
  all: "All Engines",
  native: "Native Ready",
  ffmpeg: "FFmpeg Required",
  partial: "Planned / Partial",
};

function FormatsContent() {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("all");
  const [eng, setEng] = useState<(typeof ENGINES)[number]>("all");

  const stats = useMemo(() => {
    const native = TOOL_CATALOG.filter((t) => t.engine === "native").length;
    const ffmpeg = TOOL_CATALOG.filter((t) => t.engine === "ffmpeg").length;
    const partial = TOOL_CATALOG.filter((t) => t.engine === "partial").length;
    return { total: TOOL_CATALOG.length, native, ffmpeg, planned: partial };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOL_CATALOG.filter((t) => {
      const okCat = cat === "all" || t.category === cat;
      const okEng = eng === "all" || t.engine === eng;
      const okQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        (t.from || "").toLowerCase().includes(q) ||
        (t.to || "").toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return okCat && okEng && okQ;
    });
  }, [query, cat, eng]);

  return (
    <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 flex flex-col gap-9">
      <div className="text-center max-w-2xl mx-auto">
        <span className="surface-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A47118] mb-5">
          <Layers className="h-3.5 w-3.5 text-[#C8922A]" /> Format Compatibility Guide
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#2B2118]">
          Every Supported <span className="font-editorial text-[#C8922A] font-normal">Conversion.</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#6A5A49] leading-relaxed">
          Complete live matrix sourced directly from <span className="font-mono-tech text-[#A47118]">src/shared/tools.ts</span> with honest engine availability.
        </p>
      </div>

      {/* Tier summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="surface-solid rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-[#2B2118] tabular-nums">{stats.total}</p>
          <p className="text-xs font-semibold text-[#C8922A] mt-0.5">Total Entries</p>
        </div>
        <div className="surface-solid rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-[#166E4E] tabular-nums inline-flex items-center gap-1.5 justify-center">
            <CheckCircle2 className="h-5 w-5 text-[#1E8A63]" /> {stats.native}
          </p>
          <p className="text-xs font-semibold text-[#6A5A49] mt-0.5">Native Ready</p>
        </div>
        <div className="surface-solid rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-[#A36A14] tabular-nums inline-flex items-center gap-1.5 justify-center">
            <AlertTriangle className="h-5 w-5 text-[#D48A1E]" /> {stats.ffmpeg}
          </p>
          <p className="text-xs font-semibold text-[#6A5A49] mt-0.5">FFmpeg Required</p>
        </div>
        <div className="surface-solid rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-[#6A5A49] tabular-nums inline-flex items-center gap-1.5 justify-center">
            <Clock className="h-5 w-5 text-[#94826D]" /> {stats.planned}
          </p>
          <p className="text-xs font-semibold text-[#6A5A49] mt-0.5">Planned / Partial</p>
        </div>
      </div>

      {/* Filters */}
      <div className="surface-glass rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#94826D]" />
            <input
              id="formats-search"
              name="formats-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by extension (pdf, png, docx, zip, mp4) or tool name..."
              className="ui-input w-full rounded-xl pl-10 pr-4 py-2 text-sm"
            />
          </div>
          <select
            aria-label="Filter by engine status"
            value={eng}
            onChange={(e) => setEng(e.target.value as (typeof ENGINES)[number])}
            className="ui-input rounded-xl px-3.5 py-2 text-sm"
          >
            {ENGINES.map((engine) => (
              <option key={engine} value={engine}>
                {ENGINE_LABELS[engine]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                cat === c
                  ? "bg-[#C8922A] text-white"
                  : "bg-white border border-[#E8DBC6] text-[#6A5A49] hover:text-[#2B2118]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Matrix Table */}
      <Reveal className="surface-solid rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="rule-b bg-[#FDF9F2] text-[11px] font-semibold uppercase tracking-wider text-[#94826D]">
                <th className="py-3 pl-5 pr-4">Tool</th>
                <th className="py-3 px-4">Pair</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Availability</th>
                <th className="py-3 pl-4 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DBC6] text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-[#6A5A49]">
                    No formats match your filter. Try clearing the search box.
                  </td>
                </tr>
              ) : (
                filtered.map((tool) => {
                  const href = tool.tool
                    ? `/converter/run?tool=${encodeURIComponent(tool.tool)}`
                    : `/converter/run?from=${encodeURIComponent(tool.from || "")}&to=${encodeURIComponent(tool.to || "")}`;
                  return (
                    <tr key={tool.id} className="hover:bg-[#FBF7F0]/75 transition-colors">
                      <td className="py-3.5 pl-5 pr-4">
                        <p className="font-semibold text-[#2B2118]">{tool.name}</p>
                        <p className="text-xs text-[#6A5A49] mt-0.5 max-w-sm truncate">{tool.desc}</p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono-tech text-xs uppercase text-[#A47118]">
                        {tool.from && tool.to ? `${tool.from} → ${tool.to}` : "Utility"}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap capitalize text-xs text-[#6A5A49]">
                        {tool.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <EngineBadge engine={tool.engine} label={tool.engineLabel} />
                      </td>
                      <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
                        <Link
                          href={href}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E8DBC6] bg-white hover:border-[#C8922A] hover:text-[#C8922A] px-3 py-1.5 text-xs font-semibold text-[#2B2118] transition-colors"
                        >
                          Open <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Reveal>
    </main>
  );
}

export default function FormatsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense fallback={<div className="py-24 text-center text-sm text-[#94826D]">Loading format matrix...</div>}>
        <FormatsContent />
      </Suspense>
      <Footer />
    </div>
  );
}
