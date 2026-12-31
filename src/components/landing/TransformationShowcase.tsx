"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FileText, FileCode2, RefreshCw } from "lucide-react";

/**
 * Lightweight illustrative scroll-driven PDF -> DOCX transformation section.
 * Uses pure GPU CSS transforms (zero extra WebGL context) for Acer i3 / 8GB performance.
 */
export const TransformationShowcase: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const leftX = useTransform(scrollYProgress, [0.15, 0.55], [-26, 8]);
  const rightX = useTransform(scrollYProgress, [0.25, 0.65], [26, -8]);
  const ringRotate = useTransform(scrollYProgress, [0.1, 0.9], [0, 180]);
  const lineScale = useTransform(scrollYProgress, [0.2, 0.6], [0.1, 1]);

  return (
    <section ref={ref} className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#C8922A] mb-2">
          Illustrative Preview
        </p>
        <h2 className="text-3xl sm:text-[44px] font-bold tracking-[-0.025em] text-[#2B2118] leading-[1.12]">
          From One Format to Another.{" "}
          <span className="font-editorial text-[#C8922A] font-normal">Effortlessly.</span>
        </h2>
      </div>

      <div className="surface-glass rounded-3xl p-8 sm:p-12 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(230,184,76,0.22) 0%, transparent 62%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-8">
          {/* Source PDF */}
          <motion.div
            style={{ x: leftX }}
            className="surface-solid rounded-2xl p-6 flex flex-col gap-3 max-w-[260px] mx-auto w-full"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech rounded-md bg-[#C8922A]/10 px-2 py-0.5 text-[11px] font-medium text-[#C8922A]">
                PDF
              </span>
              <FileText className="h-4 w-4 text-[#94826D]" />
            </div>
            <p className="text-sm font-bold text-[#2B2118]">Source Document</p>
            <div className="flex flex-col gap-2">
              <div className="h-2.5 w-4/5 rounded-full bg-[#2B2118]/12" />
              <div className="h-2.5 w-full rounded-full bg-[#2B2118]/7" />
              <div className="h-2.5 w-3/5 rounded-full bg-[#2B2118]/7" />
            </div>
            <span className="font-mono-tech text-[11px] text-[#94826D] pt-1">pdf-parse extractor</span>
          </motion.div>

          {/* Center Ring + Connecting Beam */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative h-24 w-24 flex items-center justify-center">
              <motion.div
                style={{ rotate: ringRotate }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-[#E6B84C]"
              />
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-[#C8922A] to-[#E6B84C] text-white flex items-center justify-center shadow-[0_14px_32px_-10px_rgba(200,146,42,0.55)]">
                <RefreshCw className="h-6 w-6" />
              </div>
            </div>
            <div className="hidden md:block w-28 h-1 rounded-full bg-[#E8DBC6] overflow-hidden">
              <motion.div
                style={{ scaleX: lineScale, transformOrigin: "left" }}
                className="h-full bg-gradient-to-r from-[#C8922A] to-[#E6B84C]"
              />
            </div>
          </div>

          {/* Target DOCX */}
          <motion.div
            style={{ x: rightX }}
            className="surface-solid rounded-2xl p-6 flex flex-col gap-3 max-w-[260px] mx-auto w-full border-[#E6B84C]/60"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech rounded-md bg-[#F3E8D4]/65 px-2 py-0.5 text-[11px] font-medium text-[#A47118]">
                DOCX
              </span>
              <FileCode2 className="h-4 w-4 text-[#C8922A]" />
            </div>
            <p className="text-sm font-bold text-[#2B2118]">Editable OpenXML</p>
            <div className="flex flex-col gap-2">
              <div className="h-2.5 w-3/4 rounded-full bg-[#C8922A]/22" />
              <div className="h-2.5 w-full rounded-full bg-[#C8922A]/12" />
              <div className="h-2.5 w-5/6 rounded-full bg-[#C8922A]/12" />
            </div>
            <span className="font-mono-tech text-[11px] text-[#1E8A63] pt-1">Valid Word package</span>
          </motion.div>
        </div>

        <p className="relative z-10 text-center text-[11px] text-[#94826D] mt-8">
          Illustrative animation showing the transformation pipeline. Upload a file above to run real server-side conversion.
        </p>
      </div>
    </section>
  );
};
