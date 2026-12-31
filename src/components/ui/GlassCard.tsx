"use client";

import React from "react";

interface SurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: "solid" | "glass" | "muted";
  className?: string;
}

export const GlassCard: React.FC<SurfaceProps> = ({
  children,
  variant = "solid",
  className = "",
  ...rest
}) => {
  const base =
    variant === "glass"
      ? "surface-glass"
      : variant === "muted"
      ? "surface-muted"
      : "surface-solid";

  return (
    <div className={`${base} ${className}`} {...rest}>
      {children}
    </div>
  );
};
