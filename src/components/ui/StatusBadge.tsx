"use client";

import React from "react";
import type { EngineSupport } from "@/shared/types";

interface EngineBadgeProps {
  engine: EngineSupport;
  label?: string;
  ffmpegAvailable?: boolean;
}

export const EngineBadge: React.FC<EngineBadgeProps> = ({
  engine,
  label,
  ffmpegAvailable = false,
}) => {
  if (engine === "native") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E8A63]/10 border border-[#1E8A63]/20 px-2.5 py-0.5 text-[11px] font-medium text-[#166E4E] whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#1E8A63]" />
        {label || "Native Ready"}
      </span>
    );
  }

  if (engine === "ffmpeg") {
    return ffmpegAvailable ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8922A]/10 border border-[#C8922A]/22 px-2.5 py-0.5 text-[11px] font-medium text-[#A47118] whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C8922A]" />
        {label || "FFmpeg Ready"}
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D48A1E]/12 border border-[#D48A1E]/28 px-2.5 py-0.5 text-[11px] font-medium text-[#A36A14] whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D48A1E]" />
        FFmpeg Required
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5ECE0] border border-[#E8DBC6] px-2.5 py-0.5 text-[11px] font-medium text-[#6A5A49] whitespace-nowrap">
      {label || "Planned"}
    </span>
  );
};
