"use client";

/**
 * @owner Student 1
 * Dashboard Page featuring 4 stat cards, Motion-style & AI-Powered Auto-Timeblock Schedule engine,
 * external Daily Focus Quote REST API widget, AI Readiness preview, and Exam CRUD table.
 */

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import EmptyState from "../../components/EmptyState";
import ExamModal from "../../components/ExamModal";
import ApiStatusBanner from "../../components/ApiStatusBanner";
import { useStudy } from "../../context/StudyContext";
import { useAuth } from "../../context/AuthContext";
import {
  Clock,
  AlertTriangle,
  Flame,
  GraduationCap,
  Sparkles,
  Zap,
  RotateCcw,
  Calendar,
  BookOpen,
  Check,
  Timer,
  ChevronRight,
  SlidersHorizontal,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  Quote,
  RefreshCw,
  BrainCircuit,
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    subjects,
    todayStudiedMinutes,
    studyStreakDays,
    tasks,
    pendingTasks,
    highPriorityPendingCount,
    averageSyllabusProgress,
    upcomingExams,
    isAutoScheduled,
    lastScheduledTime,
    lastAiStrategy,
    isLoadingData,
    isAiScheduling,
    isMutating,
    apiError,
    clearApiError,
    refreshAll,
    autoScheduleTasks,
    aiScheduleTasks,
    clearAutoSchedule,
    toggleTaskStatus,
    addExam,
    updateExam,
    deleteExam,
    resetWorkspace,
  } = useStudy();

  // AI Scheduler Preferences UI
  const [showPrefs, setShowPrefs] = useState(false);
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("23:00");
  const [breakMinutes, setBreakMinutes] = useState("15");
  const [focusGoal, setFocusGoal] = useState("");
  const [aiScheduleError, setAiScheduleError] = useState(null);

  // Exam CRUD Modal
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [examToEdit, setExamToEdit] = useState(null);

  // External Public REST API: Daily Study Quote
  const [quoteData, setQuoteData] = useState(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(true);
  const [quoteError, setQuoteError] = useState(false);

  const loadStudyQuote = useCallback(async () => {
    setIsLoadingQuote(true);
    setQuoteError(false);
    try {
      const res = await fetch("/api/study-quote", { cache: "no-store" });
      if (!res.ok) throw new Error("Quote fetch failed");
      const data = await res.json();
      setQuoteData(data);
    } catch {
      setQuoteError(true);
    } finally {
      setIsLoadingQuote(false);
    }
  }, []);

  useEffect(() => {
    loadStudyQuote();
  }, [loadStudyQuote]);

  const handleRunAiSchedule = async (forceHeuristic = false) => {
    setAiScheduleError(null);
    try {
      await aiScheduleTasks({
        startTime,
        endTime,
        breakMinutes: Number(breakMinutes) || 15,
        focusGoal: focusGoal.trim(),
        forceHeuristic,
      });
    } catch (err) {
      setAiScheduleError(err.message || "AI scheduler request failed.");
    }
  };

  const handleSaveExam = async (examPayload) => {
    if (examToEdit) {
      await updateExam(examToEdit.id, examPayload);
    } else {
      await addExam(examPayload);
    }
  };

  const hoursStudied = (todayStudiedMinutes / 60).toFixed(1);
  const targetHours = user?.dailyTargetHours || 4.0;
  const hoursProgressPct = Math.min(
    100,
    Math.round((Number(hoursStudied) / targetHours) * 100)
  );

  const timeblockedTasks = tasks.filter((t) => t.scheduledSlot !== null);

  const examColumns = [
    {
      key: "subject",
      label: "Subject",
      render: (val) => (
        <span className="font-semibold text-textPrimary flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>{val}</span>
        </span>
      ),
    },
    {
      key: "examName",
      label: "Assessment",
      render: (val) => <span className="text-textSecondary">{val}</span>,
    },
    {
      key: "date",
      label: "Exam Date",
      render: (val, row) => (
        <div className="flex flex-col">
          <span className="font-mono text-xs font-medium text-textPrimary">
            {val}
          </span>
          <span
            className={`text-[11px] font-semibold ${
              row.daysLeft <= 7 ? "text-red-600" : "text-amber-700"
            }`}
          >
            {row.daysLeft} days away
          </span>
        </div>
      ),
    },
    {
      key: "syllabusStatus",
      label: "Coverage",
      render: (val) => (
        <span className="font-mono text-xs font-semibold text-textSecondary bg-slate-100 px-2.5 py-1 rounded-md">
          {val}
        </span>
      ),
    },
    {
      key: "readiness",
      label: "Readiness",
      render: (val) => {
        const variant =
          val === "High"
            ? "success"
            : val === "Moderate"
            ? "warning"
            : "danger";
        return (
          <Badge variant={variant} size="sm" dot>
            {val}
          </Badge>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (_val, row) => (
        <div className="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => {
              setExamToEdit(row);
              setIsExamModalOpen(true);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-blue-50 transition-colors cursor-pointer"
            title="Edit exam"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => deleteExam(row.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-error hover:bg-red-50 transition-colors cursor-pointer"
            title="Delete exam"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar className="hidden md:flex" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto min-w-0">
          <ApiStatusBanner
            error={apiError}
            onRetry={refreshAll}
            onDismiss={clearApiError}
          />

          {/* Welcome Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <Badge variant="primary" size="sm">
                  {user?.semester || "CS Undergrad"}
                </Badge>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-textSecondary font-medium">
                  {user?.major || "Computer Science & Engineering"}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-textPrimary tracking-tight">
                Welcome back, {user?.name?.split(" ")[0] || "Student"}
              </h1>
              <p className="text-sm text-textSecondary mt-1">
                Your AI-powered study planner synced to live tasks, exams, and Pomodoro logs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link href="/timer">
                <Button variant="outline" size="sm" icon={Timer}>
                  Pomodoro Timer
                </Button>
              </Link>
              <Link href="/subjects">
                <Button variant="outline" size="sm" icon={BrainCircuit}>
                  AI Insights
                </Button>
              </Link>
              <Link href="/planner">
                <Button variant="primary" size="sm" icon={Calendar}>
                  Full Planner
                </Button>
              </Link>
            </div>
          </div>

          {/* First-time User Onboarding Banner */}
          {!isLoadingData && subjects.length === 0 && tasks.length === 0 && (
            <Card className="p-5 sm:p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base sm:text-lg font-bold text-textPrimary">
                  Welcome to your private StudyFlow workspace
                </h2>
                <p className="text-xs sm:text-sm text-textSecondary">
                  Start fresh by adding your courses, or load a sample CS semester into your account to explore AI scheduling right away.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link href="/subjects">
                  <Button variant="outline" size="sm" icon={Plus}>
                    Add First Subject
                  </Button>
                </Link>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={isMutating}
                  onClick={() => resetWorkspace("sample")}
                  icon={isMutating ? Loader2 : Sparkles}
                  className={isMutating ? "[&>svg]:animate-spin" : ""}
                >
                  Load Sample Semester
                </Button>
              </div>
            </Card>
          )}

          {/* 4 Stat Cards (with Loading Skeleton when hydrating) */}
          {isLoadingData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[1, 2, 3, 4].map((idx) => (
                <Card key={idx} className="h-32 animate-pulse bg-slate-100/70">
                  <div className="h-3 w-24 bg-slate-200 rounded mb-4" />
                  <div className="h-7 w-20 bg-slate-200 rounded mb-4" />
                  <div className="h-2 w-full bg-slate-200 rounded" />
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {/* Stat 1 */}
              <Card className="flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Today&apos;s Focus
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-primary flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-1">
                  <div className="text-2xl sm:text-3xl font-extrabold text-textPrimary">
                    {hoursStudied}h
                    <span className="text-sm font-medium text-slate-500 ml-1.5">
                      / {targetHours}h target
                    </span>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full transition-all duration-300"
                      style={{ width: `${hoursProgressPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-slate-500 mt-1.5">
                    <span>Progress</span>
                    <span className="font-semibold text-primary">
                      {hoursProgressPct}% achieved
                    </span>
                  </div>
                </div>
              </Card>

              {/* Stat 2 */}
              <Card className="flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Urgent Tasks
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-error flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-1">
                  <div className="text-2xl sm:text-3xl font-extrabold text-textPrimary">
                    {highPriorityPendingCount}
                    <span className="text-xs font-normal text-slate-500 ml-1.5">
                      of {pendingTasks.length} pending
                    </span>
                  </div>
                </div>
                <div className="mt-2">
                  <Badge
                    variant={highPriorityPendingCount > 0 ? "danger" : "success"}
                    size="sm"
                    dot
                  >
                    {highPriorityPendingCount > 0
                      ? "Requires Study Action"
                      : "All Clear"}
                  </Badge>
                </div>
              </Card>

              {/* Stat 3 */}
              <Card className="flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Study Streak
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-accent flex items-center justify-center">
                    <Flame className="w-4 h-4 fill-accent" />
                  </div>
                </div>
                <div className="my-1">
                  <div className="text-2xl sm:text-3xl font-extrabold text-textPrimary">
                    {studyStreakDays} Days
                  </div>
                </div>
                <div className="mt-2 text-xs text-amber-800 font-medium">
                  Keep it going with 1 Pomodoro today
                </div>
              </Card>

              {/* Stat 4 */}
              <Card className="flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Syllabus Health
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-secondary flex items-center justify-center">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-1">
                  <div className="text-2xl sm:text-3xl font-extrabold text-textPrimary">
                    {averageSyllabusProgress}%
                  </div>
                </div>
                <div className="mt-2">
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-secondary h-full rounded-full transition-all duration-300"
                      style={{ width: `${averageSyllabusProgress}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-slate-500 mt-1.5">
                    <span>Semester Average</span>
                    <span className="font-semibold text-secondary">
                      {subjects.length} Active Subjects
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* External Public REST API Card: Daily Focus Inspiration */}
          <Card className="p-4 bg-gradient-to-r from-slate-50 to-blue-50/40 border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Quote className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                {isLoadingQuote ? (
                  <p className="text-xs text-slate-500 flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Fetching study motivation from REST API...
                  </p>
                ) : quoteError || !quoteData ? (
                  <p className="text-xs text-slate-600">
                    Stay consistent — small 25-minute deep-work sprints compound before exams.
                  </p>
                ) : (
                  <>
                    <p className="text-xs sm:text-sm text-textPrimary font-medium italic leading-relaxed">
                      &ldquo;{quoteData.quote}&rdquo;
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-textSecondary">
                      <span className="font-semibold">— {quoteData.author}</span>
                      <span>•</span>
                      <span className="text-slate-400">{quoteData.source}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadStudyQuote}
              disabled={isLoadingQuote}
              icon={RefreshCw}
              className={`shrink-0 self-end sm:self-center ${
                isLoadingQuote ? "[&>svg]:animate-spin" : ""
              }`}
            >
              New Quote
            </Button>
          </Card>

          {/* AI Smart Auto-Timeblock Schedule Section */}
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-950 p-5 sm:p-6 rounded-2xl text-white shadow-lg shadow-blue-950/20 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Motion YC + AI Syllabus-Aware Engine</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                    Smart Auto-Timeblock Schedule
                  </h2>
                  <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
                    Let AI balance exam deadlines, syllabus coverage gaps, and task durations into non-overlapping evening focus blocks.
                  </p>
                  {lastScheduledTime && (
                    <p className="text-[11px] text-blue-200">
                      Last scheduled at: <strong>{lastScheduledTime}</strong>
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPrefs((prev) => !prev)}
                    icon={SlidersHorizontal}
                    className="bg-white/10 text-white border-white/25 hover:bg-white/20"
                  >
                    {showPrefs ? "Hide Window" : "Study Window"}
                  </Button>

                  {isAutoScheduled && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearAutoSchedule}
                      disabled={isAiScheduling}
                      icon={RotateCcw}
                      className="bg-white/10 text-white border-white/25 hover:bg-white/20"
                    >
                      Clear Slots
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={autoScheduleTasks}
                    disabled={isAiScheduling}
                    icon={Zap}
                    className="bg-white/15 text-white border-white/30 hover:bg-white/25"
                  >
                    Quick Sort
                  </Button>

                  <Button
                    id="auto-schedule-btn"
                    variant="primary"
                    size="md"
                    disabled={isAiScheduling}
                    onClick={() => handleRunAiSchedule(false)}
                    icon={isAiScheduling ? Loader2 : Sparkles}
                    className={`bg-primary hover:bg-primary-hover text-white shadow-md shadow-blue-500/30 text-sm font-bold ${
                      isAiScheduling ? "[&>svg]:animate-spin" : ""
                    }`}
                  >
                    {isAiScheduling
                      ? "AI Scheduling..."
                      : isAutoScheduled
                      ? "AI Re-Optimize Day"
                      : "AI Optimize My Day"}
                  </Button>
                </div>
              </div>

              {/* Optional AI Study Window Configurator */}
              {showPrefs && (
                <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs animate-fade-in">
                  <div>
                    <label className="block text-blue-100 font-semibold mb-1">
                      Study Start Time
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full rounded-lg bg-white/10 border border-white/25 text-white px-3 py-2 outline-none focus:border-blue-300"
                    />
                  </div>
                  <div>
                    <label className="block text-blue-100 font-semibold mb-1">
                      Cutoff End Time
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full rounded-lg bg-white/10 border border-white/25 text-white px-3 py-2 outline-none focus:border-blue-300"
                    />
                  </div>
                  <div>
                    <label className="block text-blue-100 font-semibold mb-1">
                      Break Between Blocks
                    </label>
                    <select
                      value={breakMinutes}
                      onChange={(e) => setBreakMinutes(e.target.value)}
                      className="w-full rounded-lg bg-slate-900/70 border border-white/25 text-white px-3 py-2 outline-none"
                    >
                      <option value="10">10 minutes</option>
                      <option value="15">15 minutes</option>
                      <option value="20">20 minutes</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-blue-100 font-semibold mb-1">
                      Optional Focus Goal
                    </label>
                    <input
                      type="text"
                      value={focusGoal}
                      onChange={(e) => setFocusGoal(e.target.value)}
                      placeholder="e.g. Prioritize OS Mid-Term"
                      className="w-full rounded-lg bg-white/10 border border-white/25 text-white placeholder:text-blue-200/60 px-3 py-2 outline-none focus:border-blue-300"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* AI Schedule Error Recovery */}
            {aiScheduleError && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs">
                  <strong className="block text-sm">Live AI Provider Error</strong>
                  <span>{aiScheduleError}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRunAiSchedule(false)}
                  >
                    Retry AI
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleRunAiSchedule(true)}
                  >
                    Use Smart Heuristic
                  </Button>
                </div>
              </div>
            )}

            {/* AI Strategy Summary Box */}
            {lastAiStrategy && (
              <Card className="p-4 sm:p-5 bg-purple-50/60 border-purple-200 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-secondary" />
                    <h3 className="text-sm font-bold text-textPrimary">
                      AI Scheduling Strategy
                    </h3>
                  </div>
                  <Badge
                    variant={
                      lastAiStrategy.mode === "live-ai"
                        ? "secondary"
                        : "neutral"
                    }
                    size="sm"
                  >
                    {lastAiStrategy.mode === "live-ai"
                      ? `${lastAiStrategy.provider} • ${lastAiStrategy.model}`
                      : "Smart Heuristic Mode"}
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {lastAiStrategy.strategySummary}
                </p>
                {lastAiStrategy.workloadWarning && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 font-medium">
                    Workload Advisory: {lastAiStrategy.workloadWarning}
                  </p>
                )}
                {lastAiStrategy.notice && (
                  <p className="text-[11px] text-slate-500">
                    {lastAiStrategy.notice}
                  </p>
                )}
              </Card>
            )}

            {/* Timeblocked Schedule List */}
            {timeblockedTasks.length === 0 ? (
              <EmptyState
                title="No tasks currently scheduled"
                description="Click 'AI Optimize My Day' above to automatically time-block your pending tasks based on exam deadlines and duration."
                actionLabel="AI Optimize My Day"
                onAction={() => handleRunAiSchedule(false)}
              />
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-textSecondary font-semibold px-1">
                  <span>Assigned Evening Time Slots</span>
                  <span>{timeblockedTasks.length} Sessions Allocated</span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {timeblockedTasks.map((task) => {
                    const isDone = task.status === "Completed";
                    return (
                      <Card
                        key={task.id}
                        className={`p-4 transition-all border ${
                          isDone
                            ? "bg-slate-50/70 border-slate-200 opacity-65"
                            : "bg-white border-slate-200/90 hover:border-blue-300 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => toggleTaskStatus(task.id)}
                              className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                                isDone
                                  ? "bg-emerald-500 border-emerald-500 text-white"
                                  : "border-slate-300 hover:border-primary bg-white text-transparent"
                              }`}
                              title={isDone ? "Mark Pending" : "Mark Completed"}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </button>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-purple-50 text-secondary border border-purple-200 font-mono">
                                  {task.scheduledSlot}
                                </span>
                                <Badge
                                  variant={
                                    task.priority === "High"
                                      ? "danger"
                                      : task.priority === "Medium"
                                      ? "warning"
                                      : "neutral"
                                  }
                                  size="sm"
                                  dot
                                >
                                  {task.priority} Priority
                                </Badge>
                                <span className="text-xs text-slate-500 font-medium">
                                  {task.estimatedMinutes} mins
                                </span>
                              </div>

                              <h4
                                className={`text-sm font-semibold text-textPrimary ${
                                  isDone ? "line-through text-slate-400" : ""
                                }`}
                              >
                                {task.title}
                              </h4>
                              <p className="text-xs text-textSecondary mt-0.5">
                                {task.subject}
                              </p>
                              {task.aiReason && (
                                <p className="text-[11px] text-secondary mt-1.5 flex items-center gap-1 font-medium">
                                  <Sparkles className="w-3 h-3 shrink-0" />
                                  <span>{task.aiReason}</span>
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 sm:self-center pl-8 sm:pl-0 shrink-0">
                            <Badge
                              variant={isDone ? "success" : "primary"}
                              size="sm"
                            >
                              {task.status}
                            </Badge>

                            <Link href="/timer">
                              <Button variant="ghost" size="sm" icon={Timer}>
                                Focus
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Exams Table Section with Inline Add/Edit/Delete */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-textPrimary">
                  Upcoming Semester Exams & Midterms
                </h3>
                <p className="text-xs text-textSecondary">
                  AI Scheduler weighs these assessment dates when allocating your daily blocks.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  icon={Plus}
                  onClick={() => {
                    setExamToEdit(null);
                    setIsExamModalOpen(true);
                  }}
                >
                  Add Exam
                </Button>
                <Link href="/subjects">
                  <Button variant="ghost" size="sm" iconRight={ChevronRight}>
                    Subjects & AI
                  </Button>
                </Link>
              </div>
            </div>

            <Table
              columns={examColumns}
              data={upcomingExams}
              emptyMessage="No upcoming exams recorded. Click 'Add Exam' to track one."
            />
          </div>
        </main>
      </div>

      <ExamModal
        isOpen={isExamModalOpen}
        onClose={() => {
          setIsExamModalOpen(false);
          setExamToEdit(null);
        }}
        subjects={subjects}
        examToEdit={examToEdit}
        onSave={handleSaveExam}
      />
    </div>
  );
}
