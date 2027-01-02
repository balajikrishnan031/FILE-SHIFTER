"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

export const SHIFTER_FAQS: FaqItem[] = [
  {
    q: "Do I need an account to convert files?",
    a: "No. Guests can immediately upload, convert, compress, and download files right from the homepage or any tool page. Signing in unlocks persistent conversion history, pinned favourite tools, and account preferences.",
  },
  {
    q: "How long are my converted files stored on the server?",
    a: "Temporary files automatically expire after 24 hours (configurable via FILE_TTL_HOURS) and are opportunistically swept on disk. Administrators can also inspect and purge expired or all temp files from the Admin Center.",
  },
  {
    q: "Why do some audio and video tools show “FFmpeg Required”?",
    a: "Shifto AI keeps 31 native Node.js tools ready out of the box (using Sharp, pdf-lib, pdf-parse, adm-zip, qrcode, and jsqr). The 15 audio/video transcoding tools delegate safely to FFmpeg when the binary is installed on the host machine.",
  },
  {
    q: "Is my file content inspected or validated before conversion?",
    a: "Yes. Every upload is checked for file size limits, safe basename resolution (preventing path traversal), and magic-byte signatures to reject disguised executables (PE/ELF) or mismatched headers.",
  },
  {
    q: "Can I convert multiple files at once?",
    a: "Yes. Open the Batch Converter studio (/batch) to convert up to 15 files simultaneously and download every processed output bundled into a single clean ZIP archive.",
  },
  {
    q: "Where are my files processed in Developer Utilities?",
    a: "Everything inside Developer Utilities (/dev-tools) — JSON formatting, Base64, CSV↔JSON, JWT decoding, and SHA-256/512 hashing — runs 100% inside your browser with zero file uploads.",
  },
  {
    q: "Can I create shareable links for converted files?",
    a: "Yes. After converting a file (or from your Conversion History), you can generate an expiring share link with download limits and a scannable QR code. Private user conversions cannot be shared by unauthenticated guests.",
  },
  {
    q: "Which database does Shifto AI use?",
    a: "When MONGODB_URI is configured, Shifto AI connects to MongoDB via Mongoose. Out of the box without external setup, it persists users, conversion history, share links, and audit logs atomically to a local JSON store.",
  },
];

interface FaqAccordionProps {
  items?: FaqItem[];
  maxItems?: number;
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({
  items = SHIFTER_FAQS,
  maxItems,
}) => {
  const list = maxItems ? items.slice(0, maxItems) : items;
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#E8DBC6] surface-solid rounded-2xl overflow-hidden">
      {list.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full px-6 py-4.5 flex items-center justify-between gap-4 text-left hover:bg-[#FBF7F0]/70 transition-colors cursor-pointer"
            >
              <span className="text-[15px] font-semibold text-[#2B2118]">{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#C8922A] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-5 text-sm text-[#6A5A49] leading-relaxed">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
