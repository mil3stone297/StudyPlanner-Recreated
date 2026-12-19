"use client";

/**
 * @owner Student 1
 * Top Application Navbar featuring StudyFlow brand, responsive mobile navigation drawer,
 * streak tracker, navigation links, AI status badge, and authenticated user profile actions.
 */

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { useStudy } from "../context/StudyContext";
import Button from "./Button";
import {
  Sparkles,
  Flame,
  LayoutDashboard,
  CalendarCheck2,
  Timer,
  LogOut,
  Clock,
  UserCheck,
  GraduationCap,
  Menu,
  X,
  Cpu,
  MessageSquare,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const { todayStudiedMinutes, aiStatus } = useStudy();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const hoursStudied = (todayStudiedMinutes / 60).toFixed(1);
  const targetHours = Number(user?.dailyTargetHours || 4).toFixed(1);

  const navLinks = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Planner", href: "/planner", icon: CalendarCheck2 },
    { label: "Focus Timer", href: "/timer", icon: Timer },
    { label: "Subjects & AI", href: "/subjects", icon: GraduationCap },
    { label: "AI Chat", href: "/chat", icon: MessageSquare },
  ];

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-6 lg:gap-8">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg tracking-tight text-textPrimary leading-none">
                  Study<span className="text-primary">Flow</span>
                </span>
                <span className="text-[10px] uppercase font-semibold tracking-widest text-secondary mt-0.5">
                  AI Study Planner
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? "bg-blue-50 text-primary font-semibold shadow-sm"
                        : "text-textSecondary hover:text-textPrimary hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Metrics & Profile Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* AI Engine Status Indicator */}
            <div
              title={
                aiStatus?.liveAiConfigured
                  ? `Live AI active (${aiStatus.activeProvider})`
                  : "Smart Heuristic mode active (configure GEMINI_API_KEY in .env.local for live LLM)"
              }
              className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${
                aiStatus?.liveAiConfigured
                  ? "bg-purple-50 border-purple-200 text-secondary"
                  : "bg-slate-100 border-slate-200 text-slate-600"
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>
                {aiStatus?.liveAiConfigured
                  ? `AI: ${aiStatus.activeProvider.toUpperCase()}`
                  : "AI: Smart Mode"}
              </span>
            </div>

            {/* Today's Target Hours Pill */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100/90 border border-slate-200/80 text-xs font-medium text-textSecondary">
              <Clock className="w-3.5 h-3.5 text-primary" />
              <span>
                Today:{" "}
                <strong className="text-textPrimary">{hoursStudied}h</strong> /{" "}
                {targetHours}h
              </span>
            </div>

            {/* Study Streak Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-xs font-semibold text-amber-800 shadow-sm">
              <Flame className="w-4 h-4 text-accent fill-accent animate-pulse" />
              <span>{user?.studyStreakDays || 5} Day Streak</span>
            </div>

            {/* User Profile / Logout (Desktop) */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-2.5 pl-2 border-l border-slate-200">
                <div className="hidden lg:flex flex-col text-right">
                  <span className="text-xs font-semibold text-textPrimary leading-tight">
                    {user?.name || "Student"}
                  </span>
                  <span className="text-[10px] text-slate-500 leading-tight">
                    {user?.semester || "CS Undergrad"}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  icon={LogOut}
                  className="text-slate-500 hover:text-error"
                  title="Sign out"
                >
                  <span className="hidden lg:inline">Logout</span>
                </Button>
              </div>
            ) : (
              <Link href="/login" className="hidden md:inline-flex">
                <Button variant="primary" size="sm" icon={UserCheck}>
                  Login
                </Button>
              </Link>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="md:hidden p-2 rounded-lg border border-slate-200 bg-white text-textPrimary hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-lg animate-fade-in">
          <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <p className="font-bold text-textPrimary">
                {isAuthenticated ? user?.name || "Student" : "Guest Preview"}
              </p>
              <p className="text-slate-500">
                Today: {hoursStudied}h / {targetHours}h •{" "}
                {user?.studyStreakDays || 5}d streak
              </p>
            </div>
            <span
              className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                aiStatus?.liveAiConfigured
                  ? "bg-purple-50 text-secondary border-purple-200"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              {aiStatus?.liveAiConfigured
                ? `AI: ${aiStatus.activeProvider.toUpperCase()}`
                : "Smart AI Mode"}
            </span>
          </div>

          <nav className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                    isActive
                      ? "bg-blue-50 text-primary border-blue-200"
                      : "bg-white text-textSecondary border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
            {isAuthenticated ? (
              <Button
                variant="outline"
                size="sm"
                icon={LogOut}
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-error border-red-200 hover:bg-red-50"
              >
                Sign Out
              </Button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full"
              >
                <Button variant="primary" size="sm" icon={UserCheck} className="w-full">
                  Student Login
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
