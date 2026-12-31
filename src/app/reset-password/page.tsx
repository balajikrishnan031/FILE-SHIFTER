import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { KeyRound, Info, ArrowLeft } from "lucide-react";

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="surface-solid rounded-2xl p-7 sm:p-9 max-w-md w-full flex flex-col gap-5">
          <div className="h-11 w-11 rounded-xl bg-[#EAF4FF] text-[#2878F0] flex items-center justify-center">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#142D4E]">Reset Password</h1>
            <p className="text-sm text-[#647B95] mt-1.5 leading-relaxed">
              Token-based password resets require an active email delivery integration.
            </p>
          </div>

          <div className="rounded-xl bg-[#EAF4FF] border border-[#DCE9F5] p-4 flex items-start gap-2.5 text-xs text-[#647B95] leading-relaxed">
            <Info className="h-4 w-4 shrink-0 text-[#2878F0] mt-0.5" />
            <p>
              This environment does not have SMTP configured to issue verified reset tokens. If you already know your current password, change it immediately from{" "}
              <Link href="/profile" className="text-[#2878F0] font-semibold hover:underline">
                Profile &amp; Settings
              </Link>
              .
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2878F0] hover:bg-[#1559C7] text-white px-4 py-2 text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Sign In
            </Link>
            <Link href="/forgot-password" className="text-sm font-semibold text-[#647B95] hover:text-[#142D4E]">
              Recovery info
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
