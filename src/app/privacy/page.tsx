import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8 flex flex-col gap-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#F5ECE0] border border-[#E8DBC6] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A47118] mb-4">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C8922A]" /> Legal &amp; Privacy
          </span>
          <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#2B2118]">Privacy Policy</h1>
          <p className="mt-2 text-sm text-[#94826D] font-mono-tech">Last updated: December 2026</p>
        </div>

        <div className="surface-solid rounded-2xl p-7 sm:p-9 flex flex-col gap-7 text-sm text-[#6A5A49] leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">1. Files You Upload</h2>
            <p>
              Uploaded files are processed solely to fulfill the conversion, compression, inspection, or PDF studio operation you initiate. Every upload is checked for file size (default cap 50 MB) and binary magic-byte signatures to reject disguised executable content.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">2. Retention &amp; Automatic Cleanup</h2>
            <p>
              Converted output files are stored temporarily on disk with a default 24-hour time-to-live (TTL). Expired files are swept opportunistically during new writes and can be removed immediately by the file owner (via Conversion History deletion) or by administrators (via Admin Storage Cleanup).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">3. Account Data &amp; Cookies</h2>
            <p>
              If you create an account, Shifto AI stores your name, email address, hashed password (Node <span className="font-mono-tech">crypto.scrypt</span> with random salt), role, conversion statistics, default compression quality, and favourite tools. Authentication uses a signed <span className="font-mono-tech">HttpOnly</span> cookie verified via HMAC-SHA256. No third-party advertising trackers are used.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">4. Browser-Only Utilities</h2>
            <p>
              Tools inside <Link href="/dev-tools" className="text-[#C8922A] hover:underline">Developer Utilities</Link> (JSON formatter, Base64, CSV↔JSON, JWT decoder, and SHA-256/512 hashing) execute completely locally in your browser without transmitting input to the server.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">5. Metadata Inspection &amp; Stripping</h2>
            <p>
              The <Link href="/inspector" className="text-[#C8922A] hover:underline">File Inspector</Link> allows you to detect hidden EXIF and PDF metadata and generate a sanitized copy without personally identifiable tags.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#2B2118] mb-2">6. Share Links &amp; Access Controls</h2>
            <p>
              Private conversion records created by signed-in accounts cannot be converted into public share links by unauthenticated guests. Share links expire automatically based on the TTL and download limits you configure.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
