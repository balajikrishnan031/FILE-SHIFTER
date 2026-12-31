"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { AlertTriangle, Eye, EyeOff, Info } from "lucide-react";

interface AuthFormProps {
  defaultMode?: "login" | "register";
  redirectTo?: string;
}

// Show seeded dev quick-fill buttons ONLY outside production builds
const SHOW_DEV_QUICKFILL = process.env.NODE_ENV !== "production";

export const AuthForm: React.FC<AuthFormProps> = ({
  defaultMode = "login",
  redirectTo = "/dashboard",
}) => {
  const { login, register } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "register" | "forgot">(defaultMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (mode === "register" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const user =
        mode === "login"
          ? await login(email, password)
          : await register(name, email, password);
      router.push(user.role === "admin" && redirectTo === "/dashboard" ? "/admin" : redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (target: "user" | "admin") => {
    setMode("login");
    setError("");
    if (target === "admin") {
      setEmail("admin@shifter.app");
      setPassword("Admin@1234");
    } else {
      setEmail("demo@shifter.app");
      setPassword("Demo@1234");
    }
  };

  return (
    <div className="surface-solid rounded-2xl p-6 sm:p-8 w-full max-w-[430px] mx-auto">
      <div className="flex flex-col gap-5">
        {mode !== "forgot" && (
          <div className="grid grid-cols-2 rounded-xl bg-[#EAF4FF] p-1 border border-[#DCE9F5]">
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => { setMode(tab); setError(""); }}
                className={`rounded-lg py-2 text-sm font-semibold transition-all cursor-pointer ${
                  mode === tab
                    ? "bg-white text-[#142D4E] shadow-sm"
                    : "text-[#647B95] hover:text-[#142D4E]"
                }`}
              >
                {tab === "login" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>
        )}

        {mode === "forgot" ? (
          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-bold text-[#142D4E]">Password recovery</h2>
            <div className="rounded-xl bg-[#EAF4FF] border border-[#DCE9F5] p-4 flex items-start gap-2.5 text-xs text-[#647B95] leading-relaxed">
              <Info className="h-4 w-4 shrink-0 text-[#2878F0] mt-0.5" />
              <p>
                Email-based password reset is not enabled on this local deployment yet (no SMTP provider configured). For local development, reset or create a fresh account directly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="text-sm font-semibold text-[#2878F0] hover:underline self-start cursor-pointer"
            >
              &larr; Back to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" && (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#142D4E]">Full Name</span>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Balaji Kumar"
                  className="ui-input rounded-xl px-3.5 py-2.5 text-sm"
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#142D4E]">Email Address</span>
              <input
                id="auth-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="ui-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#142D4E]">Password</span>
              <div className="relative">
                <input
                  id="auth-password"
                  name="password"
                  type={showPwd ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="ui-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? "Hide password" : "Show password"}
                  className="absolute right-3 top-2.5 text-[#94A6B8] hover:text-[#142D4E] cursor-pointer"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {mode === "register" && (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#142D4E]">Confirm Password</span>
                <input
                  id="auth-confirm-password"
                  name="confirmPassword"
                  type={showPwd ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  className="ui-input rounded-xl px-3.5 py-2.5 text-sm"
                />
              </label>
            )}

            {mode === "login" && (
              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[#647B95] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#2878F0] rounded"
                  />
                  Remember me
                </label>
                <Link
                  href="/forgot-password"
                  className="font-medium text-[#2878F0] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-[#E05252]/25 bg-[#E05252]/8 px-3.5 py-2.5 text-xs text-[#E05252]">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <MagneticButton type="submit" disabled={submitting} className="w-full !py-3 mt-1">
              {submitting ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </MagneticButton>
          </form>
        )}

        {SHOW_DEV_QUICKFILL && mode !== "forgot" && (
          <div className="rule-t pt-4 flex flex-col gap-2">
            <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#94A6B8] text-center">
              Development Quick Fill Only
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickFill("user")}
                className="rounded-xl border border-[#DCE9F5] bg-[#F4F9FF] hover:bg-[#EAF4FF] py-2 text-xs font-semibold text-[#142D4E] cursor-pointer transition-colors"
              >
                Demo User
              </button>
              <button
                type="button"
                onClick={() => quickFill("admin")}
                className="rounded-xl border border-[#DCE9F5] bg-[#DCEEFF]/35 hover:bg-[#DCEEFF]/60 py-2 text-xs font-semibold text-[#142D4E] cursor-pointer transition-colors"
              >
                Demo Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
