"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { TOOL_CATALOG } from "@/shared/tools";
import {
  Search,
  Layers,
  FileStack,
  ScanSearch,
  Code2,
  ArrowRight,
  LayoutDashboard,
  History,
  Cpu,
  ShieldAlert,
} from "lucide-react";

interface QuickItem {
  id: string;
  label: string;
  desc: string;
  href: string;
  group: "Advanced Studios" | "Navigation" | "Tools";
}

const STUDIO_ITEMS: QuickItem[] = [
  { id: "st-batch", label: "Batch Converter", desc: "Convert up to 15 files at once & download as ZIP", href: "/batch", group: "Advanced Studios" },
  { id: "st-pdf", label: "PDF Power Studio", desc: "Merge, split, rotate, number & images-to-PDF", href: "/pdf-studio", group: "Advanced Studios" },
  { id: "st-insp", label: "File Inspector & Privacy Stripper", desc: "SHA-256, magic bytes, EXIF/PDF metadata & palette", href: "/inspector", group: "Advanced Studios" },
  { id: "st-dev", label: "Developer Utilities", desc: "JSON, Base64, CSV↔JSON, JWT decoder & SHA-256", href: "/dev-tools", group: "Advanced Studios" },
];

const NAV_ITEMS: QuickItem[] = [
  { id: "nav-dash", label: "Dashboard", desc: "Personal overview & recent conversions", href: "/dashboard", group: "Navigation" },
  { id: "nav-hist", label: "Conversion History", desc: "Search & download saved shifts", href: "/history", group: "Navigation" },
  { id: "nav-sys", label: "System Health & API Docs", desc: "Runtime telemetry & REST reference", href: "/system", group: "Navigation" },
  { id: "nav-adm", label: "Admin Center", desc: "Analytics, audit trail & disk cleanup", href: "/admin", group: "Navigation" },
];

const GROUP_ICONS = {
  "Advanced Studios": Layers,
  Navigation: LayoutDashboard,
  Tools: ArrowRight,
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  const allItems = useMemo<QuickItem[]>(() => {
    const toolItems: QuickItem[] = TOOL_CATALOG.map((t) => ({
      id: `tool-${t.id}`,
      label: t.name,
      desc: t.desc,
      href: t.tool
        ? `/converter/run?tool=${encodeURIComponent(t.tool)}`
        : `/converter/run?from=${encodeURIComponent(t.from || "")}&to=${encodeURIComponent(t.to || "")}`,
      group: "Tools",
    }));
    return [...STUDIO_ITEMS, ...NAV_ITEMS, ...toolItems];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? allItems.filter(
          (i) =>
            i.label.toLowerCase().includes(q) ||
            i.desc.toLowerCase().includes(q) ||
            i.group.toLowerCase().includes(q)
        )
      : [...STUDIO_ITEMS, ...NAV_ITEMS, ...allItems.filter((i) => i.group === "Tools").slice(0, 6)];
    return list.slice(0, 14);
  }, [allItems, query]);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const handleClose = () => {
    setQuery("");
    setActiveIdx(0);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
      else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter" && filtered[activeIdx]) {
        e.preventDefault();
        router.push(filtered[activeIdx].href);
        handleClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, activeIdx, router, onClose]);

  const iconFor = (item: QuickItem) => {
    if (item.id === "st-pdf") return FileStack;
    if (item.id === "st-insp") return ScanSearch;
    if (item.id === "st-dev") return Code2;
    if (item.id === "nav-hist") return History;
    if (item.id === "nav-sys") return Cpu;
    if (item.id === "nav-adm") return ShieldAlert;
    return GROUP_ICONS[item.group];
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120] flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#142D4E]/28 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-xl rounded-2xl bg-[#FFFFFF] border border-[#DCE9F5] shadow-[0_28px_70px_-20px_rgba(20,45,78,0.3)] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 rule-b">
              <Search className="h-4.5 w-4.5 text-[#2878F0] shrink-0" />
              <input
                ref={inputRef}
                id="cmd-palette-search"
                name="cmd-palette-search"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActiveIdx(0); }}
                placeholder="Search studios, tools, PDF, batch, inspector..."
                className="flex-1 bg-transparent text-sm text-[#142D4E] placeholder-[#94A6B8] focus:outline-none"
              />
              <kbd className="font-mono-tech text-[10px] rounded-md bg-[#EAF4FF] border border-[#DCE9F5] px-1.5 py-0.5 text-[#647B95]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#94A6B8]">
                  No matching tools or pages.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = iconFor(item);
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        router.push(item.href);
                        handleClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        active ? "bg-[#EAF4FF]" : "hover:bg-[#F4F9FF]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${active ? "bg-[#2878F0] text-white" : "bg-[#EAF4FF] text-[#1559C7]"}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#142D4E] truncate">{item.label}</p>
                          <p className="text-[11px] text-[#647B95] truncate">{item.desc}</p>
                        </div>
                      </div>
                      <span className="font-mono-tech text-[10px] text-[#94A6B8] shrink-0">
                        {item.group === "Advanced Studios" ? "STUDIO" : item.group.toUpperCase()}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
