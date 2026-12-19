"use client";

/**
 * @owner Student 2
 * Reusable EmptyState component displaying friendly illustrations and CTA when no items match filters.
 */

import React from "react";
import Button from "./Button";
import { FolderOpen } from "lucide-react";

export default function EmptyState({
  title = "No items found",
  description = "Try adjusting your filters or search keywords to view items.",
  icon: Icon = FolderOpen,
  actionLabel,
  onAction,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-10 text-center bg-white rounded-2xl border border-dashed border-slate-300 ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-blue-50 text-primary flex items-center justify-center mb-4 shadow-sm border border-blue-100">
        <Icon className="w-7 h-7" />
      </div>

      <h3 className="text-base font-semibold text-textPrimary mb-1.5">{title}</h3>
      <p className="text-sm text-textSecondary max-w-sm mb-5 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
