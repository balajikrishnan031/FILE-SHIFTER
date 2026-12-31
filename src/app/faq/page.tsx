import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { HelpCircle, ArrowRight } from "lucide-react";

export default function FaqPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8 flex flex-col gap-10">
        <div className="text-center max-w-2xl mx-auto">
          <span className="surface-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A47118] mb-5">
            <HelpCircle className="h-3.5 w-3.5 text-[#C8922A]" /> Support Center
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#2B2118]">
            Frequently Asked{" "}
            <span className="font-editorial text-[#C8922A] font-normal">Questions.</span>
          </h1>
          <p className="mt-3 text-base text-[#6A5A49] leading-relaxed">
            Straightforward answers about conversions, retention, privacy, and engine availability.
          </p>
        </div>

        <FaqAccordion />

        <div className="surface-glass rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#2B2118]">Still have a question?</h2>
            <p className="text-sm text-[#6A5A49] mt-0.5">
              Send a message to the workspace administrators via our Contact page.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8922A] hover:bg-[#A47118] text-white px-5 py-2.5 text-sm font-semibold transition-colors shrink-0"
          >
            Contact Support <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
