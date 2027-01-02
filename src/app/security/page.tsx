"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal } from "@/components/motion/Reveal";
import {
  ShieldCheck,
  Lock,
  FileWarning,
  Clock,
  KeyRound,
  Gauge,
  Database,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

interface HealthSnap {
  status: string;
  dbDriver: string;
  maxUploadSizeMb: number;
  fileTtlHours: number;
  ffmpegAvailable: boolean;
}

export default function SecurityPage() {
  const [health, setHealth] = useState<HealthSnap | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.health) setHealth(d.health);
      })
      .catch(() => {});
  }, []);

  const defenses = [
    {
      icon: FileWarning,
      title: "Magic-Byte Signature Guard",
      desc: "Uploads are inspected by binary header before conversion to reject disguised PE/ELF executables and mismatched PDF, PNG, JPEG, GIF, or ZIP payloads.",
      file: "src/server/storage/magicBytes.ts",
    },
    {
      icon: Lock,
      title: "Path-Traversal Safe Storage",
      desc: "Every download and share lookup resolves strictly through basename sanitization inside the designated temp directory — blocking ../ escapes.",
      file: "src/server/storage/tempStorage.ts",
    },
    {
      icon: KeyRound,
      title: "Scrypt + Signed HttpOnly Sessions",
      desc: "Passwords are hashed using Node crypto.scrypt with per-user random salt and timing-safe checks. Sessions use HMAC-SHA256 signed HttpOnly cookies.",
      file: "src/server/auth/session.ts",
    },
    {
      icon: ShieldCheck,
      title: "CSRF Origin & Ownership Guards",
      desc: "Mutating endpoints verify same-origin headers. Private conversion outputs cannot be shared or deleted by unauthenticated guests or other users.",
      file: "src/server/auth/rateLimit.ts",
    },
    {
      icon: Gauge,
      title: "Rate Limiting & Security Headers",
      desc: "In-memory per-IP sliding buckets throttle abusive calls. Next.js ships nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, and removes X-Powered-By.",
      file: "next.config.ts",
    },
    {
      icon: Clock,
      title: "Automatic TTL Expiry & Purge",
      desc: "Temporary converted outputs automatically expire after the retention TTL and are opportunistically swept on disk, plus manual admin cleanup.",
      file: "src/app/api/admin/cleanup/route.ts",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 flex flex-col gap-12">
        <div className="text-center max-w-2xl mx-auto">
          <span className="surface-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A47118] mb-5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C8922A]" /> Security &amp; Trust Center
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#2B2118]">
            Transparent security,{" "}
            <span className="font-editorial text-[#C8922A] font-normal">verified</span> in code.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#6A5A49] leading-relaxed">
            Every control listed here is actively running inside Shifto AI&apos;s backend today — zero vague marketing claims.
          </p>
        </div>

        {/* Live runtime summary */}
        <div className="surface-glass rounded-2xl p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Health Status", value: health ? health.status.toUpperCase() : "Checking…", ok: health?.status === "ok" },
            { label: "Max Upload Cap", value: health ? `${health.maxUploadSizeMb} MB` : "50 MB", ok: true },
            { label: "File Retention TTL", value: health ? `${health.fileTtlHours} hours` : "24 hours", ok: true },
            { label: "Active DB Driver", value: health ? (health.dbDriver === "mongodb" ? "MongoDB" : "Local JSON") : "—", ok: true },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/85 border border-[#E8DBC6] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#94826D]">{s.label}</p>
              <p className="mt-1 text-lg font-bold text-[#2B2118] inline-flex items-center gap-2">
                {s.ok && <span className="h-2 w-2 rounded-full bg-[#1E8A63] pulse-live" />}
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Active Controls Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {defenses.map((d, i) => {
            const Icon = d.icon;
            return (
              <Reveal key={d.title} delay={i * 0.04} className="surface-solid rounded-2xl p-6 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#F5ECE0] text-[#C8922A] flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-bold text-[#2B2118] inline-flex items-center gap-1.5">
                    {d.title}
                  </h2>
                  <p className="text-xs text-[#6A5A49] leading-relaxed">{d.desc}</p>
                </div>
                <div className="pt-3 rule-t flex items-center justify-between text-[11px]">
                  <span className="font-mono-tech text-[#94826D] truncate">{d.file}</span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1E8A63] shrink-0" />
                </div>
              </Reveal>
            );
          })}
        </section>

        {/* Honest Production Checklist */}
        <section className="surface-solid rounded-2xl p-7 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#D48A1E]" />
            <h2 className="text-lg font-bold text-[#2B2118]">External Infrastructure Required For Scale</h2>
          </div>
          <p className="text-sm text-[#6A5A49] leading-relaxed">
            In local single-instance mode, Shifto AI runs safely out of the box. For public multi-instance cloud hosting, configure the following external services:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#6A5A49]">
            {[
              { icon: Database, text: "Set permanent SESSION_SECRET and MONGODB_URI environment variables." },
              { icon: Clock, text: "Use S3 or Cloudflare R2 object storage instead of ephemeral local disk." },
              { icon: Gauge, text: "Replace in-memory rate limits with Redis for distributed scaling." },
              { icon: KeyRound, text: "Connect SMTP email delivery to enable password-reset token links." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.text} className="rounded-xl bg-[#FDF9F2] border border-[#E8DBC6] p-3.5 flex items-start gap-2.5">
                  <Icon className="h-4 w-4 text-[#C8922A] shrink-0 mt-0.5" />
                  <span>{item.text}</span>
                </div>
              );
            })}
          </div>
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold">
            <Link href="/inspector" className="text-[#A47118] hover:underline inline-flex items-center gap-1">
              Try File Inspector &amp; Metadata Stripper <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/contact" className="text-[#6A5A49] hover:text-[#2B2118]">
              Report a Security Concern &rarr;
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
