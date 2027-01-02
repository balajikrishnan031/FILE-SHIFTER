import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal } from "@/components/motion/Reveal";
import { History, Sparkles, ShieldCheck, Layers, ArrowRight } from "lucide-react";

const RELEASES = [
  {
    version: "v2.4",
    date: "Dec 2026",
    title: "Enhanced Motion System & Extra Discovery Pages",
    tag: "Latest",
    icon: Sparkles,
    items: [
      "Added Golden Sandal Glass scroll progress bar, 3D hover tilt cards with cursor spotlight, animated KPI counters, floating bokeh particles, and smooth format marquee.",
      "Added interactive tabbed Format Matrix section powered directly by src/shared/tools.ts.",
      "Added dedicated /formats compatibility guide, /security trust center, and /changelog timeline pages.",
      "Added honest Shifto AI vs. typical converters comparison and keyboard shortcut tips strip to the homepage.",
    ],
  },
  {
    version: "v2.3",
    date: "Dec 2026",
    title: "Golden Sandal Glass Theme & Missing Public/Auth Pages",
    tag: "UI & Pages",
    icon: Layers,
    items: [
      "Applied the cohesive warm light sandal, soft yellow, and frosted golden glass design system across all pages and animations.",
      "Added /about, /how-it-works, /faq, /contact (backed by rate-limited audit-logged POST /api/contact), /privacy, /terms, /register, /forgot-password, and /reset-password.",
      "Added client-side Recent Tools tracking and homepage FAQ accordion preview.",
    ],
  },
  {
    version: "v2.2",
    date: "Dec 2026",
    title: "Security Hardening, Favourites & Change Password",
    tag: "Security",
    icon: ShieldCheck,
    items: [
      "Added magic-byte validation rejecting disguised PE/ELF executables and mismatched file signatures.",
      "Enforced CSRF same-origin checks, rate limiting, share ownership verification, and HTTP security headers.",
      "Added POST /api/auth/change-password, pinned favourite tools, AbortController cancel + Retry UX, and automatic expired temp-file sweeps.",
      "Cleared all ESLint errors and removed hardcoded production session-secret fallbacks.",
    ],
  },
  {
    version: "v2.0",
    date: "Dec 2026",
    title: "Full-Stack Rebuild & Pro Studios",
    tag: "Architecture",
    icon: History,
    items: [
      "Rebuilt into a clean 3-layer architecture (src/shared, src/server, src/app) with dual-driver MongoDB / atomic Local JSON persistence.",
      "Shipped PDF Power Studio, Batch Converter (15 files → ZIP), File Inspector & EXIF Stripper, zero-upload Dev Utilities, and expiring QR Share Links.",
      "Added global Ctrl+K / ⌘K Command Palette, Before/After image compare slider, and System Health inspector.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8 flex flex-col gap-10">
        <div className="text-center max-w-2xl mx-auto">
          <span className="surface-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A47118] mb-5">
            <History className="h-3.5 w-3.5 text-[#C8922A]" /> Product Updates
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#2B2118]">
            Shifto AI <span className="font-editorial text-[#C8922A] font-normal">Changelog.</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#6A5A49] leading-relaxed">
            Real engineering milestones completed inside this repository — no fictional release notes.
          </p>
        </div>

        <div className="relative pl-6 sm:pl-8 border-l-2 border-[#E8DBC6] flex flex-col gap-8">
          {RELEASES.map((rel, idx) => {
            const Icon = rel.icon;
            return (
              <Reveal key={rel.version} delay={idx * 0.05} className="relative">
                <span className="absolute -left-[33px] sm:-left-[41px] top-5 h-4 w-4 rounded-full bg-[#C8922A] ring-4 ring-[#FBF7F0]" />
                <article className="surface-solid rounded-2xl p-6 sm:p-7 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-[#F5ECE0] text-[#C8922A] flex items-center justify-center">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-[#2B2118]">{rel.title}</h2>
                        <p className="font-mono-tech text-[11px] text-[#94826D]">
                          {rel.version} &middot; {rel.date}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#F6DC8A]/45 border border-[#E6B84C]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#A47118]">
                      {rel.tag}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-2 text-sm text-[#6A5A49] leading-relaxed list-disc pl-5">
                    {rel.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="surface-glass rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#2B2118]">Explore what&apos;s live right now</h2>
            <p className="text-xs text-[#6A5A49] mt-0.5">
              Browse all 47 tools or inspect live server capabilities.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/formats"
              className="inline-flex items-center gap-1 rounded-xl bg-[#C8922A] hover:bg-[#A47118] text-white px-4 py-2 text-xs font-semibold transition-colors"
            >
              Format Matrix <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/system" className="text-xs font-semibold text-[#A47118] hover:underline">
              System Health
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
