import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { AuthForm } from "@/components/auth/AuthForm";
import { Logo } from "@/components/branding/Logo";
import { CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <Logo size="lg" animateOnce={false} />
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#2B2118] leading-tight">
              Create your calm{" "}
              <span className="font-editorial text-[#C8922A] font-normal">file workspace.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#6A5A49] leading-relaxed max-w-md">
              Keep your conversion history organized, pin favourite tools, save default compression preferences, and share expiring download links.
            </p>
            <ul className="flex flex-col gap-2.5 text-sm text-[#6A5A49]">
              {[
                "Passwords secured with salted crypto.scrypt hashing",
                "Signed HttpOnly cookie sessions",
                "Full conversion history & size-savings analytics",
                "Delete records and temporary outputs anytime",
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#1E8A63] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#94826D]">
              Already have an account?{" "}
              <Link href="/login" className="text-[#C8922A] font-semibold hover:underline">
                Sign in instead
              </Link>
            </p>
          </div>

          <div className="lg:col-span-6">
            <AuthForm defaultMode="register" />
          </div>
        </div>
      </main>
    </div>
  );
}
