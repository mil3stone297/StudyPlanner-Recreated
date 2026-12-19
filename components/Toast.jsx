"use client";

import React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { useStudy } from "../context/StudyContext";

export default function Toast() {
  const { toast, dismissToast } = useStudy();

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div className="fixed top-20 right-4 z-50 max-w-sm w-[calc(100%-2rem)] sm:w-auto animate-fade-in">
      <div
        role="status"
        className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
          isError
            ? "bg-red-50 border-red-200 text-red-900"
            : "bg-slate-900 border-slate-800 text-white"
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}
        <span className="flex-1 text-xs sm:text-sm leading-snug">
          {toast.message}
        </span>
        <button
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className={`p-1 rounded-md transition-colors cursor-pointer ${
            isError ? "hover:bg-red-100 text-red-700" : "hover:bg-slate-800 text-slate-300"
          }`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
