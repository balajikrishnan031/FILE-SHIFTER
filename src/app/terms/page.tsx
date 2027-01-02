import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FileText } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8 flex flex-col gap-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#F5ECE0] border border-[#E8DBC6] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A47118] mb-4">
            <FileText className="h-3.5 w-3.5 text-[#C8922A]" /> Legal
          </span>
          <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#2B2118]">Terms &amp; Conditions</h1>
          <p className="mt-2 text-sm text-[#94826D] font-mono-tech">Last updated: December 2026</p>
        </div>

        <div className="surface-solid rounded-2xl p-7 sm:p-9 flex flex-col gap-7 text-sm text-[#6A5A49] leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">1. Acceptable Use</h2>
            <p>
              You agree to upload only files you own or have permission to process. Uploading malware, executables disguised as documents, or abusive automated payloads is strictly prohibited and blocked by server-side signature validation and rate limiting.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">2. Temporary Storage</h2>
            <p>
              Shifto AI is a conversion workspace, not a permanent backup drive. Always download and retain local copies of your processed files before the 24-hour expiration window ends.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">3. Tool Availability</h2>
            <p>
              Conversion capabilities depend on runtime server configuration. Tools marked <span className="font-semibold text-[#166E4E]">Native Ready</span> run out of the box. Media tools marked <span className="font-semibold text-[#A36A14]">FFmpeg Required</span> require the host to have FFmpeg installed. Planned tools are clearly labeled.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">4. Account Security</h2>
            <p>
              You are responsible for keeping your password confidential. You can update your password anytime from your <Link href="/profile" className="text-[#C8922A] hover:underline">Profile &amp; Settings</Link> page.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">5. Contact</h2>
            <p>
              Questions regarding these terms can be submitted through the <Link href="/contact" className="text-[#C8922A] hover:underline">Contact page</Link>.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
