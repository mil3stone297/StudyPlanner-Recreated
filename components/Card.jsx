"use client";

/**
 * @owner Student 2
 * Reusable Card container component adhering to Design System surface tokens.
 */

import React from "react";

export default function Card({
  children,
  className = "",
  hoverable = false,
  onClick,
  id,
}) {
  return (
    <div
      id={id}
      onClick={onClick}
      className={`bg-surface rounded-xl border border-slate-200/80 p-5 shadow-sm transition-all duration-200 ${
        hoverable
          ? "hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
