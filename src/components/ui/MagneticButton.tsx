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
    "bg-[#2878F0] hover:bg-[#1559C7] text-white border border-[#2878F0] shadow-[0_8px_22px_-10px_rgba(40,120,240,0.52)] hover:shadow-[0_12px_28px_-10px_rgba(21,89,199,0.56)] hover:-translate-y-0.5",
  secondary:
    "bg-white/92 hover:bg-white text-[#2878F0] border border-[#DCE9F5] hover:border-[#67BCFF] shadow-[0_2px_8px_-4px_rgba(20,45,78,0.1)] hover:-translate-y-0.5",
  subtle:
    "bg-[#EAF4FF] hover:bg-[#D7EBFF] text-[#142D4E] border border-transparent",
  danger:
    "bg-[#E05252]/10 hover:bg-[#E05252]/18 text-[#C43C3C] border border-[#E05252]/25",
};

export const MagneticButton: React.FC<ButtonProps | LinkProps> = (props) => {
  const { children, variant = "primary", className = "" } = props;
  const classes = `inline-flex items-center justify-center gap-2 rounded-[11px] px-5 py-2.5 text-[15px] font-semibold transition-all duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none cursor-pointer ${VARIANTS[variant]} ${className}`;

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
