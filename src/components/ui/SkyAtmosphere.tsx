"use client";

import React from "react";

/**
 * Sky Glass Experience Atmosphere — Light Blue, Cyan, Soft Lavender & Frosted White Glass.
 * Pure CSS GPU-friendly layers optimized for low-end laptops and mobile devices.
 */
export const SkyAtmosphere: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      style={{
        background:
          "linear-gradient(165deg, #F8FBFF 0%, #EEF6FF 38%, #F4F9FF 72%, #FFFFFF 100%)",
      }}
    >
      {/* Left soft sky-blue atmospheric wash */}
      <div
        className="sky-glow-a absolute -top-28 -left-32 h-[540px] w-[540px] rounded-full blur-[95px] opacity-80"
        style={{
          background:
            "radial-gradient(circle at 42% 42%, rgba(185, 233, 255, 0.82) 0%, rgba(103, 188, 255, 0.28) 48%, transparent 76%)",
        }}
      />

      {/* Right soft lavender & cyan wash */}
      <div
        className="sky-glow-b absolute top-16 -right-36 h-[560px] w-[560px] rounded-full blur-[105px] opacity-75"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(220, 216, 255, 0.62) 0%, rgba(185, 233, 255, 0.45) 50%, transparent 78%)",
        }}
      />

      {/* Lower pale blue mist */}
      <div
        className="sky-glow-a absolute -bottom-36 left-1/3 h-[520px] w-[620px] rounded-full blur-[110px] opacity-70"
        style={{
          background:
            "radial-gradient(circle, rgba(185, 233, 255, 0.56) 0%, rgba(220, 216, 255, 0.34) 55%, transparent 80%)",
        }}
      />

      {/* Subtle architectural frosted glass accents on left & right */}
      <div
        className="glass-shard hidden lg:block absolute top-[26%] left-[3%] h-32 w-24 rounded-3xl"
        style={{
          ["--r" as string]: "-14deg",
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.76), rgba(185,233,255,0.22))",
          border: "1px solid rgba(255,255,255,0.92)",
          boxShadow: "0 18px 40px -18px rgba(40,120,240,0.18)",
          backdropFilter: "blur(8px)",
        }}
      />
      <div
        className="glass-shard hidden lg:block absolute top-[56%] left-[5%] h-14 w-14 rounded-full"
        style={{
          animationDelay: "2s",
          ["--r" as string]: "0deg",
          background:
            "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95), rgba(103,188,255,0.34) 60%, rgba(40,120,240,0.12) 100%)",
          border: "1px solid rgba(255,255,255,0.92)",
          boxShadow: "0 14px 28px -12px rgba(40,120,240,0.18)",
        }}
      />
      <div
        className="glass-shard hidden lg:block absolute top-[32%] right-[3.5%] h-36 w-24 rounded-3xl"
        style={{
          animationDelay: "1.4s",
          ["--r" as string]: "16deg",
          background:
            "linear-gradient(155deg, rgba(255,255,255,0.78), rgba(220,216,255,0.28))",
          border: "1px solid rgba(255,255,255,0.92)",
          boxShadow: "0 20px 44px -18px rgba(40,120,240,0.18)",
          backdropFilter: "blur(8px)",
        }}
      />
      <div
        className="glass-shard hidden lg:block absolute bottom-[22%] right-[6%] h-16 w-16 rounded-full"
        style={{
          animationDelay: "3.1s",
          ["--r" as string]: "0deg",
          background:
            "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.96), rgba(185,233,255,0.48) 60%, rgba(40,120,240,0.14) 100%)",
          border: "1px solid rgba(255,255,255,0.92)",
        }}
      />

      {/* Whisper-light precision grid */}
      <div
        className="absolute inset-x-0 top-0 h-[620px] opacity-50"
        style={{
          backgroundImage:
            "linear-gradient(rgba(40, 120, 240, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(40, 120, 240, 0.045) 1px, transparent 1px)",
          backgroundSize: "58px 58px",
          maskImage: "radial-gradient(ellipse 75% 80% at 50% 10%, #000 18%, transparent 82%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 80% at 50% 10%, #000 18%, transparent 82%)",
        }}
      />
    </div>
  );
};
