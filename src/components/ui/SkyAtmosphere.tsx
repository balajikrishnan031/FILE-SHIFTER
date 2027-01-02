"use client";

import React from "react";

/**
 * Warm Light Sandal, Soft Yellow & Frosted Golden Glass Atmosphere.
 * Pure CSS GPU-friendly layers — smooth even on Intel i3 / 8GB RAM laptops.
 */
export const SkyAtmosphere: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      style={{
        background:
          "linear-gradient(165deg, #FDF9F2 0%, #F7EFE0 38%, #FBF6EC 72%, #FFFDF8 100%)",
      }}
    >
      {/* Left warm golden atmospheric wash */}
      <div
        className="sandal-glow-a absolute -top-28 -left-32 h-[540px] w-[540px] rounded-full blur-[95px] opacity-80"
        style={{
          background:
            "radial-gradient(circle at 42% 42%, rgba(246, 220, 138, 0.72) 0%, rgba(235, 200, 120, 0.34) 48%, transparent 76%)",
        }}
      />

      {/* Right champagne sandal wash */}
      <div
        className="sandal-glow-b absolute top-16 -right-36 h-[560px] w-[560px] rounded-full blur-[105px] opacity-75"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(230, 184, 76, 0.44) 0%, rgba(243, 232, 212, 0.65) 50%, transparent 78%)",
        }}
      />

      {/* Lower soft sandal cream glow */}
      <div
        className="sandal-glow-a absolute -bottom-36 left-1/3 h-[520px] w-[620px] rounded-full blur-[110px] opacity-70"
        style={{
          background:
            "radial-gradient(circle, rgba(246, 220, 138, 0.5) 0%, rgba(243, 232, 212, 0.42) 55%, transparent 80%)",
        }}
      />

      {/* Subtle architectural golden glass shards on left & right sides */}
      <div
        className="gold-shard hidden lg:block absolute top-[26%] left-[3%] h-32 w-24 rounded-3xl"
        style={{
          ["--r" as string]: "-14deg",
          background:
            "linear-gradient(145deg, rgba(255,253,245,0.72), rgba(246,220,138,0.22))",
          border: "1px solid rgba(255,250,234,0.9)",
          boxShadow: "0 18px 40px -18px rgba(164,113,24,0.2)",
          backdropFilter: "blur(8px)",
        }}
      />
      <div
        className="gold-shard hidden lg:block absolute top-[56%] left-[5%] h-14 w-14 rounded-full"
        style={{
          animationDelay: "2s",
          ["--r" as string]: "0deg",
          background:
            "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.92), rgba(230,184,76,0.34) 60%, rgba(200,146,42,0.12) 100%)",
          border: "1px solid rgba(255,250,234,0.9)",
          boxShadow: "0 14px 28px -12px rgba(164,113,24,0.2)",
        }}
      />
      <div
        className="gold-shard hidden lg:block absolute top-[32%] right-[3.5%] h-36 w-24 rounded-3xl"
        style={{
          animationDelay: "1.4s",
          ["--r" as string]: "16deg",
          background:
            "linear-gradient(155deg, rgba(255,253,245,0.74), rgba(230,184,76,0.22))",
          border: "1px solid rgba(255,250,234,0.9)",
          boxShadow: "0 20px 44px -18px rgba(164,113,24,0.22)",
          backdropFilter: "blur(8px)",
        }}
      />
      <div
        className="gold-shard hidden lg:block absolute bottom-[22%] right-[6%] h-16 w-16 rounded-full"
        style={{
          animationDelay: "3.1s",
          ["--r" as string]: "0deg",
          background:
            "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95), rgba(246,220,138,0.42) 60%, rgba(200,146,42,0.14) 100%)",
          border: "1px solid rgba(255,250,234,0.9)",
        }}
      />

      {/* Whisper-light golden bokeh particles (pure CSS, zero JS loop) */}
      {[
        { top: "18%", left: "14%", size: 8, delay: "0s", dur: "11s" },
        { top: "42%", left: "8%", size: 6, delay: "1.8s", dur: "14s" },
        { top: "70%", left: "18%", size: 10, delay: "3.2s", dur: "16s" },
        { top: "24%", right: "16%", size: 7, delay: "0.9s", dur: "13s" },
        { top: "52%", right: "11%", size: 11, delay: "2.4s", dur: "15s" },
        { top: "78%", right: "22%", size: 7, delay: "4s", dur: "12s" },
      ].map((p, idx) => (
        <span
          key={idx}
          className="gold-bokeh hidden sm:block absolute rounded-full"
          style={{
            top: p.top,
            left: p.left,
            right: p.right,
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
            ["--d" as string]: p.dur,
            background: "radial-gradient(circle, rgba(255,252,235,0.95) 0%, rgba(230,184,76,0.5) 60%, transparent 100%)",
          }}
        />
      ))}

      {/* Whisper-light golden drafting grid */}
      <div
        className="absolute inset-x-0 top-0 h-[600px] opacity-45"
        style={{
          backgroundImage:
            "linear-gradient(rgba(164, 113, 24, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(164, 113, 24, 0.045) 1px, transparent 1px)",
          backgroundSize: "58px 58px",
          maskImage: "radial-gradient(ellipse 75% 80% at 50% 10%, #000 18%, transparent 82%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 80% at 50% 10%, #000 18%, transparent 82%)",
        }}
      />
    </div>
  );
};
