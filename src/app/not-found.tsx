import React from "react";
import Link from "next/link";
import { Logo } from "@/components/branding/Logo";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <div className="surface-glass rounded-3xl p-8 sm:p-12 max-w-md w-full flex flex-col items-center gap-5">
        <Logo size="md" animateOnce={false} />
        <div className="h-14 w-14 rounded-2xl bg-[#F5ECE0] border border-[#E8DBC6] text-[#C8922A] flex items-center justify-center">
          <Compass className="h-7 w-7" />
        </div>
        <div>
          <p className="font-mono-tech text-xs font-medium text-[#C8922A] uppercase tracking-widest">
            Error 404
          </p>
          <h1 className="mt-1.5 text-2xl font-bold text-[#2B2118]">
            Page not found
          </h1>
          <p className="mt-2 text-sm text-[#6A5A49] leading-relaxed">
            The route you requested does not exist or may have been moved.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#C8922A] hover:bg-[#A47118] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Go Home
          </Link>
          <Link
            href="/converters"
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-white border border-[#E8DBC6] hover:border-[#C8922A]/40 px-4 py-2.5 text-sm font-semibold text-[#2B2118] transition-colors"
          >
            Explore Tools
          </Link>
        </div>
      </div>
    </div>
  );
}
