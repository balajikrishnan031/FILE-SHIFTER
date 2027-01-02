import React from "react";
import Link from "next/link";
import { Logo } from "@/components/branding/Logo";

export const Footer: React.FC = () => {
  return (
    <footer className="rule-t bg-white/90 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 flex flex-col gap-3">
            <Link href="/" className="w-fit">
              <Logo size="md" animateOnce={false} />
            </Link>
            <p className="text-sm text-[#6A5A49] max-w-xs leading-relaxed">
              A new dimension of file transformation. Convert, compress, inspect, and share files in one calm Golden Sandal Glass workspace.
            </p>
          </div>

          {/* STUDIOS */}
          <div className="col-span-1 md:col-span-2 flex flex-col gap-2.5 text-sm">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#94826D] mb-1">
              Studios
            </h3>
            <Link href="/pdf-studio" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">PDF Studio</Link>
            <Link href="/batch" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Batch Converter</Link>
            <Link href="/inspector" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">File Inspector</Link>
            <Link href="/dev-tools" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Dev Utilities</Link>
          </div>

          {/* TOOLS */}
          <div className="col-span-1 md:col-span-2 flex flex-col gap-2.5 text-sm">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#94826D] mb-1">
              Tools
            </h3>
            <Link href="/converters" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">All 47 Tools</Link>
            <Link href="/converter/document" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Documents</Link>
            <Link href="/converter/image" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Images</Link>
            <Link href="/converter/utility" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">QR &amp; Utilities</Link>
          </div>

          {/* ACCOUNT */}
          <div className="col-span-1 md:col-span-2 flex flex-col gap-2.5 text-sm">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#94826D] mb-1">
              Account
            </h3>
            <Link href="/login" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Sign In</Link>
            <Link href="/register" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Register</Link>
            <Link href="/dashboard" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Dashboard</Link>
            <Link href="/history" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">History</Link>
          </div>

          {/* PLATFORM */}
          <div className="col-span-1 md:col-span-2 flex flex-col gap-2.5 text-sm">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#94826D] mb-1">
              Platform
            </h3>
            <Link href="/about" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">About</Link>
            <Link href="/formats" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Format Matrix</Link>
            <Link href="/security" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Security Center</Link>
            <Link href="/changelog" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Changelog</Link>
            <Link href="/how-it-works" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">How It Works</Link>
            <Link href="/faq" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">FAQ</Link>
            <Link href="/contact" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">Contact</Link>
            <Link href="/system" className="text-[#6A5A49] hover:text-[#C8922A] transition-colors">System Health</Link>
          </div>
        </div>

        <div className="mt-12 pt-6 rule-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94826D]">
          <span>&copy; {new Date().getFullYear()} Shifto AI. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[#C8922A] transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#C8922A] transition-colors">Terms</Link>
            <span className="font-mono-tech">Golden Sandal Glass &middot; Light Theme</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
