"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { Modal } from "@/components/ui/Modal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { formatBytes, formatDuration } from "@/shared/format";
import type { AdminStats, PublicUser } from "@/shared/types";
import { RefreshCw, Trash2, CheckCircle2 } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from "recharts";

const COLORS = ["#C8922A", "#A47118", "#E6B84C", "#1E8A63", "#6A5A49", "#F6DC8A"];
type AdminTab = "overview" | "users" | "conversions" | "analytics" | "audit" | "storage";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [fetching, setFetching] = useState(true);
  const [cleanMsg, setCleanMsg] = useState("");
  const [confirmPurgeOpen, setConfirmPurgeOpen] = useState(false);

  const loadData = useCallback(async () => {
    setFetching(true);
    try {
      const [sRes, uRes] = await Promise.all([
        fetch("/api/admin/stats", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
      ]);
      const sData = await sRes.json();
      const uData = await uRes.json();
      if (sData.success) setStats(sData.stats);
      if (uData.success) setUsers(uData.users);
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push(user ? "/dashboard" : "/login");
      return;
    }
    if (user?.role !== "admin") return;
    let active = true;
    Promise.all([
      fetch("/api/admin/stats", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/admin/users", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([sData, uData]) => {
        if (!active) return;
        if (sData.success) setStats(sData.stats);
        if (uData.success) setUsers(uData.users);
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [user, loading, router]);

  const handleCleanup = async (mode: "expired" | "all") => {
    setConfirmPurgeOpen(false);
    setCleanMsg("Cleaning temporary storage...");
    const res = await fetch("/api/admin/cleanup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode }),
    });
    const data = await res.json();
    if (data.success) {
      setCleanMsg(`Removed ${data.removedCount} file(s), freed ${formatBytes(data.freedBytes)}.`);
      loadData();
    } else {
      setCleanMsg(data.error || "Cleanup failed.");
    }
  };

  if (loading || !user || user.role !== "admin") {
    return (
      <AppShell>
        <div className="py-24 text-center text-[#94826D] text-sm">Verifying admin access...</div>
      </AppShell>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Users" },
    { id: "conversions", label: "Conversions" },
    { id: "analytics", label: "Analytics" },
    { id: "audit", label: "Audit Logs" },
    { id: "storage", label: "Storage" },
  ];

  return (
    <AppShell>
      <div className="flex flex-col gap-6 max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 rule-b">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#2B2118]">Admin Command Center</h1>
            <p className="text-sm text-[#6A5A49] mt-1">
              Real database analytics, user records, audit logs, and storage management.
            </p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8DBC6] bg-white hover:bg-[#FBF7F0] px-3.5 py-2 text-xs font-semibold text-[#2B2118] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#C8922A] ${fetching ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        {/* Admin View Tabs (Screens #25–30) */}
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#F5ECE0] p-1 border border-[#E8DBC6] w-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                tab === t.id ? "bg-white text-[#C8922A] shadow-sm" : "text-[#6A5A49] hover:text-[#2B2118]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {cleanMsg && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#1E8A63]/25 bg-[#1E8A63]/10 px-4 py-2 text-xs font-medium text-[#166E4E] w-fit">
            <CheckCircle2 className="h-4 w-4" /> {cleanMsg}
          </div>
        )}

        {stats && (
          <>
            {(tab === "overview" || tab === "analytics") && (
              <div className="surface-solid rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E8DBC6]">
                <div className="p-5">
                  <p className="text-xs text-[#94826D]">Total Conversions</p>
                  <p className="mt-1 text-2xl font-bold text-[#2B2118] tabular-nums">{stats.totalConversions}</p>
                  <p className="text-[11px] text-[#6A5A49] mt-0.5 tabular-nums">{stats.guestConversions} guest</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#94826D]">Users</p>
                  <p className="mt-1 text-2xl font-bold text-[#2B2118] tabular-nums">{stats.totalUsers}</p>
                  <p className="text-[11px] text-[#6A5A49] mt-0.5 tabular-nums">{stats.adminUsers} admin</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#94826D]">Temp Disk</p>
                  <p className="mt-1 text-2xl font-bold text-[#2B2118] tabular-nums">{formatBytes(stats.tempDiskBytes)}</p>
                  <p className="text-[11px] text-[#6A5A49] mt-0.5 tabular-nums">{stats.tempFilesCount} files</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#94826D]">Avg Speed</p>
                  <p className="mt-1 text-2xl font-bold text-[#2B2118] tabular-nums">{formatDuration(stats.avgDurationMs)}</p>
                  <p className="text-[11px] text-[#1E8A63] mt-0.5 tabular-nums">Saved {formatBytes(stats.totalBytesSaved)}</p>
                </div>
              </div>
            )}

            {(tab === "overview" || tab === "analytics") && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="surface-solid rounded-2xl p-5">
                  <h2 className="text-sm font-bold text-[#2B2118] mb-4">7-Day Activity</h2>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stats.dailyTrends}>
                        <defs>
                          <linearGradient id="bpArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#C8922A" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="#F6DC8A" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8DBC6" vertical={false} />
                        <XAxis dataKey="date" stroke="#94826D" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis allowDecimals={false} stroke="#94826D" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #E8DBC6", borderRadius: "10px", fontSize: "12px" }} />
                        <Area type="monotone" dataKey="conversions" stroke="#C8922A" strokeWidth={2} fill="url(#bpArea)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="surface-solid rounded-2xl p-5">
                  <h2 className="text-sm font-bold text-[#2B2118] mb-4">Top Formats</h2>
                  {stats.formatStats.length === 0 ? (
                    <div className="h-56 flex items-center justify-center text-xs text-[#94826D]">No conversions yet.</div>
                  ) : (
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats.formatStats} layout="vertical" margin={{ left: 16 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E8DBC6" horizontal={false} />
                          <XAxis type="number" allowDecimals={false} stroke="#94826D" fontSize={11} tickLine={false} axisLine={false} />
                          <YAxis dataKey="name" type="category" width={92} stroke="#6A5A49" fontSize={11} tickLine={false} axisLine={false} />
                          <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #E8DBC6", borderRadius: "10px", fontSize: "12px" }} />
                          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
                            {stats.formatStats.map((_, i) => (
                              <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>
            )}

            {(tab === "overview" || tab === "users") && (
              <div className="surface-solid rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 rule-b bg-[#FBF7F0] text-sm font-bold text-[#2B2118]">
                  User Management ({users.length})
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="rule-b text-[#94826D] font-semibold uppercase tracking-wider text-[10px]">
                        <th className="py-2.5 pl-5 pr-3">Name</th>
                        <th className="py-2.5 px-3">Email</th>
                        <th className="py-2.5 px-3">Role</th>
                        <th className="py-2.5 px-3">Joined</th>
                        <th className="py-2.5 pl-3 pr-5 text-right">Shifts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DBC6]">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-[#FBF7F0]/60">
                          <td className="py-3 pl-5 pr-3 font-semibold text-[#2B2118]">{u.name}</td>
                          <td className="py-3 px-3 text-[#6A5A49]">{u.email}</td>
                          <td className="py-3 px-3 capitalize font-medium text-[#C8922A]">{u.role}</td>
                          <td className="py-3 px-3 text-[#94826D] tabular-nums">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="py-3 pl-3 pr-5 text-right font-mono-tech text-[#2B2118]">{u.totalConversions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "conversions" && (
              <div className="surface-solid rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 rule-b bg-[#FBF7F0] text-sm font-bold text-[#2B2118]">
                  Recent Conversions
                </div>
                <div className="divide-y divide-[#E8DBC6]">
                  {stats.recentConversions.length === 0 ? (
                    <p className="p-8 text-center text-xs text-[#94826D]">No conversions recorded yet.</p>
                  ) : (
                    stats.recentConversions.map((c) => (
                      <div key={c.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#2B2118] truncate">{c.originalName}</p>
                          <p className="font-mono-tech text-[#6A5A49] mt-0.5 uppercase">
                            {c.fromFormat} &rarr; {c.toFormat} &middot; {c.engine}
                          </p>
                        </div>
                        <span className="font-mono-tech text-[#94826D] shrink-0">{formatDuration(c.durationMs)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {(tab === "overview" || tab === "audit") && (
              <div className="surface-solid rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 rule-b bg-[#FBF7F0] text-sm font-bold text-[#2B2118]">
                  Audit Logs
                </div>
                <div className="divide-y divide-[#E8DBC6] max-h-80 overflow-y-auto">
                  {stats.recentLogs.map((log) => (
                    <div key={log.id} className="px-5 py-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="font-mono-tech font-semibold text-[#C8922A]">{log.action}</span>
                        <span className="text-[#94826D] tabular-nums">{new Date(log.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-[#2B2118] mt-0.5">{log.details}</p>
                      <p className="text-[#94826D] text-[11px]">{log.actorEmail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "storage" && (
              <div className="surface-solid rounded-2xl p-6 flex flex-col gap-5">
                <div>
                  <h2 className="text-base font-bold text-[#2B2118]">Storage Management</h2>
                  <p className="text-xs text-[#6A5A49] mt-1">
                    Currently storing <strong className="text-[#2B2118]">{stats.tempFilesCount}</strong> temporary file(s) using{" "}
                    <strong className="text-[#2B2118] font-mono-tech">{formatBytes(stats.tempDiskBytes)}</strong>.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <MagneticButton variant="secondary" onClick={() => handleCleanup("expired")}>
                    <Trash2 className="h-4 w-4 text-[#D48A1E]" /> Clean Expired Files
                  </MagneticButton>
                  <MagneticButton variant="danger" onClick={() => setConfirmPurgeOpen(true)}>
                    <Trash2 className="h-4 w-4" /> Purge All Temp Files
                  </MagneticButton>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal
        open={confirmPurgeOpen}
        onClose={() => setConfirmPurgeOpen(false)}
        title="Purge all temporary files?"
        description="Every converted file currently stored in uploads/temp will be permanently deleted from disk."
        footer={
          <>
            <MagneticButton variant="secondary" onClick={() => setConfirmPurgeOpen(false)} className="!py-2 !text-xs">
              Cancel
            </MagneticButton>
            <MagneticButton variant="danger" onClick={() => handleCleanup("all")} className="!py-2 !text-xs">
              Purge Temp Disk
            </MagneticButton>
          </>
        }
      />
    </AppShell>
  );
}
