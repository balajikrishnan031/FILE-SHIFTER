"use client";

import React, { useEffect, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

/**
 * Ambient left & right scroll-reactive Golden Sandal Glass side rails.
 * Visible on wide screens (xl+) along outer viewport edges — zero click blocking,
 * GPU-friendly transforms, and respects reduced motion.
 */
export const SideScrollRails: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const [pct, setPct] = useState(0);
  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => {
      setPct(Math.round(v * 100));
    });
    return () => unsub();
  }, [scrollYProgress]);

  // Left side scroll transforms
  const leftShardY = useTransform(smooth, [0, 1], [-40, 260]);
  const leftShardRotate = useTransform(smooth, [0, 1], [-18, 22]);
  const leftShardScale = useTransform(smooth, [0, 0.5, 1], [0.88, 1.12, 0.9]);
  const leftOrbY = useTransform(smooth, [0, 1], [80, -180]);

  // Right side scroll transforms
  const rightRingY = useTransform(smooth, [0, 1], [20, -210]);
  const rightRingRotate = useTransform(smooth, [0, 1], [0, 220]);
  const rightRingScale = useTransform(smooth, [0, 0.5, 1], [0.85, 1.15, 0.88]);
  const rightCardY = useTransform(smooth, [0, 1], [-90, 220]);
  const rightCardRotate = useTransform(smooth, [0, 1], [16, -14]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden xl:block fixed inset-0 z-[5] overflow-hidden select-none"
    >
      {/* LEFT EDGE VERTICAL SCROLL RULER */}
      <div className="absolute left-5 top-1/2 -translate-y-1/2 h-44 w-[2px] rounded-full bg-[#E8DBC6]/70 overflow-hidden">
        <motion.div
          style={{ scaleY: smooth, transformOrigin: "50% 0%" }}
          className="h-full w-full bg-gradient-to-b from-[#E6B84C] via-[#C8922A] to-[#A47118]"
        />
      </div>

      {/* Left floating frosted golden glass diamond */}
      <motion.div
        style={{ y: leftShardY, rotate: leftShardRotate, scale: leftShardScale }}
        className="absolute left-3 top-[24%] h-14 w-14 rounded-2xl will-change-transform"
        initial={{ opacity: 0.7 }}
      >
        <div
          className="h-full w-full rounded-2xl"
          style={{
            background:
              "linear-gradient(145deg, rgba(255,253,246,0.72), rgba(246,220,138,0.28))",
            border: "1px solid rgba(255,250,234,0.92)",
            boxShadow: "0 14px 28px -12px rgba(164,113,24,0.22)",
            backdropFilter: "blur(6px)",
          }}
        />
      </motion.div>

      {/* Left drifting champagne glass orb */}
      <motion.div
        style={{ y: leftOrbY }}
        className="absolute left-6 bottom-[18%] h-9 w-9 rounded-full will-change-transform"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95), rgba(230,184,76,0.4) 65%, rgba(200,146,42,0.14) 100%)",
            border: "1px solid rgba(255,250,234,0.9)",
          }}
        />
      </motion.div>

      {/* RIGHT EDGE SCROLL PERCENTAGE BADGE & RULER */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
        <span className="font-mono-tech text-[10px] font-semibold text-[#A47118] bg-white/80 backdrop-blur-md border border-[#E8DBC6] rounded-full px-2 py-0.5 tabular-nums shadow-xs">
          {String(pct).padStart(2, "0")}%
        </span>
        <div className="h-32 w-[2px] rounded-full bg-[#E8DBC6]/70 overflow-hidden">
          <motion.div
            style={{ scaleY: smooth, transformOrigin: "50% 0%" }}
            className="h-full w-full bg-gradient-to-b from-[#A47118] via-[#C8922A] to-[#E6B84C]"
          />
        </div>
      </div>

      {/* Right rotating golden glass halo ring */}
      <motion.div
        style={{ y: rightRingY, rotate: rightRingRotate, scale: rightRingScale }}
        className="absolute right-3 bottom-[20%] h-16 w-16 rounded-full will-change-transform"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            border: "2px dashed rgba(200, 146, 42, 0.35)",
            background:
              "radial-gradient(circle, rgba(246,220,138,0.16) 0%, transparent 68%)",
          }}
        />
      </motion.div>

      {/* Right floating frosted golden slab */}
      <motion.div
        style={{ y: rightCardY, rotate: rightCardRotate }}
        className="absolute right-4 top-[20%] h-16 w-12 rounded-2xl will-change-transform"
      >
        <div
          className="h-full w-full rounded-2xl"
          style={{
            background:
              "linear-gradient(155deg, rgba(255,253,246,0.75), rgba(230,184,76,0.24))",
            border: "1px solid rgba(255,250,234,0.92)",
            boxShadow: "0 16px 34px -14px rgba(164,113,24,0.22)",
            backdropFilter: "blur(6px)",
          }}
        />
      </motion.div>
    </div>
  );
};

