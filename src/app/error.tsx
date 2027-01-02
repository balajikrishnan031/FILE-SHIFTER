"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/branding/Logo";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Shifto AI Error Boundary]", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <div className="surface-glass rounded-3xl p-8 sm:p-12 max-w-md w-full flex flex-col items-center gap-5">
        <Logo size="md" animateOnce={false} />
        <div className="h-14 w-14 rounded-2xl bg-[#C84646]/10 border border-[#C84646]/20 text-[#C84646] flex items-center justify-center">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <div>
          <p className="font-mono-tech text-xs font-medium text-[#C84646] uppercase tracking-widest">
            Error 500
          </p>
          <h1 className="mt-1.5 text-2xl font-bold text-[#2B2118]">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-[#6A5A49] leading-relaxed">
            An unexpected rendering error occurred. You can retry safely without losing saved database records.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#C8922A] hover:bg-[#A47118] px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" /> Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-white border border-[#E8DBC6] hover:border-[#C8922A]/40 px-4 py-2.5 text-sm font-semibold text-[#2B2118] transition-colors"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
