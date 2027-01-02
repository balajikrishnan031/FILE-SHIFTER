"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/branding/Logo";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { TOOL_CATALOG } from "@/shared/tools";
import {
  Menu,
  X,
  LogOut,
  User as UserIcon,
  ShieldAlert,
  History,
  LayoutDashboard,
  Cpu,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Music,
  Video,
  Archive,
  QrCode,
  Search,
  Layers,
  FileStack,
  ScanSearch,
  Code2,
} from "lucide-react";

const STUDIOS = [
  { label: "Batch Converter", desc: "Convert up to 15 files → ZIP", href: "/batch", icon: Layers },
  { label: "PDF Power Studio", desc: "Merge, split, rotate & images→PDF", href: "/pdf-studio", icon: FileStack },
  { label: "File Inspector", desc: "SHA-256, magic bytes & strip EXIF", href: "/inspector", icon: ScanSearch },
  { label: "Developer Tools", desc: "JSON, Base64, CSV, JWT & Hash", href: "/dev-tools", icon: Code2 },
];

const DROPDOWN_CATEGORIES = [
  { id: "document", label: "Documents", href: "/converter/document", icon: FileText },
  { id: "image", label: "Images", href: "/converter/image", icon: ImageIcon },
  { id: "audio", label: "Audio", href: "/converter/audio", icon: Music },
  { id: "video", label: "Video", href: "/converter/video", icon: Video },
  { id: "archive", label: "Archives", href: "/converter/archive", icon: Archive },
  { id: "utility", label: "Utilities & QR", href: "/converter/utility", icon: QrCode },
];

