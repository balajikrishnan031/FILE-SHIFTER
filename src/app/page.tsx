"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { QuickUploadSection } from "@/components/landing/QuickUploadSection";
import { TransformationShowcase } from "@/components/landing/TransformationShowcase";
import { FormatMarquee } from "@/components/landing/FormatMarquee";
import { InteractiveFormatExplorer } from "@/components/landing/InteractiveFormatExplorer";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollZoom } from "@/components/motion/ScrollZoom";
import { SideScrollRails } from "@/components/motion/SideScrollRails";
import { TiltGlassCard } from "@/components/motion/TiltGlassCard";
import { CountUp } from "@/components/motion/CountUp";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TOOL_CATALOG } from "@/shared/tools";
import {
  ArrowRight,
  FileText,
  Image as ImageIcon,
  Music,
  Video,
  Archive,
  QrCode,
  ShieldCheck,
  Zap,
  Layers,
  Lock,
  Sparkles,
  Upload,
  Wand2,
  Download,
  CheckCircle2,
  FileStack,
  ScanSearch,
  Code2,
  GraduationCap,
  Palette,
  Terminal,
  Briefcase,
  Keyboard,
  XCircle,
} from "lucide-react";

const HeroScene3D = dynamic(
  () => import("@/components/three/HeroScene3D").then((m) => m.HeroScene3D),
  { ssr: false }
);

const CATEGORY_CARDS = [
  { name: "Documents", href: "/converter/document", desc: "PDF, DOCX (OpenXML), TXT, and HTML workflows.", icon: FileText, tone: "bg-[#F5ECE0] text-[#A47118]" },
  { name: "Images", href: "/converter/image", desc: "JPG, PNG, WEBP, SVG, GIF, and photo compression.", icon: ImageIcon, tone: "bg-[#F6DC8A]/35 text-[#9C6912]" },
  { name: "Audio", href: "/converter/audio", desc: "MP3, WAV, FLAC, OGG, AAC via optional FFmpeg.", icon: Music, tone: "bg-[#F3E8D4] text-[#6A5A49]" },
  { name: "Video", href: "/converter/video", desc: "MP4, MOV, MKV, WEBM, GIF via optional FFmpeg.", icon: Video, tone: "bg-[#F5ECE0] text-[#C8922A]" },
  { name: "Archives", href: "/converter/archive", desc: "ZIP packaging and archive manifest extraction.", icon: Archive, tone: "bg-[#1E8A63]/10 text-[#1E8A63]" },
  { name: "Utilities", href: "/converter/utility", desc: "QR generator, scanner, resize, watermark, BG remove.", icon: QrCode, tone: "bg-[#F6DC8A]/45 text-[#A47118]" },
];

const POPULAR_IDS = [
  "pdf-docx",
  "docx-pdf",
  "jpg-png",
  "photo-compress",
  "img-resize",
  "mp4-mp3",
  "qr-gen",
  "zip-manifest",
];

const POPULAR_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  document: FileText,
  image: ImageIcon,
  compressor: Zap,
  utility: QrCode,
  video: Video,
  archive: Archive,
};

