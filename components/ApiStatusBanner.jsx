"use client";

import React from "react";
import { AlertTriangle, RefreshCw, X } from "lucide-react";
import Button from "./Button";

export default function ApiStatusBanner({
  error,
  onRetry,
  onDismiss,
}) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-bold">API Request Issue</h4>
          <p className="text-xs text-red-800 mt-0.5">{error}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            icon={RefreshCw}
            className="border-red-300 text-red-800 hover:bg-red-100"
          >
            Retry
          </Button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="p-1.5 rounded-lg text-red-700 hover:bg-red-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
