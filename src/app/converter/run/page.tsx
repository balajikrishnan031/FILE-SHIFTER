"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { FileUpload } from "@/components/converter/FileUpload";
import { TOOL_CATALOG } from "@/shared/tools";
import { recordRecentToolId } from "@/shared/recentTools";
import { ArrowLeft, Clock, ShieldCheck } from "lucide-react";

function ConverterRunInner() {
  const searchParams = useSearchParams();
  const fromVal = searchParams.get("from")?.toLowerCase() || undefined;
  const toVal = searchParams.get("to")?.toLowerCase() || undefined;
  const toolVal = searchParams.get("tool")?.toLowerCase() || undefined;

  useEffect(() => {
    const matched = TOOL_CATALOG.find(
      (t) =>
        (toolVal && t.tool?.toLowerCase() === toolVal) ||
        (fromVal && toVal && t.from?.toLowerCase() === fromVal && t.to?.toLowerCase() === toVal)
    );
    if (matched) recordRecentToolId(matched.id);
  }, [fromVal, toVal, toolVal]);

  let title = "Converter Workspace";
  if (toolVal) title = `${toolVal.replace(/compress$/, " Compress").toUpperCase()}`;
  else if (fromVal && toVal) title = `${fromVal.toUpperCase()} to ${toVal.toUpperCase()}`;

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div className="pb-5 rule-b">
        <Link href="/converters" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#647B95] hover:text-[#2878F0] mb-2">
          <ArrowLeft className="h-3.5 w-3.5" /> Explore All Tools
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#142D4E]">{title}</h1>
        <p className="text-sm text-[#647B95] mt-1">
          Upload a file, adjust supported settings, and download your processed output.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <FileUpload initialFrom={fromVal} initialTo={toVal} initialTool={toolVal} />
        </div>

        <aside className="lg:col-span-4 flex flex-col gap-4">
          <div className="surface-solid rounded-2xl p-5 flex flex-col gap-3">
            <h2 className="text-sm font-bold text-[#142D4E]">Processing Notes</h2>
            <div className="flex items-start gap-2.5 text-xs text-[#647B95]">
              <Clock className="h-4 w-4 text-[#2878F0] shrink-0 mt-0.5" />
              <p>Temporary converted outputs expire automatically after <strong className="text-[#142D4E]">24 hours</strong>.</p>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-[#647B95]">
              <ShieldCheck className="h-4 w-4 text-[#16A675] shrink-0 mt-0.5" />
              <p>Maximum upload size is <strong className="text-[#142D4E]">50 MB</strong> with path-safe download verification.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function ConverterRunPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="py-20 text-center text-[#94A6B8] text-sm">Loading converter...</div>}>
        <ConverterRunInner />
      </Suspense>
    </AppShell>
  );
}
