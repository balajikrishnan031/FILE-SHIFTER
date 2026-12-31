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
          <div className="h-11 w-11 rounded-xl bg-[#F5ECE0] text-[#C8922A] flex items-center justify-center">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#2B2118]">Reset Password</h1>
            <p className="text-sm text-[#6A5A49] mt-1.5 leading-relaxed">
              Token-based password resets require an active email delivery integration.
            </p>
          </div>

          <div className="rounded-xl bg-[#F5ECE0] border border-[#E8DBC6] p-4 flex items-start gap-2.5 text-xs text-[#6A5A49] leading-relaxed">
            <Info className="h-4 w-4 shrink-0 text-[#C8922A] mt-0.5" />
            <p>
              This environment does not have SMTP configured to issue verified reset tokens. If you already know your current password, change it immediately from{" "}
              <Link href="/profile" className="text-[#C8922A] font-semibold hover:underline">
                Profile &amp; Settings
              </Link>
              .
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8922A] hover:bg-[#A47118] text-white px-4 py-2 text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Sign In
            </Link>
            <Link href="/forgot-password" className="text-sm font-semibold text-[#6A5A49] hover:text-[#2B2118]">
              Recovery info
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
