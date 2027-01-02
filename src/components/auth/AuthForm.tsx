"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { MagneticButton } from "@/components/ui/MagneticButton";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Mail,
  ShieldCheck,
  KeyRound,
} from "lucide-react";

interface AuthFormProps {
  defaultMode?: "login" | "register";
  redirectTo?: string;
}

type RegisterStep = "identity" | "otp" | "password";

export const AuthForm: React.FC<AuthFormProps> = ({
  defaultMode = "login",
  redirectTo = "/dashboard",
}) => {
  const { login, setSessionUser } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "register">(defaultMode);
  const [step, setStep] = useState<RegisterStep>("identity");

  // Shared / Login state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  // OTP state
  const [otp, setOtp] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [devOtpHint, setDevOtpHint] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setStep("identity");
    setError("");
    setInfoMsg("");
    setDevOtpHint("");
    setOtp("");
    setVerificationToken("");
    setPassword("");
    setConfirmPassword("");
  };

  // Sign In (existing users)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      router.push(redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  // Step 1: Name + Email -> Send 6-digit OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError("");
    setInfoMsg("");
    setDevOtpHint("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not send verification code.");
      }
      setStep("otp");
      setInfoMsg(data.message || `Verification code sent to ${email}.`);
      if (data.devOtp) {
        setDevOtpHint(String(data.devOtp));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2: Verify 6-digit OTP -> Unlock Set Password
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Invalid verification code.");
      }
      setVerificationToken(data.verificationToken);
      setStep("password");
      setInfoMsg("Email verified! Now create your password.");
      setDevOtpHint("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setSubmitting(false);
    }
  };

  // Step 3: Set Password + Confirm -> Create account & sign in
  const handleCompleteSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verificationToken, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not create account.");
      }
      setSessionUser(data.user);
      router.push(redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Account creation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const stepIndex = step === "identity" ? 1 : step === "otp" ? 2 : 3;

  return (
    <div className="surface-solid rounded-2xl p-6 sm:p-8 w-full max-w-[440px] mx-auto">
      <div className="flex flex-col gap-5">
        {/* Mode tabs */}
        <div className="grid grid-cols-2 rounded-xl bg-[#F5ECE0] p-1 border border-[#E8DBC6]">
          {(["login", "register"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => switchMode(tab)}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                mode === tab
                  ? "bg-white text-[#2B2118] shadow-sm"
                  : "text-[#6A5A49] hover:text-[#2B2118]"
              }`}
            >
              {tab === "login" ? "Sign In" : "Get Started"}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {mode === "login" ? (
            <motion.form
              key="login-form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleLogin}
              className="flex flex-col gap-4"
            >
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#2B2118]">Email address</span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="ui-input rounded-xl px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#2B2118]">Password</span>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPwd ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="ui-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? "Hide password" : "Show password"}
                    className="absolute right-3 top-2.5 text-[#756553] hover:text-[#2B2118] cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <div className="flex items-center justify-end text-xs">
                <Link href="/forgot-password" className="font-medium text-[#845910] hover:underline">
                  Forgot password?
                </Link>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-[#C84646]/25 bg-[#C84646]/8 px-3.5 py-2.5 text-xs text-[#A33030]">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <MagneticButton type="submit" disabled={submitting} className="w-full !py-3 mt-1">
                {submitting ? "Signing in..." : "Sign In"}
              </MagneticButton>
            </motion.form>
          ) : (
            <motion.div
              key={`reg-${step}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-4"
            >
              {/* 3-Step Indicator */}
              <div className="flex items-center justify-between gap-2 pb-3 rule-b text-[11px] font-semibold">
                {[
                  { n: 1, label: "Details" },
                  { n: 2, label: "Email OTP" },
                  { n: 3, label: "Password" },
                ].map((s) => (
                  <div
                    key={s.n}
                    className={`flex items-center gap-1.5 ${
                      stepIndex === s.n
                        ? "text-[#845910]"
                        : stepIndex > s.n
                        ? "text-[#166E4E]"
                        : "text-[#756553]"
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full inline-flex items-center justify-center text-[10px] ${
                        stepIndex === s.n
                          ? "bg-[#A47118] text-white"
                          : stepIndex > s.n
                          ? "bg-[#1E8A63] text-white"
                          : "bg-[#F5ECE0] text-[#756553]"
                      }`}
                    >
                      {stepIndex > s.n ? <CheckCircle2 className="h-3 w-3" /> : s.n}
                    </span>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>

              {infoMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-[#1E8A63]/25 bg-[#1E8A63]/8 px-3.5 py-2.5 text-xs text-[#166E4E] leading-relaxed">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {devOtpHint && (
                <div className="flex items-start gap-2 rounded-xl border border-[#E6B84C]/60 bg-[#F6DC8A]/30 px-3.5 py-2.5 text-xs text-[#2B2118] leading-relaxed">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#A47118]" />
                  <span>
                    Local dev OTP (SMTP not set yet):{" "}
                    <strong className="font-mono-tech tracking-widest text-[#845910]">{devOtpHint}</strong>
                  </span>
                </div>
              )}

              {step === "identity" && (
                <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#2B2118]">Full name</span>
                    <input
                      id="reg-name"
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="ui-input rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#2B2118]">Email address</span>
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="ui-input rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  {error && (
                    <div className="flex items-start gap-2 rounded-xl border border-[#C84646]/25 bg-[#C84646]/8 px-3.5 py-2.5 text-xs text-[#A33030]">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <MagneticButton type="submit" disabled={submitting} className="w-full !py-3 mt-1">
                    {submitting ? "Sending code..." : "Get Started"} <ArrowRight className="h-4 w-4" />
                  </MagneticButton>
                </form>
              )}

              {step === "otp" && (
                <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
                  <div className="rounded-xl bg-[#FDF9F2] border border-[#E8DBC6] p-3 flex items-center gap-2.5 text-xs text-[#6A5A49]">
                    <Mail className="h-4 w-4 text-[#A47118] shrink-0" />
                    <span className="truncate">
                      Code sent to <strong className="text-[#2B2118]">{email}</strong>
                    </span>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#2B2118]">6-digit verification code</span>
                    <input
                      id="reg-otp"
                      name="otp"
                      type="text"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="000000"
                      className="ui-input rounded-xl px-4 py-3 text-center font-mono-tech text-2xl font-bold tracking-[0.4em]"
                    />
                  </label>

                  {error && (
                    <div className="flex items-start gap-2 rounded-xl border border-[#C84646]/25 bg-[#C84646]/8 px-3.5 py-2.5 text-xs text-[#A33030]">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <MagneticButton type="submit" disabled={submitting || otp.length !== 6} className="w-full !py-3">
                    {submitting ? "Verifying..." : "Verify Code"} <ShieldCheck className="h-4 w-4" />
                  </MagneticButton>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => { setStep("identity"); setError(""); setInfoMsg(""); }}
                      className="inline-flex items-center gap-1 text-[#6A5A49] hover:text-[#2B2118] cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Change email
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleSendOtp()}
                      className="font-semibold text-[#845910] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      Resend code
                    </button>
                  </div>
                </form>
              )}

              {step === "password" && (
                <form onSubmit={handleCompleteSignup} className="flex flex-col gap-4">
                  <div className="rounded-xl bg-[#FDF9F2] border border-[#E8DBC6] p-3 flex items-center gap-2.5 text-xs text-[#166E4E]">
                    <KeyRound className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      Verified: <strong>{name}</strong> ({email})
                    </span>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#2B2118]">Set password</span>
                    <div className="relative">
                      <input
                        id="reg-password"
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
                        className="absolute right-3 top-2.5 text-[#756553] hover:text-[#2B2118] cursor-pointer"
                      >
                        {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#2B2118]">Confirm password</span>
                    <input
                      id="reg-confirm-password"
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

                  {error && (
                    <div className="flex items-start gap-2 rounded-xl border border-[#C84646]/25 bg-[#C84646]/8 px-3.5 py-2.5 text-xs text-[#A33030]">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <MagneticButton type="submit" disabled={submitting} className="w-full !py-3 mt-1">
                    {submitting ? "Creating account..." : "Confirm & Open Workspace"}
                  </MagneticButton>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
