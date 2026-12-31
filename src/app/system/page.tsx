"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { formatBytes } from "@/shared/format";
import type { SystemHealth } from "@/shared/types";
import { RefreshCw } from "lucide-react";

const ENDPOINTS = [
  { method: "GET", path: "/api/health", auth: "Public", desc: "Live DB driver, FFmpeg status, disk cache, and counts" },
  { method: "GET", path: "/api/tools", auth: "Public", desc: "Shared converter catalog and runtime capabilities" },
  { method: "POST", path: "/api/auth/register", auth: "Public", desc: "Create user account with scrypt password hash" },
  { method: "POST", path: "/api/auth/login", auth: "Public", desc: "Verify credentials and set signed HttpOnly cookie" },
  { method: "POST", path: "/api/auth/logout", auth: "Public", desc: "Clear session cookie and record audit entry" },
  { method: "GET/PATCH", path: "/api/auth/me", auth: "User", desc: "Read or update profile and default quality" },
  { method: "POST", path: "/api/convert", auth: "Guest/User", desc: "Validate upload, convert, store metadata & metrics" },
  { method: "POST", path: "/api/convert/batch", auth: "Guest/User", desc: "Convert up to 15 files simultaneously into a single ZIP" },
  { method: "POST", path: "/api/pdf/studio", auth: "Guest/User", desc: "Merge, split, rotate, page-number, and images-to-PDF" },
  { method: "POST", path: "/api/inspect", auth: "Public", desc: "Hashes, magic bytes, EXIF/PDF/ZIP inspect & strip metadata" },
  { method: "POST", path: "/api/share", auth: "Guest/User", desc: "Create expiring share link + QR code for a converted file" },
  { method: "GET", path: "/api/share/[token]", auth: "Public", desc: "Verify expiry/limits and download shared file (?meta=1)" },
  { method: "GET", path: "/api/convert/download", auth: "Public", desc: "Path-safe file download or inline preview" },
  { method: "GET/DELETE", path: "/api/history", auth: "User", desc: "Fetch or clear conversion history for signed-in user" },
  { method: "DELETE", path: "/api/history/[id]", auth: "Owner/Admin", desc: "Remove single conversion record and disk file" },
  { method: "GET", path: "/api/admin/stats", auth: "Admin", desc: "Live DB aggregations, trends, and audit trail" },
  { method: "GET", path: "/api/admin/users", auth: "Admin", desc: "List sanitized user accounts" },
  { method: "POST", path: "/api/admin/cleanup", auth: "Admin", desc: "Clean expired or all temporary files on disk" },
];

export default function SystemPage() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = () => {
    setLoading(true);
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setHealth(d.health);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (active && d.success) setHealth(d.health);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell>
      <div className="flex flex-col gap-7 max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 rule-b">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#142D4E]">
              System health
            </h1>
            <p className="text-sm text-[#647B95] mt-1">
              Runtime status, active database adapter, and REST API reference.
            </p>
          </div>
          <button
            onClick={fetchHealth}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#142D4E]/12 bg-white hover:bg-[#F4F9FF] px-3 py-1.5 text-xs font-medium text-[#142D4E] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#94A6B8] ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        {health && (
          <div className="surface-solid rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#142D4E]/8">
            <div className="p-5">
              <p className="text-xs text-[#94A6B8]">Database</p>
              <p className="mt-1 text-lg font-semibold text-[#142D4E] inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#16A675]" />
                {health.dbDriver === "mongodb" ? "MongoDB" : "Local JSON"}
              </p>
              <p className="text-[11px] text-[#94A6B8] mt-0.5 tabular-nums">{health.totalUsers} users &middot; {health.totalConversions} shifts</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#94A6B8]">FFmpeg</p>
              <p className="mt-1 text-lg font-semibold text-[#142D4E] inline-flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${health.ffmpegAvailable ? "bg-[#16A675]" : "bg-[#E5A13A]"}`} />
                {health.ffmpegAvailable ? "Installed" : "Not installed"}
              </p>
              <p className="text-[11px] text-[#94A6B8] mt-0.5">Optional for media</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#94A6B8]">Temp disk</p>
              <p className="mt-1 text-lg font-semibold text-[#142D4E] tabular-nums">{formatBytes(health.tempDiskBytes)}</p>
              <p className="text-[11px] text-[#94A6B8] mt-0.5 tabular-nums">{health.tempFilesCount} files &middot; {health.fileTtlHours}h TTL</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#94A6B8]">Runtime</p>
              <p className="mt-1 text-lg font-semibold text-[#142D4E] tabular-nums">Node {health.nodeVersion}</p>
              <p className="text-[11px] text-[#94A6B8] mt-0.5 tabular-nums">{health.maxUploadSizeMb} MB max upload</p>
            </div>
          </div>
        )}

        <div id="api" className="surface-solid rounded-2xl overflow-hidden scroll-mt-24">
          <div className="px-5 py-3.5 rule-b bg-[#F8FBFF] text-sm font-semibold text-[#142D4E]">
            REST API reference
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="rule-b text-[#94A6B8] font-medium">
                  <th className="py-2.5 pl-5 pr-3">Method</th>
                  <th className="py-2.5 px-3">Endpoint</th>
                  <th className="py-2.5 px-3">Auth</th>
                  <th className="py-2.5 pl-3 pr-5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#142D4E]/6">
                {ENDPOINTS.map((ep) => (
                  <tr key={ep.path} className="hover:bg-[#F4F9FF]">
                    <td className="py-3 pl-5 pr-3 font-mono font-semibold text-[#2878F0] whitespace-nowrap">{ep.method}</td>
                    <td className="py-3 px-3 font-mono text-[#142D4E] whitespace-nowrap">{ep.path}</td>
                    <td className="py-3 px-3 text-[#94A6B8] whitespace-nowrap">{ep.auth}</td>
                    <td className="py-3 pl-3 pr-5 text-[#647B95]">{ep.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
