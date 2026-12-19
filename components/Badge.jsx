"use client";

/**
 * @owner Student 2
 * Reusable Badge component for rendering priorities, status, and tag metadata.
 */

import React from "react";

const VARIANT_MAP = {
  primary: "bg-blue-50 text-primary border-blue-200",
  secondary: "bg-purple-50 text-secondary border-purple-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-red-50 text-red-600 border-red-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  accent: "bg-amber-50 text-amber-600 border-amber-200",
};

const DOT_COLOR_MAP = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  neutral: "bg-slate-400",
  accent: "bg-amber-500",
};

export default function Badge({
  children,
  variant = "primary",
  size = "sm",
  dot = false,
  className = "",
}) {
  const sizeClass =
    size === "md"
      ? "px-2.5 py-1 text-xs font-semibold"
      : "px-2 py-0.5 text-[11px] font-medium";

  return (
    <span
      className={`inline-flex items-center rounded-full border tracking-wide uppercase font-mono ${
        VARIANT_MAP[variant] || VARIANT_MAP.primary
      } ${sizeClass} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
            DOT_COLOR_MAP[variant] || "bg-primary"
          }`}
        />
      )}
      {children}
    </span>
  );
}
