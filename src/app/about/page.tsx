import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TOOL_CATALOG } from "@/shared/tools";
import {
  ArrowRight,
  Layers,
  ShieldCheck,
  Cpu,
  Database,
  Sparkles,
  FileCode2,
} from "lucide-react";

export default function AboutPage() {
  const nativeCount = TOOL_CATALOG.filter((t) => t.engine === "native").length;
  const ffmpegCount = TOOL_CATALOG.filter((t) => t.engine === "ffmpeg").length;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:px-8 flex flex-col gap-12">
        <div className="text-center max-w-2xl mx-auto">
          <span className="surface-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A47118] mb-5">
            <Sparkles className="h-3.5 w-3.5 text-[#C8922A]" /> About Shifto AI
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#2B2118]">
            Built for calm,{" "}
            <span className="font-editorial text-[#C8922A] font-normal">reliable</span> file work.
          </h1>
          <p className="mt-4 text-base text-[#6A5A49] leading-relaxed">
            Shifto AI is a universal file transformation platform engineered with TypeScript, Next.js App Router, and real server-side processing engines — free from ad clutter, dark patterns, or fake progress bars.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { value: String(TOOL_CATALOG.length), label: "Total catalog tools", note: "Single source in tools.ts" },
            { value: String(nativeCount), label: "Native Node.js tools", note: "Zero external binary needed" },
            { value: String(ffmpegCount), label: "Media tools (FFmpeg)", note: "Accurately badged at runtime" },
          ].map((stat) => (
            <div key={stat.label} className="surface-glass rounded-2xl p-6 text-center">
              <p className="text-3xl font-bold text-[#2B2118] tabular-nums">{stat.value}</p>
              <p className="text-sm font-semibold text-[#C8922A] mt-1">{stat.label}</p>
              <p className="text-xs text-[#94826D] font-mono-tech mt-1">{stat.note}</p>
            </div>
          ))}
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              icon: Layers,
              title: "Single-Source Tool Registry",
              desc: "Every navigation dropdown, converter page, command palette entry, and API check reads directly from src/shared/tools.ts so UI labels never drift from actual engine support.",
            },
            {
              icon: ShieldCheck,
              title: "Honest Security Model",
              desc: "Uploads are checked for size, safe filenames, and magic-byte signatures. Private sessions use scrypt password hashing and signed HttpOnly cookies with CSRF origin checks.",
            },
            {
              icon: Database,
              title: "Dual-Driver Persistence",
              desc: "Runs immediately out of the box with an atomic local JSON store, or switches seamlessly to MongoDB via Mongoose when MONGODB_URI is provided.",
            },
            {
              icon: Cpu,
              title: "Lightweight By Design",
              desc: "CSS-first glass atmosphere, lazy-loaded WebGL 3D with offscreen pausing, reduced-motion support, and clean server components keep performance fast on modest hardware.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="surface-solid rounded-2xl p-6 flex flex-col gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#F5ECE0] text-[#C8922A] flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-[#2B2118]">{item.title}</h2>
                <p className="text-sm text-[#6A5A49] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </section>

        <section className="surface-solid rounded-2xl p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-start gap-3">
            <FileCode2 className="h-5 w-5 text-[#C8922A] mt-1 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-[#2B2118]">Inspect live runtime health &amp; API docs</h2>
              <p className="text-sm text-[#6A5A49] mt-1">
                Verify database mode, FFmpeg availability, upload caps, and every REST endpoint on the System page.
              </p>
            </div>
          </div>
          <Link
            href="/system"
            className="text-sm font-semibold text-[#C8922A] hover:text-[#A47118] inline-flex items-center gap-1 shrink-0"
          >
            Open System Health <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <div className="text-center">
          <MagneticButton href="/converter/run" className="!px-7 !py-3">
            Start Shifting <ArrowRight className="h-4 w-4" />
          </MagneticButton>
        </div>
      </main>
      <Footer />
    </div>
  );
}