export const Navbar: React.FC = () => {
  const { user, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (path: string) =>
    path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(path);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    router.push("/");
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        scrolled
          ? "bg-white/90 backdrop-blur-xl border-b border-[#E8DBC6] shadow-[0_8px_24px_-16px_rgba(43,33,24,0.16)]"
          : "bg-white/65 backdrop-blur-md border-b border-[#E8DBC6]/60"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* LEFT: Shifto AI Logo */}
          <Link href="/" className="shrink-0" aria-label="Shifto AI Home">
            <Logo size="md" animateOnce={pathname === "/"} />
          </Link>

          {/* CENTER: Public Blueprint Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            <Link
              href="/"
              className={`px-3 py-1.5 rounded-lg text-[14px] font-medium transition-colors ${
                isActive("/") ? "text-[#C8922A] bg-[#F5ECE0]" : "text-[#6A5A49] hover:text-[#2B2118]"
              }`}
            >
              Home
            </Link>
            <Link
              href="/converters"
              className={`px-3 py-1.5 rounded-lg text-[14px] font-medium transition-colors ${
                isActive("/converters") ? "text-[#C8922A] bg-[#F5ECE0]" : "text-[#6A5A49] hover:text-[#2B2118]"
              }`}
            >
              Converters
            </Link>

            {/* Categories Dropdown sourced from tools.ts */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setCatOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[14px] font-medium transition-colors cursor-pointer ${
                  catOpen || isActive("/converter/")
                    ? "text-[#C8922A] bg-[#F5ECE0]"
                    : "text-[#6A5A49] hover:text-[#2B2118]"
                }`}
                aria-expanded={catOpen}
              >
                Categories
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${catOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {catOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setCatOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-1/2 -translate-x-1/2 mt-2.5 w-[540px] z-50 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#E8DBC6] shadow-[0_24px_56px_-20px_rgba(43,33,24,0.22)] p-4 grid grid-cols-2 gap-3"
                    >
                      {DROPDOWN_CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const items = TOOL_CATALOG.filter((t) =>
                          cat.id === "utility"
                            ? t.category === "utility" || t.category === "compressor"
                            : t.category === cat.id
                        ).slice(0, 3);
                        return (
                          <div key={cat.id} className="rounded-xl p-2.5 hover:bg-[#FBF7F0] transition-colors">
                            <Link
                              href={cat.href}
                              onClick={() => setCatOpen(false)}
                              className="flex items-center gap-2 text-[13px] font-semibold text-[#2B2118] hover:text-[#C8922A] mb-1.5"
                            >
                              <Icon className="h-4 w-4 text-[#C8922A]" />
                              {cat.label}
                            </Link>
                            <div className="flex flex-col gap-1 pl-6">
                              {items.map((tool) => {
                                const href = tool.tool
                                  ? `/converter/run?tool=${encodeURIComponent(tool.tool)}`
                                  : `/converter/run?from=${encodeURIComponent(tool.from || "")}&to=${encodeURIComponent(tool.to || "")}`;
                                return (
                                  <Link
                                    key={tool.id}
                                    href={href}
                                    onClick={() => setCatOpen(false)}
                                    className="text-[12px] text-[#6A5A49] hover:text-[#C8922A] transition-colors"
                                  >
                                    {tool.name}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Advanced Studios Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => { setStudioOpen((v) => !v); setCatOpen(false); }}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[14px] font-medium transition-colors cursor-pointer ${
                  studioOpen || ["/batch", "/pdf-studio", "/inspector", "/dev-tools"].some((p) => pathname.startsWith(p))
                    ? "text-[#C8922A] bg-[#F5ECE0]"
                    : "text-[#6A5A49] hover:text-[#2B2118]"
                }`}
              >
                Studios
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${studioOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {studioOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setStudioOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-1/2 -translate-x-1/2 mt-2.5 w-[320px] z-50 rounded-2xl bg-white/96 backdrop-blur-xl border border-[#E8DBC6] shadow-[0_24px_56px_-20px_rgba(43,33,24,0.22)] p-2 flex flex-col gap-1"
                    >
                      {STUDIOS.map((st) => {
                        const Icon = st.icon;
                        return (
                          <Link
                            key={st.href}
                            href={st.href}
                            onClick={() => setStudioOpen(false)}
                            className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-[#FBF7F0] transition-colors"
                          >
                            <div className="h-8 w-8 rounded-lg bg-[#F5ECE0] text-[#C8922A] flex items-center justify-center shrink-0 mt-0.5">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-[13px] font-semibold text-[#2B2118]">{st.label}</p>
                              <p className="text-[11px] text-[#6A5A49]">{st.desc}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/formats"
              className={`px-3 py-1.5 rounded-lg text-[14px] font-medium transition-colors ${
                isActive("/formats") ? "text-[#C8922A] bg-[#F5ECE0]" : "text-[#6A5A49] hover:text-[#2B2118]"
              }`}
            >
              Formats
            </Link>
            <Link
              href="/how-it-works"
              className={`px-3 py-1.5 rounded-lg text-[14px] font-medium transition-colors ${
                isActive("/how-it-works") ? "text-[#C8922A] bg-[#F5ECE0]" : "text-[#6A5A49] hover:text-[#2B2118]"
              }`}
            >
              How It Works
            </Link>
            <Link
              href="/about"
              className={`px-3 py-1.5 rounded-lg text-[14px] font-medium transition-colors ${
                isActive("/about") ? "text-[#C8922A] bg-[#F5ECE0]" : "text-[#6A5A49] hover:text-[#2B2118]"
              }`}
            >
              About
            </Link>
          </nav>

          {/* RIGHT: Search Pill + Auth / Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden lg:inline-flex items-center gap-2 rounded-xl border border-[#E8DBC6] bg-white/80 hover:bg-white hover:border-[#C8922A]/45 px-3 py-1.5 text-xs text-[#6A5A49] transition-colors cursor-pointer"
              aria-label="Open command palette"
            >
              <Search className="h-3.5 w-3.5 text-[#C8922A]" />
              <span>Search...</span>
              <kbd className="font-mono-tech text-[10px] rounded bg-[#F5ECE0] px-1.5 py-0.5 text-[#6A5A49]">⌘K</kbd>
            </button>
            {loading ? (
              <div className="h-9 w-24 rounded-lg bg-[#F5ECE0] animate-pulse" />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-xl border border-[#E8DBC6] bg-white hover:border-[#E6B84C] px-2.5 py-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-6 w-6 rounded-full bg-[#F5ECE0]"
                  />
                  <span className="hidden sm:block text-[13px] font-semibold text-[#2B2118] max-w-[110px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className={`h-3.5 w-3.5 text-[#94826D] transition-transform ${menuOpen ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2 w-56 z-50 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#E8DBC6] shadow-[0_20px_48px_-18px_rgba(43,33,24,0.2)] p-1.5 flex flex-col"
                      >
                        <div className="px-3 py-2 rule-b mb-1">
                          <p className="text-[13px] font-semibold text-[#2B2118] truncate">{user.name}</p>
                          <p className="text-[11px] text-[#94826D] truncate">{user.email}</p>
                        </div>
                        <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-[#2B2118] hover:bg-[#F5ECE0]">
                          <LayoutDashboard className="h-4 w-4 text-[#C8922A]" /> Dashboard
                        </Link>
                        <Link href="/history" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-[#2B2118] hover:bg-[#F5ECE0]">
                          <History className="h-4 w-4 text-[#C8922A]" /> Conversion History
                        </Link>
                        <Link href="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-[#2B2118] hover:bg-[#F5ECE0]">
                          <UserIcon className="h-4 w-4 text-[#C8922A]" /> Profile &amp; Preferences
                        </Link>
                        <Link href="/system" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-[#2B2118] hover:bg-[#F5ECE0]">
                          <Cpu className="h-4 w-4 text-[#C8922A]" /> System Health
                        </Link>
                        {user.role === "admin" && (
                          <Link href="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#A47118] hover:bg-[#F5ECE0]">
                            <ShieldAlert className="h-4 w-4" /> Admin Center
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="mt-1 rule-t pt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#C84646] hover:bg-[#C84646]/8 cursor-pointer text-left"
                        >
                          <LogOut className="h-4 w-4" /> Logout
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-lg px-3.5 py-2 text-[14px] font-medium text-[#6A5A49] hover:text-[#2B2118] transition-colors"
                >
                  Sign In
                </Link>
                <MagneticButton href="/register" className="!py-2 !px-4 !text-[14px]">
                  Get Started
                </MagneticButton>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden rounded-lg border border-[#E8DBC6] bg-white p-2 text-[#2B2118] cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden rule-t bg-white/95 backdrop-blur-xl"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => { setMobileOpen(false); setCmdOpen(true); }}
                className="mb-1.5 flex items-center gap-2 rounded-xl border border-[#E8DBC6] bg-[#FBF7F0] px-3 py-2 text-sm text-[#6A5A49] cursor-pointer"
              >
                <Search className="h-4 w-4 text-[#C8922A]" /> Search tools &amp; studios...
              </button>
              <Link href="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#2B2118] hover:bg-[#F5ECE0]">Home</Link>
              <Link href="/converters" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#2B2118] hover:bg-[#F5ECE0]">Converters</Link>
              <div className="grid grid-cols-2 gap-1 py-1.5 my-1 border-y border-[#E8DBC6]">
                <Link href="/pdf-studio" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#A47118] bg-[#F5ECE0]/70">PDF Studio</Link>
                <Link href="/batch" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#A47118] bg-[#F5ECE0]/70">Batch Convert</Link>
                <Link href="/inspector" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#A47118] bg-[#F5ECE0]/70">File Inspector</Link>
                <Link href="/dev-tools" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#A47118] bg-[#F5ECE0]/70">Dev Utilities</Link>
              </div>
              <Link href="/converter/document" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">Documents</Link>
              <Link href="/converter/image" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">Images</Link>
              <Link href="/converter/utility" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">Utilities &amp; QR</Link>
              <Link href="/formats" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">Formats Matrix</Link>
              <Link href="/security" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">Security Center</Link>
              <Link href="/changelog" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">Changelog</Link>
              <Link href="/how-it-works" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">How It Works</Link>
              <Link href="/about" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">About</Link>
              <Link href="/faq" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">FAQ</Link>
              <Link href="/contact" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">Contact</Link>
              <Link href="/system" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#6A5A49] hover:bg-[#F5ECE0]">System Health</Link>
              {user?.role === "admin" && (
                <Link href="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#A47118] hover:bg-[#F5ECE0]">Admin Center</Link>
              )}
              {!user && (
                <div className="mt-2 pt-3 rule-t flex gap-2">
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center rounded-[10px] border border-[#E8DBC6] bg-white py-2 text-sm font-semibold text-[#2B2118]">
                    Sign In
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center rounded-[10px] bg-[#C8922A] py-2 text-sm font-semibold text-white">
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <ScrollProgress />
    </header>
  );
};
