import React, { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { AuthForm } from "@/components/auth/AuthForm";
import { Logo } from "@/components/branding/Logo";
import { CheckCircle2 } from "lucide-react";

async function LoginContent({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const params = await searchParams;
  const defaultMode = params?.mode === "register" ? "register" : "login";

  return (
    <div className="flex-1 mx-auto max-w-5xl w-full px-4 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 items-center gap-10">
      <div className="md:col-span-6 flex flex-col gap-5">
        <Logo size="lg" animateOnce={false} />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#2B2118] leading-tight">
          {defaultMode === "register" ? (
            <>Start organizing every <span className="font-editorial text-[#C8922A] font-normal">shift.</span></>
          ) : (
            <>Welcome back to your <span className="font-editorial text-[#C8922A] font-normal">workspace.</span></>
          )}
        </h1>
        <p className="text-sm sm:text-base text-[#6A5A49] leading-relaxed max-w-md">
          Keep a searchable record of converted files, customize default compression quality, and manage temporary outputs securely.
        </p>
        <ul className="flex flex-col gap-2.5 text-sm text-[#6A5A49] pt-2">
          <li className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#1E8A63]" /> Password hashing via Node scrypt
          </li>
          <li className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#C8922A]" /> Signed HttpOnly session cookies
          </li>
          <li className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#A47118]" /> Persistent history &amp; preferences
          </li>
        </ul>
      </div>

      <div className="md:col-span-6">
        <AuthForm defaultMode={defaultMode} />
      </div>
    </div>
  );
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense fallback={<div className="flex-1 flex items-center justify-center text-[#94826D] text-sm">Loading...</div>}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
