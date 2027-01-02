"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useAuth } from "@/context/AuthContext";
import {
  Mail,
  CheckCircle2,
  AlertTriangle,
  Info,
  HelpCircle,
} from "lucide-react";

export default function ContactPage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [subject, setSubject] = useState("General Support");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Failed to send message.");
      }
      setSuccessMsg(data.message);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 flex flex-col gap-5">
          <span className="surface-glass w-fit inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A47118]">
            <Mail className="h-3.5 w-3.5 text-[#C8922A]" /> Contact &amp; Feedback
          </span>
          <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#2B2118] leading-tight">
            Reach the{" "}
            <span className="font-editorial text-[#C8922A] font-normal">Shifto AI</span> team.
          </h1>
          <p className="text-sm text-[#6A5A49] leading-relaxed">
            Report a conversion issue, request a new file format, or share feedback on the workspace experience.
          </p>

          <div className="surface-muted rounded-2xl p-4 flex items-start gap-2.5 text-xs text-[#6A5A49] leading-relaxed">
            <Info className="h-4 w-4 shrink-0 text-[#C8922A] mt-0.5" />
            <p>
              Inquiries are validated, rate-limited, and logged directly to the server audit trail for administrator review. External email relay (SMTP) is not enabled in this local environment.
            </p>
          </div>

          <Link
            href="/faq"
            className="surface-solid rounded-xl p-4 flex items-center gap-3 text-sm font-semibold text-[#2B2118] hover:border-[#E6B84C] transition-colors"
          >
            <HelpCircle className="h-4 w-4 text-[#C8922A]" />
            Check the FAQ for quick answers &rarr;
          </Link>
        </div>

        <div className="lg:col-span-7 surface-solid rounded-2xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#2B2118]">Your Name</span>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="ui-input rounded-xl px-3.5 py-2.5 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#2B2118]">Email Address</span>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="ui-input rounded-xl px-3.5 py-2.5 text-sm"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#2B2118]">Topic</span>
              <select
                id="contact-subject"
                name="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="ui-input rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option value="General Support">General Support</option>
                <option value="Conversion Issue">Conversion Issue</option>
                <option value="Format Request">Format / Tool Request</option>
                <option value="Security Report">Security Report</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#2B2118]">Message</span>
              <textarea
                id="contact-message"
                name="message"
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you need help with (10–2,000 characters)..."
                className="ui-input rounded-xl px-3.5 py-2.5 text-sm resize-y"
              />
            </label>

            {error && (
              <div className="rounded-xl bg-[#C84646]/10 border border-[#C84646]/25 px-3.5 py-2.5 text-xs text-[#A33030] flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {successMsg && (
              <div className="rounded-xl bg-[#1E8A63]/10 border border-[#1E8A63]/25 px-3.5 py-3 text-xs text-[#166E4E] flex items-start gap-2 leading-relaxed">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <MagneticButton type="submit" disabled={submitting} className="w-full sm:w-fit mt-1">
              {submitting ? "Submitting..." : "Send Inquiry"}
            </MagneticButton>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
