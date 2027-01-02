"use client";

import React from "react";
import { motion } from "framer-motion";

interface LogoProps {
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  animateOnce?: boolean;
}

const SIZES = {
  sm: { box: 28, text: "text-[16px]" },
  md: { box: 34, text: "text-[18px]" },
  lg: { box: 44, text: "text-[24px]" },
};

/**
 * Shifto AI Geometric Brand Mark in Warm Luxury Gold & Champagne.
 */
export const Logo: React.FC<LogoProps> = ({
  showWordmark = true,
  size = "md",
  animateOnce = true,
}) => {
  const s = SIZES[size];

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={s.box}
        height={s.box}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="shifterGoldTop" x1="4" y1="4" x2="36" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6B84C" />
            <stop offset="100%" stopColor="#C8922A" />
          </linearGradient>
          <linearGradient id="shifterGoldBottom" x1="36" y1="36" x2="4" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A47118" />
            <stop offset="100%" stopColor="#D4A036" />
          </linearGradient>
        </defs>

        <motion.path
          d="M10 6H29C31.2091 6 33 7.79086 33 10V13.5C33 15.7091 31.2091 17.5 29 17.5H16.5C13.4624 17.5 11 19.9624 11 23V23L6.5 18.5C5.5 17.5 5 16.2 5 14.8V11C5 8.23858 7.23858 6 10 6Z"
          fill="url(#shifterGoldTop)"
          initial={animateOnce ? { x: -5, y: -3, opacity: 0.4 } : false}
          animate={{ x: 0, y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />

        <motion.path
          d="M30 34H11C8.79086 34 7 32.2091 7 30V26.5C7 24.2909 8.79086 22.5 11 22.5H23.5C26.5376 22.5 29 20.0376 29 17V17L33.5 21.5C34.5 22.5 35 23.8 35 25.2V29C35 31.7614 32.7614 34 30 34Z"
          fill="url(#shifterGoldBottom)"
          initial={animateOnce ? { x: 5, y: 3, opacity: 0.4 } : false}
          animate={{ x: 0, y: 0, opacity: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      {showWordmark && (
        <span className={`font-heading font-bold tracking-[-0.03em] text-[#2B2118] leading-none ${s.text}`}>
          Shifto AI
        </span>
      )}
    </span>
  );
};
