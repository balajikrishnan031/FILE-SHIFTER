"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { formatBytes } from "@/shared/format";
import {
  FileText,
  Image as ImageIcon,
  Music,
  Video,
  Archive,
  QrCode,
  History,
  User,
  ShieldAlert,
  LayoutDashboard,
  Grid2x2,
  Zap,
  Cpu,
  LogOut,
  LogIn,
  HelpCircle,
  Layers,
  FileStack,
  ScanSearch,
  Code2,
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [dbDriver, setDbDriver] = useState<string>("checking");
  const [ffmpegOk, setFfmpegOk] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.health) {
          setDbDriver(d.health.dbDriver);
          setFfmpegOk(Boolean(d.health.ffmpegAvailable));
        }
      })
      .catch(() => setDbDriver("offline"));
  }, []);

  const isActive = (path: string) => pathname === path;

  const isAdminRoute = pathname.startsWith("/admin");

  const userSections = [
    {
      label: "Main",
      items: [
        ...(user ? [{ name: "Overview", path: "/dashboard", icon: LayoutDashboard }] : []),
        { name: "Quick Convert", path: "/converter/run", icon: Zap },
        { name: "All Tools", path: "/converters", icon: Grid2x2 },
      ],
    },
    {
      label: "Advanced Studios",
      items: [
        { name: "Batch Converter", path: "/batch", icon: Layers },
        { name: "PDF Power Studio", path: "/pdf-studio", icon: FileStack },
        { name: "File Inspector", path: "/inspector", icon: ScanSearch },
        { name: "Dev Utilities", path: "/dev-tools", icon: Code2 },
      ],
    },
    {
      label: "Categories",
      items: [
        { name: "Documents", path: "/converter/document", icon: FileText },
        { name: "Images", path: "/converter/image", icon: ImageIcon },
        { name: "Audio", path: "/converter/audio", icon: Music },
        { name: "Video", path: "/converter/video", icon: Video },
        { name: "Archives", path: "/converter/archive", icon: Archive },
        { name: "QR & Utilities", path: "/converter/utility", icon: QrCode },
      ],
    },
    {
      label: "Account",
      items: [
        ...(user
          ? [
              { name: "Conversion History", path: "/history", icon: History },
              { name: "Profile & Settings", path: "/profile", icon: User },
            ]
          : [{ name: "Sign In", path: "/login", icon: LogIn }]),
        { name: "System Health", path: "/system", icon: Cpu },
      ],
    },
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <aside className="hidden lg:flex w-[250px] shrink-0 flex-col justify-between bg-white border-r border-[#DCE9F5] px-3.5 py-6 min-h-[calc(100vh-4rem)]">
      <div className="flex flex-col gap-6 sticky top-20">
        {userSections.map((section) => (
          <div key={section.label} className="flex flex-col gap-0.5">
            <span className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#94A6B8]">
              {section.label}
            </span>
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors ${
                    active
                      ? "bg-[#EAF4FF] text-[#2878F0]"
                      : "text-[#647B95] hover:bg-[#F4F9FF] hover:text-[#142D4E]"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-[#2878F0]" : "text-[#94A6B8]"}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        ))}

        {user?.role === "admin" && (
          <div className="flex flex-col gap-0.5 pt-4 rule-t">
            <span className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#2878F0]">
              Administration
            </span>
            <Link
              href="/admin"
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors ${
                isAdminRoute
                  ? "bg-[#EAF4FF] text-[#1559C7]"
                  : "text-[#647B95] hover:bg-[#F4F9FF] hover:text-[#1559C7]"
              }`}
            >
              <ShieldAlert className="h-4 w-4 text-[#2878F0]" />
              <span>Admin Center</span>
            </Link>
          </div>
        )}

        {/* Bottom Status & Support */}
        <div className="mt-2 pt-4 rule-t px-2 flex flex-col gap-3">
          {user && (
            <div className="rounded-xl bg-[#F4F9FF] border border-[#DCE9F5] p-3 flex flex-col gap-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-[#647B95]">Processed</span>
                <span className="font-mono-tech font-medium text-[#142D4E]">
                  {formatBytes(user.storageUsedBytes)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#647B95]">Saved Shifts</span>
                <span className="font-mono-tech font-medium text-[#2878F0]">
                  {user.totalConversions}
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1 text-[11px] px-1">
            <div className="flex justify-between">
              <span className="text-[#94A6B8]">Database</span>
              <span className="font-medium text-[#16A675]">
                {dbDriver === "mongodb" ? "MongoDB" : dbDriver === "local-json" ? "Local JSON" : dbDriver}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#94A6B8]">FFmpeg</span>
              <span className={`font-medium ${ffmpegOk ? "text-[#16A675]" : "text-[#E5A13A]"}`}>
                {ffmpegOk === null ? "—" : ffmpegOk ? "Ready" : "Optional"}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between px-1 pt-2 rule-t">
            <Link href="/faq" className="inline-flex items-center gap-1.5 text-xs text-[#647B95] hover:text-[#142D4E]">
              <HelpCircle className="h-3.5 w-3.5" /> Help &amp; FAQ
            </Link>
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#E05252] hover:underline cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            ) : (
              <Link href="/contact" className="text-xs font-medium text-[#2878F0] hover:underline">
                Contact
              </Link>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
