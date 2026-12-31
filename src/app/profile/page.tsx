"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { formatBytes } from "@/shared/format";
import { CheckCircle2, AlertTriangle, Shield } from "lucide-react";

export default function ProfilePage() {
  const { user, loading, updateProfile } = useAuth();
  const router = useRouter();

  const [name, setName] = useState<string | null>(null);
  const [defaultQuality, setDefaultQuality] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("shifter_reduced_motion") === "true";
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Real Change Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (reducedMotion) document.documentElement.setAttribute("data-reduced-motion", "true");
    else document.documentElement.removeAttribute("data-reduced-motion");
  }, [reducedMotion]);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  const effectiveName = name ?? user?.name ?? "";
  const effectiveQuality = defaultQuality ?? user?.defaultQuality ?? 80;

  const toggleReducedMotion = (next: boolean) => {
    setReducedMotion(next);
    localStorage.setItem("shifter_reduced_motion", String(next));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await updateProfile({ name: effectiveName, defaultQuality: effectiveQuality });
      setMsg({ type: "ok", text: "Preferences saved to database." });
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Failed to save." });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdSaving(true);
    setPwdMsg(null);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Password change failed.");
      setCurrentPassword("");
      setNewPassword("");
      setPwdMsg({ type: "ok", text: "Password updated successfully." });
    } catch (err) {
      setPwdMsg({ type: "err", text: err instanceof Error ? err.message : "Update failed." });
    } finally {
      setPwdSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <AppShell>
        <div className="py-24 text-center text-[#94A6B8] text-sm">Loading settings...</div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-3xl flex flex-col gap-8">
        <div className="pb-5 rule-b flex items-center gap-4">
          <img src={user.avatar} alt={user.name} className="h-14 w-14 rounded-full border border-[#DCE9F5] bg-[#EAF4FF]" />
          <div>
            <h1 className="text-2xl font-bold text-[#142D4E]">Profile &amp; Settings</h1>
            <p className="text-sm text-[#647B95]">
              {user.email} &middot; <span className="capitalize">{user.role}</span> &middot;{" "}
              <span className="font-mono-tech">{user.totalConversions}</span> shifts ({formatBytes(user.storageUsedBytes)})
            </p>
          </div>
        </div>

        {/* Personal + Preferences Form */}
        <form onSubmit={handleSave} className="flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-8 rule-b">
            <div className="md:col-span-4">
              <h2 className="text-sm font-bold text-[#142D4E]">Personal Information</h2>
              <p className="text-xs text-[#647B95] mt-1">Shown across your workspace and audit entries.</p>
            </div>
            <div className="md:col-span-8 flex flex-col gap-4 max-w-md">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#142D4E]">Display Name</span>
                <input
                  id="profile-name"
                  name="profile-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={effectiveName}
                  onChange={(e) => setName(e.target.value)}
                  className="ui-input rounded-xl px-3.5 py-2 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#142D4E]">Email Address</span>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="rounded-xl border border-[#DCE9F5] bg-[#EAF4FF]/60 px-3.5 py-2 text-sm text-[#94A6B8] cursor-not-allowed"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-8 rule-b">
            <div className="md:col-span-4">
              <h2 className="text-sm font-bold text-[#142D4E]">Preferences</h2>
              <p className="text-xs text-[#647B95] mt-1">Conversion defaults and motion accessibility.</p>
            </div>
            <div className="md:col-span-8 flex flex-col gap-5 max-w-md">
              <label className="flex flex-col gap-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#142D4E]">Default Compression Quality</span>
                  <span className="font-mono-tech text-[#2878F0]">{effectiveQuality}%</span>
                </div>
                <input
                  id="profile-quality"
                  type="range"
                  min={10}
                  max={100}
                  value={effectiveQuality}
                  onChange={(e) => setDefaultQuality(Number(e.target.value))}
                  className="accent-[#2878F0] cursor-pointer"
                />
              </label>

              <div className="flex items-center justify-between rounded-xl bg-white border border-[#DCE9F5] p-3.5">
                <div>
                  <p className="text-xs font-semibold text-[#142D4E]">Reduced Motion</p>
                  <p className="text-[11px] text-[#647B95]">Minimize animations and disable 3D canvas movement.</p>
                </div>
                <input
                  id="profile-reduced-motion"
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={(e) => toggleReducedMotion(e.target.checked)}
                  className="h-4 w-4 accent-[#2878F0] cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#F4F9FF] border border-[#DCE9F5] p-3.5 text-xs">
                <span className="font-semibold text-[#142D4E]">Appearance</span>
                <span className="font-mono-tech text-[#2878F0]">Sky Glass Experience (Light)</span>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <MagneticButton type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </MagneticButton>
                {msg && (
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${msg.type === "ok" ? "text-[#16A675]" : "text-[#E05252]"}`}>
                    {msg.type === "ok" ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                    {msg.text}
                  </span>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Real Change Password Form */}
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-8">
          <div className="md:col-span-4">
            <h2 className="text-sm font-bold text-[#142D4E] inline-flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-[#2878F0]" /> Security &amp; Password
            </h2>
            <p className="text-xs text-[#647B95] mt-1">
              Protected by crypto.scrypt hashing and signed HttpOnly cookies.
            </p>
          </div>
          <div className="md:col-span-8 flex flex-col gap-4 max-w-md">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#142D4E]">Current Password</span>
              <input
                id="current-password"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="ui-input rounded-xl px-3.5 py-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#142D4E]">New Password</span>
              <input
                id="new-password"
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="ui-input rounded-xl px-3.5 py-2 text-sm"
              />
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <MagneticButton type="submit" variant="secondary" disabled={pwdSaving}>
                {pwdSaving ? "Updating..." : "Update Password"}
              </MagneticButton>
              {pwdMsg && (
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${pwdMsg.type === "ok" ? "text-[#16A675]" : "text-[#E05252]"}`}>
                  {pwdMsg.type === "ok" ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                  {pwdMsg.text}
                </span>
              )}
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
