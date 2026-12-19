"use client";

/**
 * @owner Student 2
 * Reusable Button component implementing Design System color tokens and variants.
 */

import React from "react";

const VARIANT_STYLES = {
  primary:
    "bg-primary hover:bg-primary-hover text-white shadow-sm hover:shadow-md hover:shadow-blue-500/20 active:scale-[0.98]",
  secondary:
    "bg-secondary hover:bg-secondary-hover text-white shadow-sm hover:shadow-md hover:shadow-purple-500/20 active:scale-[0.98]",
  outline:
    "border border-slate-300 bg-white text-textPrimary hover:bg-slate-50 hover:border-slate-400 active:scale-[0.98]",
  danger:
    "bg-error hover:bg-error-hover text-white shadow-sm hover:shadow-red-500/20 active:scale-[0.98]",
  ghost:
    "bg-transparent text-textSecondary hover:text-textPrimary hover:bg-slate-100 active:scale-[0.98]",
  success:
    "bg-success hover:bg-success-hover text-white shadow-sm hover:shadow-emerald-500/20 active:scale-[0.98]",
};

const SIZE_STYLES = {
  sm: "px-3 py-1.5 text-xs font-medium rounded-lg gap-1.5",
  md: "px-4 py-2 text-sm font-semibold rounded-lg gap-2",
  lg: "px-6 py-3 text-base font-semibold rounded-xl gap-2.5",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  iconRight: IconRight,
  onClick,
  disabled = false,
  className = "",
  type = "button",
  id,
}) {
  return (
    <button
      id={id}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.primary
      } ${SIZE_STYLES[size] || SIZE_STYLES.md} ${className}`}
    >
      {Icon && <Icon className={size === "sm" ? "w-3.5 h-3.5" : size === "lg" ? "w-5 h-5" : "w-4 h-4"} />}
      {children}
      {IconRight && <IconRight className={size === "sm" ? "w-3.5 h-3.5" : size === "lg" ? "w-5 h-5" : "w-4 h-4"} />}
    </button>
  );
}
