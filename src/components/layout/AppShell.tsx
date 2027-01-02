"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { useAuth } from "@/context/AuthContext";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Lock, ArrowRight } from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  /** Default true: requires an authenticated user before opening workspace tools. */
  requireAuth?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  showSidebar = true,
  requireAuth = true,
}) => {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen flex flex-col text-[#2B2118]">
      <Navbar />
      <div className="flex flex-1 max-w-[1440px] w-full mx-auto">
        {showSidebar && <Sidebar />}
        <main className="flex-1 min-w-0 px-4 py-7 sm:px-8 lg:px-10 lg:py-9">
          {requireAuth && loading ? (
            <div className="py-24 text-center text-sm text-[#756553]">Checking session...</div>
          ) : requireAuth && !user ? (
            <div className="max-w-md mx-auto my-12 surface-solid rounded-2xl p-8 text-center flex flex-col items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-[#F5ECE0] text-[#A47118] flex items-center justify-center">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#2B2118]">Sign in required</h1>
                <p className="text-sm text-[#6A5A49] mt-1.5 leading-relaxed">
                  Please sign in or verify your email with Shifto AI to open tools and keep your files saved privately to your account.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <MagneticButton href="/login">
                  Sign In <ArrowRight className="h-4 w-4" />
                </MagneticButton>
                <Link
                  href="/register"
                  className="rounded-[11px] border border-[#E2D2B6] bg-white hover:border-[#C8922A] px-4 py-2.5 text-sm font-semibold text-[#845910] transition-colors"
                >
                  Get Started
                </Link>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
};
