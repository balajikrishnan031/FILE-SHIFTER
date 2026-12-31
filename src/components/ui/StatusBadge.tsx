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
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16A675]/10 border border-[#16A675]/20 px-2.5 py-0.5 text-[11px] font-medium text-[#107E58] whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#16A675]" />
        {label || "Native Ready"}
      </span>
    );
  }

  if (engine === "ffmpeg") {
    return ffmpegAvailable ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2878F0]/10 border border-[#2878F0]/22 px-2.5 py-0.5 text-[11px] font-medium text-[#1559C7] whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#2878F0]" />
        {label || "FFmpeg Ready"}
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5A13A]/12 border border-[#E5A13A]/28 px-2.5 py-0.5 text-[11px] font-medium text-[#9A6816] whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E5A13A]" />
        FFmpeg Required
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4FF] border border-[#DCE9F5] px-2.5 py-0.5 text-[11px] font-medium text-[#647B95] whitespace-nowrap">
      {label || "Planned"}
    </span>
  );
};
