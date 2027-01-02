"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Code2, Copy, Check } from "lucide-react";

type DevTab = "json" | "base64" | "csv" | "jwt" | "hash";

export default function DevToolsPage() {
  const [tab, setTab] = useState<DevTab>("json");
  const [input, setInput] = useState('{\n  "product": "Shifto AI",\n  "theme": "Golden Sandal Glass",\n  "tools": 47\n}');
  const [output, setOutput] = useState("");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);

  const copyOut = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const runAction = async (mode: string) => {
    setErr("");
    try {
      if (tab === "json") {
        const parsed = JSON.parse(input);
        setOutput(mode === "minify" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2));
      } else if (tab === "base64") {
        if (mode === "encode") setOutput(btoa(unescape(encodeURIComponent(input))));
        else setOutput(decodeURIComponent(escape(atob(input.trim()))));
      } else if (tab === "csv") {
        if (mode === "csv2json") {
          const lines = input.trim().split(/\r?\n/);
          if (lines.length < 2) throw new Error("Provide a header row and at least one data row.");
          const headers = lines[0].split(",").map((h) => h.trim());
          const rows = lines.slice(1).map((line) => {
            const cols = line.split(",").map((c) => c.trim());
            return Object.fromEntries(headers.map((h, i) => [h, cols[i] ?? ""]));
          });
          setOutput(JSON.stringify(rows, null, 2));
        } else {
          const arr = JSON.parse(input) as Record<string, unknown>[];
          if (!Array.isArray(arr) || arr.length === 0) throw new Error("Provide a non-empty JSON array.");
          const headers = Object.keys(arr[0]);
          const csv = [
            headers.join(","),
            ...arr.map((row) => headers.map((h) => String(row[h] ?? "").replace(/,/g, " ")).join(",")),
          ].join("\n");
          setOutput(csv);
        }
      } else if (tab === "jwt") {
        const parts = input.trim().split(".");
        if (parts.length < 2) throw new Error("Paste a valid 3-part JWT token.");
        const decode = (s: string) =>
          JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")));
        setOutput(JSON.stringify({ header: decode(parts[0]), payload: decode(parts[1]) }, null, 2));
      } else if (tab === "hash") {
        const algo = mode === "sha512" ? "SHA-512" : "SHA-256";
        const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(input));
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        setOutput(`${algo}:\n${hex}`);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Invalid input.");
    }
  };

  const tabs: { id: DevTab; label: string; sample: string }[] = [
    { id: "json", label: "JSON Format", sample: '{"product":"Shifto AI","tools":47}' },
    { id: "base64", label: "Base64", sample: "Hello Shifto AI Golden Studio" },
    { id: "csv", label: "CSV ↔ JSON", sample: "name,format,ready\nPDF to DOCX,docx,true\nJPG to PNG,png,true" },
    { id: "jwt", label: "JWT Decoder", sample: "eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoiYmFsYWppIiwicm9sZSI6ImFkbWluIn0.sig" },
    { id: "hash", label: "SHA Hasher", sample: "verify-this-payload" },
  ];

  return (
    <AppShell>
      <div className="flex flex-col gap-6 max-w-5xl">
        <div className="pb-5 rule-b">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#C8922A] mb-1">
            Client-Side Zero-Upload Studio
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#2B2118] flex items-center gap-2.5">
            <Code2 className="h-7 w-7 text-[#C8922A]" /> Developer Utilities
          </h1>
          <p className="text-sm text-[#6A5A49] mt-1">
            Instant browser-only utilities — your data never leaves your device.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#F5ECE0] p-1 border border-[#E8DBC6] w-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setInput(t.sample);
                setOutput("");
                setErr("");
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                tab === t.id ? "bg-white text-[#A47118] shadow-sm" : "text-[#6A5A49] hover:text-[#2B2118]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="surface-solid rounded-2xl p-5 flex flex-col gap-3">
            <span className="text-xs font-bold text-[#2B2118]">Input</span>
            <textarea
              id="dev-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={11}
              className="ui-input rounded-xl p-3.5 text-xs font-mono-tech resize-y"
            />
            <div className="flex flex-wrap gap-2">
              {tab === "json" && (
                <>
                  <MagneticButton onClick={() => runAction("format")} className="!py-2 !text-xs">Beautify JSON</MagneticButton>
                  <MagneticButton variant="secondary" onClick={() => runAction("minify")} className="!py-2 !text-xs">Minify</MagneticButton>
                </>
              )}
              {tab === "base64" && (
                <>
                  <MagneticButton onClick={() => runAction("encode")} className="!py-2 !text-xs">Encode Base64</MagneticButton>
                  <MagneticButton variant="secondary" onClick={() => runAction("decode")} className="!py-2 !text-xs">Decode Base64</MagneticButton>
                </>
              )}
              {tab === "csv" && (
                <>
                  <MagneticButton onClick={() => runAction("csv2json")} className="!py-2 !text-xs">CSV → JSON</MagneticButton>
                  <MagneticButton variant="secondary" onClick={() => runAction("json2csv")} className="!py-2 !text-xs">JSON → CSV</MagneticButton>
                </>
              )}
              {tab === "jwt" && (
                <MagneticButton onClick={() => runAction("decode")} className="!py-2 !text-xs">Decode JWT</MagneticButton>
              )}
              {tab === "hash" && (
                <>
                  <MagneticButton onClick={() => runAction("sha256")} className="!py-2 !text-xs">SHA-256</MagneticButton>
                  <MagneticButton variant="secondary" onClick={() => runAction("sha512")} className="!py-2 !text-xs">SHA-512</MagneticButton>
                </>
              )}
            </div>
            {err && <p className="text-xs text-[#C84646]">{err}</p>}
          </div>

          <div className="surface-solid rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#2B2118]">Output</span>
              {output && (
                <button type="button" onClick={copyOut} className="inline-flex items-center gap-1 text-xs font-semibold text-[#C8922A] hover:underline cursor-pointer">
                  {copied ? <><Check className="h-3.5 w-3.5 text-[#1E8A63]" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
                </button>
              )}
            </div>
            <textarea
              readOnly
              value={output}
              placeholder="Result will appear here..."
              rows={11}
              className="rounded-xl border border-[#E8DBC6] bg-[#FBF7F0] p-3.5 text-xs font-mono-tech text-[#2B2118] resize-y focus:outline-none"
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
