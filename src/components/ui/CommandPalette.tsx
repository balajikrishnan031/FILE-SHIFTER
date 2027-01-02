"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  { id: "nav-fmt", label: "Format Matrix", desc: "Complete compatibility table for all 47 tools", href: "/formats", group: "Navigation" },
  { id: "nav-sec", label: "Security & Trust Center", desc: "Verified backend defenses & retention policy", href: "/security", group: "Navigation" },
  { id: "nav-chg", label: "Changelog", desc: "Product updates & engineering milestones", href: "/changelog", group: "Navigation" },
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

  const handleClose = useCallback(() => {
    setQuery("");
    setActiveIdx(0);
    onClose();
  }, [onClose]);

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
  }, [open, filtered, activeIdx, router, handleClose]);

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
            className="absolute inset-0 bg-[#2B2118]/28 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-xl rounded-2xl bg-[#FFFFFF] border border-[#E8DBC6] shadow-[0_28px_70px_-20px_rgba(43,33,24,0.3)] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 rule-b">
              <Search className="h-4.5 w-4.5 text-[#C8922A] shrink-0" />
              <input
                ref={inputRef}
                id="cmd-palette-search"
                name="cmd-palette-search"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActiveIdx(0); }}
                placeholder="Search studios, tools, PDF, batch, inspector..."
                className="flex-1 bg-transparent text-sm text-[#2B2118] placeholder-[#94826D] focus:outline-none"
              />
              <kbd className="font-mono-tech text-[10px] rounded-md bg-[#F5ECE0] border border-[#E8DBC6] px-1.5 py-0.5 text-[#6A5A49]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#94826D]">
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
                        active ? "bg-[#F5ECE0]" : "hover:bg-[#FBF7F0]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${active ? "bg-[#C8922A] text-white" : "bg-[#F5ECE0] text-[#A47118]"}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#2B2118] truncate">{item.label}</p>
                          <p className="text-[11px] text-[#6A5A49] truncate">{item.desc}</p>
                        </div>
                      </div>
                      <span className="font-mono-tech text-[10px] text-[#94826D] shrink-0">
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
