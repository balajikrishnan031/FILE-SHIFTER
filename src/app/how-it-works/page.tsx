import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MagneticButton } from "@/components/ui/MagneticButton";
import {
  Upload,
  ShieldCheck,
  Wand2,
  Download,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:px-8 flex flex-col gap-12">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#C8922A] mb-3">
            Pipeline Overview
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#2B2118]">
            How Shifto AI transforms files{" "}
            <span className="font-editorial text-[#C8922A] font-normal">safely.</span>
          </h1>
          <p className="mt-4 text-base text-[#6A5A49] leading-relaxed">
            Every upload moves through a transparent, validated server pipeline with zero guesswork and honest availability badges.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              step: "01",
              icon: Upload,
              title: "Upload or Drop Files",
              desc: "Select a single file in the Converter Workspace or up to 15 files in Batch Converter. Files up to 50 MB are accepted over same-origin requests.",
            },
            {
              step: "02",
              icon: ShieldCheck,
              title: "Validate Format & Magic Bytes",
              desc: "The backend verifies file size, sanitizes names against path traversal, and inspects binary headers to block disguised executables before processing.",
            },
            {
              step: "03",
              icon: Wand2,
              title: "Run Real Conversion Engine",
              desc: "Sharp handles images, pdf-lib/pdf-parse process PDFs, adm-zip manages archives and OpenXML DOCX, qrcode/jsqr handle QR, and optional FFmpeg covers media.",
            },
            {
              step: "04",
              icon: Download,
              title: "Download, Share & Auto-Expire",
              desc: "Download immediately or generate an expiring share link with QR code. Outputs are stored temporarily and swept automatically after retention expires.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="surface-glass rounded-2xl p-6 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-white text-[#C8922A] border border-[#E8DBC6] flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono-tech text-xs font-semibold text-[#A47118]">STEP {item.step}</span>
                </div>
                <h2 className="text-lg font-bold text-[#2B2118]">{item.title}</h2>
                <p className="text-sm text-[#6A5A49] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <section className="surface-solid rounded-2xl p-7 flex flex-col gap-5">
          <h2 className="text-xl font-bold text-[#2B2118]">Engine Support Tiers</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="rounded-xl bg-[#1E8A63]/8 border border-[#1E8A63]/20 p-4">
              <div className="flex items-center gap-2 font-semibold text-[#166E4E] mb-1.5">
                <CheckCircle2 className="h-4 w-4" /> Native Ready (31)
              </div>
              <p className="text-xs text-[#6A5A49] leading-relaxed">
                Runs instantly in Node.js with zero external installs — images, PDFs, DOCX, archives, QR, and utilities.
              </p>
            </div>
            <div className="rounded-xl bg-[#D48A1E]/10 border border-[#D48A1E]/25 p-4">
              <div className="flex items-center gap-2 font-semibold text-[#A36A14] mb-1.5">
                <AlertTriangle className="h-4 w-4" /> FFmpeg Required (15)
              </div>
              <p className="text-xs text-[#6A5A49] leading-relaxed">
                Audio and video transcoding tools activate automatically once the FFmpeg binary is installed on the host.
              </p>
            </div>
            <div className="rounded-xl bg-[#F5ECE0] border border-[#E8DBC6] p-4">
              <div className="flex items-center gap-2 font-semibold text-[#2B2118] mb-1.5">
                <Clock className="h-4 w-4 text-[#C8922A]" /> Planned / Partial (1)
              </div>
              <p className="text-xs text-[#6A5A49] leading-relaxed">
                PDF to EPUB is marked planned until a dedicated Calibre/LibreOffice worker is attached.
              </p>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <MagneticButton href="/converters">
            Browse All 47 Tools <ArrowRight className="h-4 w-4" />
          </MagneticButton>
          <Link href="/faq" className="text-sm font-semibold text-[#C8922A] hover:underline px-4 py-2">
            Read Frequently Asked Questions
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