export default function HomePage() {
  const [health, setHealth] = useState<{
    dbDriver: string;
    ffmpegAvailable: boolean;
    totalConversions: number;
  } | null>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(heroScroll, [0, 1], [0, 56]);
  const heroScale = useTransform(heroScroll, [0, 1], [1, 0.91]);
  const heroBgScale = useTransform(heroScroll, [0, 1], [1, 1.12]);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.15]);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.health) setHealth(d.health);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx: { revert: () => void } | undefined;

    (async () => {
      try {
        const gsapMod = await import("gsap");
        const stMod = await import("gsap/ScrollTrigger");
        const gsap = gsapMod.gsap || gsapMod.default;
        gsap.registerPlugin(stMod.ScrollTrigger);

        ctx = gsap.context(() => {
          gsap.fromTo(
            ".how-connector-fill",
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: stepsRef.current,
                start: "top 75%",
                end: "center 55%",
                scrub: 0.6,
              },
            }
          );
        }, stepsRef);
      } catch {
        // graceful fallback
      }
    })();

    return () => ctx?.revert();
  }, []);

  const popularTools = POPULAR_IDS.map((id) => TOOL_CATALOG.find((t) => t.id === id)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t)
  );
  const nativeCount = TOOL_CATALOG.filter((t) => t.engine === "native").length;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <SideScrollRails />

      <main className="flex-1">
        {/* CENTERED HERO — Frameless 3D Golden Sandal Glass flowing behind in the full background */}
        <section
          ref={heroRef}
          className="relative overflow-hidden min-h-[640px] lg:min-h-[720px] flex items-center justify-center px-4 py-20 sm:px-6 lg:px-8"
        >
          {/* Full-bleed moving 3D background — subtly zooms in as you scroll down */}
          <motion.div
            style={{ scale: heroBgScale }}
            className="pointer-events-none absolute inset-0 will-change-transform origin-center"
          >
            <HeroScene3D />
          </motion.div>

          {/* Soft radial veil behind text so readability stays crisp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 52% 48% at 50% 50%, rgba(251,247,240, 0.84) 0%, rgba(251,247,240, 0.36) 55%, rgba(251,247,240, 0) 100%)",
            }}
          />

          <motion.div
            style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
            className="relative z-10 mx-auto max-w-3xl text-center flex flex-col items-center will-change-transform origin-center"
          >
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="surface-glass glass-sheen inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-[#845910] mb-7"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#A47118]" /> Universal file workspace
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-[42px] sm:text-[60px] lg:text-[74px] font-bold tracking-[-0.035em] leading-[1.04] text-[#2B2118]"
            >
              Every file has a new{" "}
              <span className="font-editorial gold-gradient-text text-[50px] sm:text-[70px] lg:text-[84px] leading-[0.95] font-normal">
                possibility
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
              className="mt-6 max-w-xl text-base sm:text-lg text-[#6A5A49] leading-relaxed"
            >
              Convert, compress, transform and organize your files in one beautifully simple workspace.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28 }}
              className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
            >
              <MagneticButton href="/converter/run" className="glass-sheen !px-7 !py-3.5">
                Start Shifting <ArrowRight className="h-4 w-4" />
              </MagneticButton>
              <MagneticButton href="/converters" variant="secondary" className="glass-sheen !px-6 !py-3.5">
                Explore All Tools
              </MagneticButton>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#6A5A49]"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1E8A63]" /> {TOOL_CATALOG.length} File Tools
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#C8922A]" /> {nativeCount} Native Ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#A47118]" /> Private &amp; Effortless
              </span>
            </motion.div>
          </motion.div>
        </section>

        {/* SUPPORTED FORMAT MARQUEE */}
        <FormatMarquee />

        {/* QUICK FILE UPLOAD */}
        <ScrollZoom mode="in-out">
          <QuickUploadSection />
        </ScrollZoom>

        {/* ADVANCED STUDIOS SHOWCASE */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#8C600E] mb-1.5">
                Built-in workspaces
              </p>
              <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.025em] text-[#2B2118]">
                Specialized file studios
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#94826D]">Press ⌘K / Ctrl+K anywhere to jump</span>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: "PDF Power Studio", desc: "Merge PDFs with custom order, split page ranges, rotate, stamp numbers, or build PDFs from images.", href: "/pdf-studio", icon: FileStack, tag: "POST /api/pdf/studio" },
              { title: "Batch Converter", desc: "Convert up to 15 files simultaneously and download everything bundled as one clean ZIP archive.", href: "/batch", icon: Layers, tag: "POST /api/convert/batch" },
              { title: "File Inspector", desc: "Verify SHA-256 & MD5 hashes, magic bytes, color palettes, PDF/ZIP internals, and strip metadata.", href: "/inspector", icon: ScanSearch, tag: "POST /api/inspect" },
              { title: "Dev Utilities", desc: "Instant client-side JSON formatter, Base64, CSV↔JSON, JWT decoder, and SHA-256/512 hasher.", href: "/dev-tools", icon: Code2, tag: "Zero-Upload Browser" },
            ].map((s, i) => {
              const Icon = s.icon;
              return (
                <Reveal key={s.href} delay={i * 0.05}>
                  <TiltGlassCard className="rounded-2xl h-full">
                    <Link
                      href={s.href}
                      className="group glass-sheen rounded-2xl p-6 h-full flex flex-col justify-between gap-5 border border-[#E6B84C]/45 hover:border-[#C8922A] transition-all duration-250"
                      style={{
                        background: "linear-gradient(150deg, #FFFFFF 0%, #F5ECE0 100%)",
                        boxShadow: "0 12px 30px -18px rgba(164,113,24,0.22)",
                      }}
                    >
                      <div className="flex flex-col gap-3">
                        <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#C8922A] to-[#E6B84C] text-white flex items-center justify-center shadow-sm">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-bold text-[#2B2118] flex items-center justify-between gap-2">
                          {s.title}
                          <ArrowRight className="h-4 w-4 text-[#C8922A] group-hover:translate-x-0.5 transition-transform" />
                        </h3>
                        <p className="text-xs text-[#6A5A49] leading-relaxed">{s.desc}</p>
                      </div>
                      <span className="font-mono-tech text-[10px] text-[#A47118] pt-3 rule-t">{s.tag}</span>
                    </Link>
                  </TiltGlassCard>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* POPULAR TOOLS */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-[42px] font-bold tracking-[-0.025em] text-[#2B2118]">
              Most-used tools
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#6A5A49]">
              Thoughtfully organized everyday tools — ready the instant you drop a file.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularTools.map((tool, i) => {
              const Icon = POPULAR_ICONS[tool.category] || FileText;
              const href = tool.tool
                ? `/converter/run?tool=${encodeURIComponent(tool.tool)}`
                : `/converter/run?from=${encodeURIComponent(tool.from || "")}&to=${encodeURIComponent(tool.to || "")}`;
              return (
                <Reveal key={tool.id} delay={i * 0.04}>
                  <Link
                    href={href}
                    className="group glass-sheen surface-glass rounded-2xl p-5 h-full flex flex-col justify-between gap-4 hover:border-[#C8922A]/55 hover:-translate-y-1 transition-all duration-250"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#F6DC8A]/60 to-[#F3E8D4] text-[#A47118] border border-white/80 flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-[16px] font-bold text-[#2B2118]">{tool.name}</h3>
                        <p className="text-xs text-[#6A5A49] mt-1 leading-relaxed">{tool.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 rule-t text-xs">
                      <span className="font-mono-tech text-[#94826D] uppercase">
                        {tool.from && tool.to ? `${tool.from} → ${tool.to}` : tool.category}
                      </span>
                      <span className="font-semibold text-[#C8922A] inline-flex items-center gap-1">
                        Open <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
          <div className="text-center mt-8">
            <Link href="/converters" className="text-sm font-semibold text-[#A47118] hover:text-[#C8922A] inline-flex items-center gap-1">
              Explore all {TOOL_CATALOG.length} tools <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="bg-[#F5ECE0]/65 rule-t rule-b">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <Reveal className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl sm:text-[44px] font-bold tracking-[-0.025em] text-[#2B2118]">
                Browse by category
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#6A5A49]">
                Six refined workspaces built to handle daily files gracefully.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {CATEGORY_CARDS.map((cat, idx) => {
                const Icon = cat.icon;
                return (
                  <Reveal key={cat.name} delay={idx * 0.04}>
                    <Link
                      href={cat.href}
                      className="group glass-sheen surface-solid rounded-2xl p-7 h-full flex flex-col justify-between gap-6 hover:-translate-y-1 hover:border-[#E6B84C] hover:shadow-[0_18px_40px_-18px_rgba(200,146,42,0.28)] transition-all duration-250"
                    >
                      <div className={`h-12 w-12 rounded-2xl ${cat.tone} flex items-center justify-center`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-[20px] font-bold text-[#2B2118] flex items-center justify-between">
                          {cat.name}
                          <ArrowRight className="h-4 w-4 text-[#94826D] group-hover:text-[#C8922A] group-hover:translate-x-1 transition-all" />
                        </h3>
                        <p className="mt-2 text-sm text-[#6A5A49] leading-relaxed">{cat.desc}</p>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" ref={stepsRef} className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-[44px] font-bold tracking-[-0.025em] text-[#2B2118]">
              Three steps from drop to download
            </h2>
          </Reveal>

          <div className="relative">
            <div className="hidden md:block absolute top-8 left-[16%] right-[16%] h-0.5 bg-[#E8DBC6] overflow-hidden">
              <div
                className="how-connector-fill h-full bg-gradient-to-r from-[#A47118] via-[#C8922A] to-[#E6B84C]"
                style={{ transformOrigin: "left" }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
              {[
                { num: "01", title: "Upload", desc: "Bring any supported file from your device with simple drag & drop.", icon: Upload },
                { num: "02", title: "Refine", desc: "Pick your destination format, quality balance, or utility option.", icon: Wand2 },
                { num: "03", title: "Download", desc: "Receive a clean, verified result with exact size savings and speed.", icon: Download },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.num} className="flex flex-col items-center text-center gap-3">
                    <div className="surface-glass h-16 w-16 rounded-2xl text-[#C8922A] flex items-center justify-center">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-mono-tech text-xs font-medium text-[#A47118]">{step.num}</span>
                    <h3 className="text-xl font-bold text-[#2B2118]">{step.title}</h3>
                    <p className="text-sm text-[#6A5A49] max-w-xs leading-relaxed">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ILLUSTRATIVE TRANSFORMATION */}
        <ScrollZoom mode="in">
          <TransformationShowcase />
        </ScrollZoom>

        {/* INTERACTIVE FORMAT MATRIX */}
        <InteractiveFormatExplorer />

        {/* USE CASES — BUILT FOR EVERYONE */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-medium text-[#8C600E] mb-1.5">
              Real workflows
            </p>
            <h2 className="text-3xl sm:text-[42px] font-bold tracking-[-0.025em] text-[#2B2118]">
              Built for how you work
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: GraduationCap,
                title: "Students & Researchers",
                desc: "Merge lecture PDFs, split chapters, stamp page numbers, and extract clean text in seconds.",
                cta: "Open PDF Studio",
                href: "/pdf-studio",
              },
              {
                icon: Palette,
                title: "Designers & Creators",
                desc: "Compress JPG/PNG/WEBP, resize dimensions, remove backgrounds, and compare before & after.",
                cta: "Open Image Tools",
                href: "/converter/image",
              },
              {
                icon: Terminal,
                title: "Developers & Engineers",
                desc: "Format JSON, decode JWTs, convert CSV↔JSON, and compute SHA-256 hashes right in your browser.",
                cta: "Open Dev Utilities",
                href: "/dev-tools",
              },
              {
                icon: Briefcase,
                title: "Teams & Operations",
                desc: "Batch-convert up to 15 files into one ZIP archive and share expiring QR download links safely.",
                cta: "Open Batch Converter",
                href: "/batch",
              },
            ].map((uc, idx) => {
              const Icon = uc.icon;
              return (
                <Reveal key={uc.title} delay={idx * 0.05}>
                  <TiltGlassCard className="rounded-2xl h-full" maxTilt={4}>
                    <div className="surface-glass rounded-2xl p-6 h-full flex flex-col justify-between gap-5">
                      <div className="flex flex-col gap-3">
                        <div className="h-11 w-11 rounded-xl bg-white border border-[#E8DBC6] text-[#C8922A] flex items-center justify-center shadow-xs">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="text-[17px] font-bold text-[#2B2118]">{uc.title}</h3>
                        <p className="text-xs text-[#6A5A49] leading-relaxed">{uc.desc}</p>
                      </div>
                      <Link
                        href={uc.href}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A47118] hover:text-[#C8922A] pt-3 rule-t"
                      >
                        {uc.cta} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </TiltGlassCard>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* WHY Shifto AI */}
        <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-[42px] font-bold tracking-[-0.025em] text-[#2B2118]">
              What sets this workspace apart
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { title: "Rich Format Support", desc: "47 curated tools spanning documents, images, archives, QR, and media.", icon: Layers },
              { title: "Uncluttered Flow", desc: "Convert immediately as a guest or sign in to organize past work.", icon: Sparkles },
              { title: "Real Server Speed", desc: "Dedicated engines return live processing duration and exact byte deltas.", icon: Zap },
              { title: "Respectful Privacy", desc: "Temporary outputs expire automatically with full admin purge controls.", icon: ShieldCheck },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={i * 0.05} className="glass-sheen surface-glass rounded-2xl p-6 flex flex-col gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#F5ECE0] text-[#A47118] flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-[17px] font-bold text-[#2B2118]">{item.title}</h3>
                  <p className="text-sm text-[#6A5A49] leading-relaxed">{item.desc}</p>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* SECURITY & PRIVACY */}
        <section id="security" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollZoom mode="in-out">
          <div className="surface-glass rounded-3xl p-8 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5">
              <div className="h-11 w-11 rounded-2xl bg-[#F6DC8A]/45 text-[#A47118] flex items-center justify-center mb-4">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#2B2118]">
                Privacy and file safety
              </h2>
              <p className="mt-3 text-sm text-[#6A5A49] leading-relaxed">
                Every safeguard below is actively implemented in Shifto AI&apos;s backend today.
              </p>
            </div>
            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: "Path-safe file handling", desc: "Strict basename resolution and 50 MB upload validation." },
                { title: "24-hour file retention", desc: "Temporary outputs expire automatically with cleanup tools." },
                { title: "Scrypt authentication", desc: "Timing-safe password verification with zero plaintext storage." },
                { title: "Signed HttpOnly cookies", desc: "HMAC-SHA256 sessions verified on every private API route." },
              ].map((s) => (
                <div key={s.title} className="rounded-2xl bg-white/80 border border-[#E8DBC6] p-4">
                  <p className="text-sm font-bold text-[#2B2118]">{s.title}</p>
                  <p className="text-xs text-[#6A5A49] mt-1 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
            <div className="md:col-span-12 pt-5 rule-t flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#6A5A49]">Want to inspect every implemented defense and external infra note?</span>
              <Link href="/security" className="font-semibold text-[#A47118] hover:text-[#C8922A] inline-flex items-center gap-1">
                Visit Security &amp; Trust Center <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          </ScrollZoom>
        </section>

        {/* HONEST COMPARISON STRIP */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <ScrollZoom mode="in-out">
          <Reveal className="surface-solid rounded-3xl overflow-hidden">
            <div className="px-6 py-5 rule-b bg-[#FDF9F2] flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#8C600E]">Transparent comparison</p>
                <h2 className="text-xl font-bold text-[#2B2118]">Shifto AI vs typical ad-heavy converters</h2>
              </div>
              <Link href="/changelog" className="text-xs font-semibold text-[#A47118] hover:underline">
                View Changelog &rarr;
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="rule-b text-[11px] uppercase tracking-wider text-[#94826D]">
                    <th className="py-3 pl-6 pr-4">Capability</th>
                    <th className="py-3 px-4 text-[#A47118]">Shifto AI</th>
                    <th className="py-3 pl-4 pr-6">Typical Free Sites</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DBC6] text-xs sm:text-[13px]">
                  {[
                    ["Popup ads & fake download buttons", "None — clean workspace", "Frequent redirects"],
                    ["Magic-byte executable blocking", "Enforced server-side", "Rarely disclosed"],
                    ["Client-side zero-upload dev tools", "Included (/dev-tools)", "Usually server uploaded"],
                    ["Temporary output auto-expiry", "24h TTL + manual purge", "Unclear retention"],
                    ["Honest engine status badges", "Native / FFmpeg / Planned", "Often fails silently"],
                  ].map(([cap, ours, other]) => (
                    <tr key={cap} className="hover:bg-[#FBF7F0]/70 transition-colors">
                      <td className="py-3.5 pl-6 pr-4 font-medium text-[#2B2118]">{cap}</td>
                      <td className="py-3.5 px-4 text-[#166E4E] font-medium">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#1E8A63] shrink-0" /> {ours}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 pr-6 text-[#94826D]">
                        <span className="inline-flex items-center gap-1.5">
                          <XCircle className="h-3.5 w-3.5 text-[#C84646]/70 shrink-0" /> {other}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
          </ScrollZoom>
        </section>

        {/* POWER TIPS & SHORTCUTS */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { kbd: "⌘K / Ctrl+K", title: "Command Palette", desc: "Jump to any of the 47 tools or studios in one keystroke." },
              { kbd: "15 files", title: "Batch ZIP Queue", desc: "Convert multiple files together and download one archive." },
              { kbd: "EXIF + SHA", title: "Inspect & Strip", desc: "Verify checksums and remove hidden metadata before sharing." },
              { kbd: "QR Share", title: "Expiring Links", desc: "Share converted outputs with custom TTL and download caps." },
            ].map((tip) => (
              <div key={tip.title} className="surface-glass rounded-2xl p-4 flex flex-col gap-1.5">
                <span className="w-fit inline-flex items-center gap-1 rounded-md bg-[#F6DC8A]/45 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#A47118]">
                  <Keyboard className="h-3 w-3" /> {tip.kbd}
                </span>
                <p className="text-sm font-bold text-[#2B2118] mt-1">{tip.title}</p>
                <p className="text-xs text-[#6A5A49] leading-relaxed">{tip.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* REAL STATS */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="surface-solid rounded-2xl grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E8DBC6]">
            <div className="p-6 text-center">
              <p className="text-3xl font-bold text-[#2B2118] tabular-nums">
                <CountUp value={TOOL_CATALOG.length} />
              </p>
              <p className="text-xs font-semibold text-[#C8922A] mt-1">Available Tools</p>
              <p className="text-[11px] text-[#94826D] font-mono-tech mt-0.5">From tools.ts</p>
            </div>
            <div className="p-6 text-center">
              <p className="text-3xl font-bold text-[#2B2118] tabular-nums">
                <CountUp value={nativeCount} />
              </p>
              <p className="text-xs font-semibold text-[#C8922A] mt-1">Native Ready</p>
              <p className="text-[11px] text-[#94826D] font-mono-tech mt-0.5">Instant server run</p>
            </div>
            <div className="p-6 text-center">
              <p className="text-3xl font-bold text-[#2B2118] tabular-nums">
                {health ? <CountUp value={health.totalConversions} /> : "—"}
              </p>
              <p className="text-xs font-semibold text-[#C8922A] mt-1">Total Conversions</p>
              <p className="text-[11px] text-[#94826D] font-mono-tech mt-0.5 inline-flex items-center gap-1.5">
                {health && <span className="h-1.5 w-1.5 rounded-full bg-[#1E8A63] pulse-live" />}
                Live DB count
              </p>
            </div>
            <div className="p-6 text-center">
              <p className="text-3xl font-bold text-[#2B2118] tabular-nums">
                {health ? (health.dbDriver === "mongodb" ? "MongoDB" : "Local JSON") : "—"}
              </p>
              <p className="text-xs font-semibold text-[#C8922A] mt-1">Database Mode</p>
              <p className="text-[11px] text-[#94826D] font-mono-tech mt-0.5">Active driver</p>
            </div>
          </div>
        </section>

        {/* FAQ PREVIEW */}
        <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs font-medium text-[#8C600E] mb-1.5">
              Common questions
            </p>
            <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.025em] text-[#2B2118]">
              Frequently asked questions
            </h2>
          </Reveal>
          <FaqAccordion maxItems={5} />
          <div className="text-center mt-6">
            <Link href="/faq" className="text-sm font-semibold text-[#A47118] hover:text-[#C8922A] inline-flex items-center gap-1">
              View all FAQs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-5xl px-4 pt-10 pb-20 sm:px-6 lg:px-8 text-center">
          <ScrollZoom mode="in">
          <div
            className="glass-sheen rounded-3xl p-10 sm:p-14 border border-[#E8DBC6] shadow-[0_22px_54px_-24px_rgba(200,146,42,0.28)]"
            style={{
              background: "linear-gradient(145deg, #F5ECE0 0%, #FFFFFF 52%, #F6DC8A 145%)",
            }}
          >
            <h2 className="text-3xl sm:text-[42px] font-bold tracking-[-0.025em] text-[#2B2118]">
              Start converting your files
            </h2>
            <p className="mt-3 text-base text-[#6A5A49] max-w-xl mx-auto">
              Open the converter right away or create an account to keep every shifted file organized.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <MagneticButton href="/converter/run" className="glass-sheen !px-7 !py-3">
                Start Shifting <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </div>
          </div>
          </ScrollZoom>
        </section>
      </main>

      <Footer />
    </div>
  );
}
