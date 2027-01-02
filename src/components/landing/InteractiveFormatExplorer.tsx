"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { TOOL_CATALOG } from "@/shared/tools";
import { EngineBadge } from "@/components/ui/StatusBadge";
import { ArrowRight, FileText, Image as ImageIcon, Archive, QrCode } from "lucide-react";

const TABS = [
  { id: "document", label: "Documents", icon: FileText },
  { id: "image", label: "Images", icon: ImageIcon },
  { id: "utility", label: "QR & Utilities", icon: QrCode },
  { id: "archive", label: "Archives", icon: Archive },
] as const;

type TabId = (typeof TABS)[number]["id"];

/**
 * Interactive tabbed tool launcher sourced directly from TOOL_CATALOG (src/shared/tools.ts).
 * Uses Framer Motion shared layoutId pill + smooth AnimatePresence grid transitions.
 */
export const InteractiveFormatExplorer: React.FC = () => {
  const [active, setActive] = useState<TabId>("document");

  const tools = useMemo(() => {
    return TOOL_CATALOG.filter((t) =>
      active === "utility"
        ? t.category === "utility" || t.category === "compressor"
        : t.category === active
    ).slice(0, 6);
  }, [active]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-medium text-[#8C600E] mb-1.5">
            Instant format matrix
          </p>
          <h2 className="text-3xl sm:text-[40px] font-bold tracking-[-0.025em] text-[#2B2118]">
            Choose a format and launch
          </h2>
        </div>

        {/* Shared-element sliding pill tabs */}
        <div
          role="tablist"
          aria-label="Format categories"
          className="inline-flex flex-wrap gap-1 rounded-2xl bg-[#F5ECE0] border border-[#E8DBC6] p-1.5"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = active === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActive(tab.id)}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected ? "text-[#2B2118]" : "text-[#6A5A49] hover:text-[#2B2118]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="formatExplorerPill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-sm border border-[#E8DBC6]"
                  />
                )}
                <Icon className={`relative z-10 h-3.5 w-3.5 ${isSelected ? "text-[#C8922A]" : "text-[#94826D]"}`} />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {tools.map((tool) => {
            const href = tool.tool
              ? `/converter/run?tool=${encodeURIComponent(tool.tool)}`
              : `/converter/run?from=${encodeURIComponent(tool.from || "")}&to=${encodeURIComponent(tool.to || "")}`;
            return (
              <Link
                key={tool.id}
                href={href}
                className="group glass-sheen surface-solid rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#C8922A]/55 hover:-translate-y-0.5 transition-[transform,border-color,box-shadow] duration-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[15px] font-bold text-[#2B2118] group-hover:text-[#A47118] transition-colors">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-[#6A5A49] mt-1 leading-relaxed">{tool.desc}</p>
                  </div>
                  <EngineBadge engine={tool.engine} label={tool.engineLabel} />
                </div>
                <div className="flex items-center justify-between pt-3 rule-t text-xs">
                  <span className="font-mono-tech uppercase text-[#94826D]">
                    {tool.from && tool.to ? `${tool.from} → ${tool.to}` : tool.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#C8922A]">
                    Launch <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })}
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6A5A49]">
        <span>Showing live tools directly from <span className="font-mono-tech text-[#A47118]">src/shared/tools.ts</span></span>
        <Link href="/formats" className="font-semibold text-[#A47118] hover:text-[#C8922A] inline-flex items-center gap-1">
          Open full Format Matrix <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
};
