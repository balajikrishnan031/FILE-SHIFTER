"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

interface ScrollZoomProps {
  children: React.ReactNode;
  className?: string;
  /**
   * "in-out": zooms in from 0.92 → 1 as entering viewport, subtly zooms out to 0.96 as leaving.
   * "in": zooms gently from 0.90 → 1.0 as entering.
   * "out": starts subtly zoomed (1.06) and settles cleanly to 1.0.
   */
  mode?: "in-out" | "in" | "out";
  /** Optional horizontal slide parallax offset in px (e.g. -24 from left, 24 from right). */
  slideX?: number;
}

/**
 * GPU-friendly scroll-linked zoom-in / zoom-out wrapper.
 * Automatically stays smooth via spring interpolation and never hijacks native scroll.
 */
export const ScrollZoom: React.FC<ScrollZoomProps> = ({
  children,
  className = "",
  mode = "in-out",
  slideX = 0,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const scaleRange =
    mode === "in"
      ? [0.9, 1, 1]
      : mode === "out"
      ? [1.06, 1, 0.97]
      : [0.92, 1, 1, 0.95];

  const inputRange = mode === "in-out" ? [0, 0.3, 0.72, 1] : [0, 0.45, 1];
  const opacityRange = mode === "in-out" ? [0.45, 1, 1, 0.68] : [0.45, 1, 0.95];

  const scale = useTransform(smooth, inputRange, scaleRange);
  const opacity = useTransform(smooth, inputRange, opacityRange);
  const x = useTransform(smooth, [0, 0.35, 1], [slideX, 0, 0]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{ scale, opacity, x }}
        className="will-change-transform origin-center"
      >
        {children}
      </motion.div>
    </div>
  );
};

