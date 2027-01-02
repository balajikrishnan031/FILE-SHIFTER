"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Thin Golden Sandal Glass reading/scroll progress bar pinned directly beneath the sticky navbar.
 */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none h-[2.5px] w-full bg-gradient-to-r from-[#A47118] via-[#E6B84C] to-[#C8922A]"
    />
  );
};
