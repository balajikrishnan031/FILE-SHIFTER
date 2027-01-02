"use client";

import React from "react";
import Link from "next/link";

const FORMATS = [
  { ext: "PDF", label: "Portable Document" },
  { ext: "DOCX", label: "Word OpenXML" },
  { ext: "PNG", label: "Lossless Raster" },
  { ext: "JPG", label: "Compressed Photo" },
  { ext: "WEBP", label: "Modern Web Image" },
  { ext: "SVG", label: "Vector Graphic" },
  { ext: "GIF", label: "Animated Loop" },
  { ext: "ZIP", label: "Archive Package" },
  { ext: "TXT", label: "Plain Text" },
  { ext: "HTML", label: "Web Markup" },
  { ext: "CSV", label: "Spreadsheet Data" },
  { ext: "JSON", label: "Structured Data" },
  { ext: "QR", label: "2D Barcode" },
  { ext: "MP3", label: "Audio · FFmpeg" },
  { ext: "MP4", label: "Video · FFmpeg" },
];

/**
 * Seamless infinite horizontal marquee showcasing supported formats.
 * Pauses gently on hover and stops automatically under reduced motion.
 */
export const FormatMarquee: React.FC = () => {
  const track = [...FORMATS, ...FORMATS];

  return (
    <section
      aria-label="Supported file formats"
      className="relative py-7 overflow-hidden rule-t rule-b bg-[#FDF9F2]/75"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-20 sm:w-32 z-10"
        style={{
          background: "linear-gradient(90deg, #FBF7F0 0%, rgba(251,247,240,0) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-20 sm:w-32 z-10"
        style={{
          background: "linear-gradient(270deg, #FBF7F0 0%, rgba(251,247,240,0) 100%)",
        }}
      />

      <div className="marquee-track flex w-max gap-3.5 items-center hover:[animation-play-state:paused]">
        {track.map((fmt, i) => (
          <Link
            key={`${fmt.ext}-${i}`}
            href={`/formats?q=${encodeURIComponent(fmt.ext.toLowerCase())}`}
            className="surface-glass glass-sheen inline-flex items-center gap-2.5 rounded-full px-4 py-2 shrink-0 hover:border-[#C8922A]/55 transition-colors"
          >
            <span className="font-mono-tech text-[11px] font-semibold text-[#A47118] bg-[#F6DC8A]/45 px-2 py-0.5 rounded-full">
              {fmt.ext}
            </span>
            <span className="text-xs font-medium text-[#6A5A49] whitespace-nowrap">
              {fmt.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};
