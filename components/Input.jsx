"use client";

/**
 * @owner Student 2
 * Reusable Form Input component with label, validation message, and icon slots.
 */

import React, { useId } from "react";

export default function Input({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder = "",
  error,
  required = false,
  icon: Icon,
  className = "",
  id,
  min,
  max,
  disabled = false,
}) {
  const generatedId = useId();
  const inputId = id || name || generatedId;

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold text-textPrimary tracking-wide flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-error ml-1">*</span>}
          </span>
        </label>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3.5 pointer-events-none text-slate-400">
            <Icon className="w-4 h-4" />
          </div>
        )}

        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          min={min}
          max={max}
          disabled={disabled}
          className={`w-full bg-white text-textPrimary text-sm rounded-lg border transition-all duration-150 outline-none placeholder:text-slate-400 py-2.5 ${
            Icon ? "pl-10 pr-3.5" : "px-3.5"
          } ${
            error
              ? "border-error focus:ring-2 focus:ring-error/20 focus:border-error"
              : "border-slate-300 focus:ring-2 focus:ring-primary/20 focus:border-primary"
          } disabled:bg-slate-50 disabled:text-slate-500`}
        />
      </div>

      {error && <p className="text-xs text-error mt-0.5">{error}</p>}
    </div>
  );
}
