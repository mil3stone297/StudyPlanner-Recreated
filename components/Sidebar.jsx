"use client";

/**
 * @owner Student 1
 * Sidebar navigation component providing persistent access to StudyFlow core views,
 * subject-wise syllabus tracking, and AI Auto-Scheduler trigger.
 */

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStudy } from "../context/StudyContext";
import {
  LayoutDashboard,
  CalendarCheck2,
  Timer,
  BookOpen,
  Zap,
  GraduationCap,
  Sparkles,
  Loader2,
  MessageSquare,
} from "lucide-react";

export default function Sidebar({ className = "" }) {
  const pathname = usePathname();
  const {
    subjects,
    aiScheduleTasks,
    isAutoScheduled,
    isAiScheduling,
    highPriorityPendingCount,
  } = useStudy();

  const mainNav = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    {
      label: "Study Planner",
      href: "/planner",
      icon: CalendarCheck2,
      badge:
        highPriorityPendingCount > 0
          ? `${highPriorityPendingCount} urgent`
          : null,
    },
    { label: "Pomodoro Timer", href: "/timer", icon: Timer },
    { label: "Subjects & AI", href: "/subjects", icon: GraduationCap },
    { label: "AI Study Chat", href: "/chat", icon: MessageSquare },
  ];

  return (
    <aside
      className={`w-64 bg-surface border-r border-slate-200/90 flex flex-col justify-between shrink-0 h-[calc(100vh-4rem)] sticky top-16 select-none ${className}`}
    >
      <div className="p-4 space-y-6 overflow-y-auto">
        {/* Navigation Sections */}
        <div>
          <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Workspace
          </p>
          <nav className="space-y-1">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-blue-50 text-primary font-semibold shadow-sm"
                      : "text-textSecondary hover:text-textPrimary hover:bg-slate-100/80"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-primary" : "text-slate-500"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-600">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Subjects & Syllabus Progress */}
        <div>
          <div className="flex items-center justify-between px-3 mb-2.5">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Subjects & Syllabus</span>
            </p>
            <Link
              href="/subjects"
              className="text-[10px] font-semibold text-primary hover:underline"
            >
              Manage
            </Link>
          </div>

          <div className="space-y-2">
            {subjects.map((subj) => (
              <Link
                key={subj.id}
                href="/subjects"
                className="block p-2.5 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200/60"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span
                    className="font-semibold text-textPrimary truncate pr-2"
                    title={subj.name}
                  >
                    {subj.code}
                  </span>
                  <span className="font-mono text-slate-500 font-medium shrink-0">
                    {subj.syllabusProgress}%
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${subj.syllabusProgress}%`,
                      backgroundColor: subj.color,
                    }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* AI Auto-Schedule Quick Callout */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/60">
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-sm">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h4 className="text-xs font-bold tracking-tight">
              AI Time-Blocker
            </h4>
          </div>
          <p className="text-[11px] text-blue-100 mb-3 leading-snug">
            {isAutoScheduled
              ? "Evening study slots are synced by exam urgency."
              : "Let AI arrange pending tasks into optimal study blocks."}
          </p>
          <button
            onClick={() => aiScheduleTasks().catch(() => {})}
            disabled={isAiScheduling}
            className="w-full py-1.5 px-3 rounded-lg bg-white text-primary text-xs font-semibold hover:bg-blue-50 transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-70"
          >
            {isAiScheduling ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
            ) : (
              <Zap className="w-3.5 h-3.5 text-accent fill-accent" />
            )}
            {isAiScheduling
              ? "AI Optimizing..."
              : isAutoScheduled
              ? "AI Re-Schedule Day"
              : "AI Optimize My Day"}
          </button>
        </div>
      </div>
    </aside>
  );
}
