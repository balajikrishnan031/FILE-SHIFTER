"use client";

import React from "react";
import Link from "next/link";

type Variant = "primary" | "secondary" | "subtle" | "danger";

interface BaseProps {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}

type ButtonProps = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

type LinkProps = BaseProps & {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-[#A47118] hover:bg-[#845910] text-white border border-[#A47118] shadow-[0_8px_22px_-10px_rgba(164,113,24,0.52)] hover:shadow-[0_12px_28px_-10px_rgba(132,89,16,0.55)] hover:-translate-y-0.5",
  secondary:
    "bg-white/95 hover:bg-white text-[#845910] border border-[#E2D2B6] hover:border-[#C8922A] shadow-[0_2px_8px_-4px_rgba(43,33,24,0.1)] hover:-translate-y-0.5",
  subtle:
    "bg-[#F5ECE0] hover:bg-[#F3E4BF] text-[#2B2118] border border-transparent",
  danger:
    "bg-[#C84646]/10 hover:bg-[#C84646]/18 text-[#A33030] border border-[#C84646]/25",
};

export const MagneticButton: React.FC<ButtonProps | LinkProps> = (props) => {
  const { children, variant = "primary", className = "" } = props;
  const classes = `inline-flex items-center justify-center gap-2 rounded-[11px] px-5 py-2.5 text-[15px] font-semibold transition-[transform,background-color,border-color,box-shadow,color] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none cursor-pointer ${VARIANTS[variant]} ${className}`;

  if (props.href !== undefined) {
    return (
      <Link href={props.href} onClick={props.onClick} className={classes}>
        {children}
      </Link>
    );
  }

  const { href: _h, variant: _v, className: _c, children: _ch, ...rest } = props;
  void _h; void _v; void _c; void _ch;
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
};
