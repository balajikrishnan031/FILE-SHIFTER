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
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#2878F0] mb-2">
          Illustrative Preview
        </p>
        <h2 className="text-3xl sm:text-[44px] font-bold tracking-[-0.025em] text-[#142D4E] leading-[1.12]">
          From One Format to Another.{" "}
          <span className="font-editorial text-[#2878F0] font-normal">Effortlessly.</span>
        </h2>
      </div>

      <div className="surface-glass rounded-3xl p-8 sm:p-12 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(103,188,255,0.22) 0%, transparent 62%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-8">
          {/* Source PDF */}
          <motion.div
            style={{ x: leftX }}
            className="surface-solid rounded-2xl p-6 flex flex-col gap-3 max-w-[260px] mx-auto w-full"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech rounded-md bg-[#2878F0]/10 px-2 py-0.5 text-[11px] font-medium text-[#2878F0]">
                PDF
              </span>
              <FileText className="h-4 w-4 text-[#94A6B8]" />
            </div>
            <p className="text-sm font-bold text-[#142D4E]">Source Document</p>
            <div className="flex flex-col gap-2">
              <div className="h-2.5 w-4/5 rounded-full bg-[#142D4E]/12" />
              <div className="h-2.5 w-full rounded-full bg-[#142D4E]/7" />
              <div className="h-2.5 w-3/5 rounded-full bg-[#142D4E]/7" />
            </div>
            <span className="font-mono-tech text-[11px] text-[#94A6B8] pt-1">pdf-parse extractor</span>
          </motion.div>

          {/* Center Ring + Connecting Beam */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative h-24 w-24 flex items-center justify-center">
              <motion.div
                style={{ rotate: ringRotate }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-[#67BCFF]"
              />
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-[#2878F0] to-[#67BCFF] text-white flex items-center justify-center shadow-[0_14px_32px_-10px_rgba(40,120,240,0.55)]">
                <RefreshCw className="h-6 w-6" />
              </div>
            </div>
            <div className="hidden md:block w-28 h-1 rounded-full bg-[#DCE9F5] overflow-hidden">
              <motion.div
                style={{ scaleX: lineScale, transformOrigin: "left" }}
                className="h-full bg-gradient-to-r from-[#2878F0] to-[#67BCFF]"
              />
            </div>
          </div>

          {/* Target DOCX */}
          <motion.div
            style={{ x: rightX }}
            className="surface-solid rounded-2xl p-6 flex flex-col gap-3 max-w-[260px] mx-auto w-full border-[#67BCFF]/60"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech rounded-md bg-[#DCEEFF]/65 px-2 py-0.5 text-[11px] font-medium text-[#1559C7]">
                DOCX
              </span>
              <FileCode2 className="h-4 w-4 text-[#2878F0]" />
            </div>
            <p className="text-sm font-bold text-[#142D4E]">Editable OpenXML</p>
            <div className="flex flex-col gap-2">
              <div className="h-2.5 w-3/4 rounded-full bg-[#2878F0]/22" />
              <div className="h-2.5 w-full rounded-full bg-[#2878F0]/12" />
              <div className="h-2.5 w-5/6 rounded-full bg-[#2878F0]/12" />
            </div>
            <span className="font-mono-tech text-[11px] text-[#16A675] pt-1">Valid Word package</span>
          </motion.div>
        </div>

        <p className="relative z-10 text-center text-[11px] text-[#94A6B8] mt-8">
          Illustrative animation showing the transformation pipeline. Upload a file above to run real server-side conversion.
        </p>
      </div>
    </section>
  );
};
