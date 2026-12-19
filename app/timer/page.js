"use client";

/**
 * @owner Student 1
 * Pomodoro Focus Timer with subject selector, interactive countdown,
 * AI-generated active-recall focus checkpoints, and REST-persisted study session logs.
 */

import React, { useEffect, useRef, useState } from "react";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Badge from "../../components/Badge";
import ApiStatusBanner from "../../components/ApiStatusBanner";
import { useStudy } from "../../context/StudyContext";
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  Sparkles,
  Flame,
  Coffee,
  Brain,
  Loader2,
  Clock,
  History,
} from "lucide-react";

const TIMER_MODES = {
  POMODORO: { label: "Focus Deep Work", seconds: 25 * 60 },
  SHORT_BREAK: { label: "Short Break", seconds: 5 * 60 },
  LONG_BREAK: { label: "Long Break", seconds: 15 * 60 },
};

export default function TimerPage() {
  const {
    subjects,
    sessions,
    logStudySession,
    generateAiInsights,
    aiInsights,
    aiInsightsMeta,
    isGeneratingInsights,
    isMutating,
    apiError,
    clearApiError,
    refreshAll,
  } = useStudy();

  const [activeMode, setActiveMode] = useState("POMODORO");
  const [timeLeft, setTimeLeft] = useState(TIMER_MODES.POMODORO.seconds);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(
    subjects[0]?.name || "Data Structures & Algorithms"
  );
  const [sessionNotes, setSessionNotes] = useState("");
  const [sessionCompletedNotice, setSessionCompletedNotice] = useState(false);
  const [coachError, setCoachError] = useState(null);

  const timerRef = useRef(null);

  useEffect(() => {
    if (subjects.length > 0 && !subjects.some((s) => s.name === selectedSubject)) {
      setSelectedSubject(subjects[0].name);
    }
  }, [subjects, selectedSubject]);

  useEffect(() => {
    if (!isRunning) {
      clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  // Handle natural countdown completion cleanly
  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      if (activeMode === "POMODORO") {
        logStudySession(
          selectedSubject,
          25,
          sessionNotes.trim() || "Completed 25m Pomodoro block"
        )
          .then(() => {
            setSessionCompletedNotice(true);
            setSessionNotes("");
          })
          .catch(() => {});
      }
    }
  }, [timeLeft, isRunning, activeMode, selectedSubject, sessionNotes, logStudySession]);

  const handleModeChange = (modeKey) => {
    setIsRunning(false);
    setActiveMode(modeKey);
    setTimeLeft(TIMER_MODES[modeKey].seconds);
    setSessionCompletedNotice(false);
  };

  const toggleStartPause = () => {
    setIsRunning((prev) => !prev);
    setSessionCompletedNotice(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_MODES[activeMode].seconds);
    setSessionCompletedNotice(false);
  };

  const handleManualLog = async () => {
    const elapsedMinutes = Math.max(
      5,
      Math.round((TIMER_MODES[activeMode].seconds - timeLeft) / 60) || 25
    );
    try {
      await logStudySession(
        selectedSubject,
        elapsedMinutes,
        sessionNotes.trim() || `Logged ${elapsedMinutes}m focused sprint`
      );
      setSessionCompletedNotice(true);
      setSessionNotes("");
      resetTimer();
    } catch {
      // Error surfaced via toast/banner
    }
  };

  const handleGenerateFocusPlan = async (forceHeuristic = false) => {
    setCoachError(null);
    try {
      await generateAiInsights({
        focusSubject: selectedSubject,
        forceHeuristic,
      });
    } catch (err) {
      setCoachError(err.message || "Failed to generate active-recall plan.");
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(
    seconds
  ).padStart(2, "0")}`;

  const currentSubjectObj = subjects.find((s) => s.name === selectedSubject);
  const totalModeSeconds = TIMER_MODES[activeMode].seconds;
  const progressPct = Math.round(
    ((totalModeSeconds - timeLeft) / totalModeSeconds) * 100
  );

  const recallPrompts =
    aiInsights?.focusSubject === selectedSubject
      ? aiInsights?.sessionActiveRecallPrompts
      : null;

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

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="success" size="sm">
                  Deep Work + Active Recall
                </Badge>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-textSecondary font-medium">
                  REST-Persisted Session Tracking
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-textPrimary tracking-tight">
                Pomodoro Focus Timer
              </h1>
              <p className="text-sm text-textSecondary mt-0.5">
                Pair distraction-free 25-minute intervals with AI active-recall checkpoints.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="px-3.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800 flex items-center gap-1.5 shadow-sm">
                <Flame className="w-4 h-4 text-accent fill-accent" />
                <span>{sessions.length} Total Logged Sprints</span>
              </div>
            </div>
          </div>

          {/* Success Banner */}
          {sessionCompletedNotice && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold">Focus Session Logged!</h4>
                  <p className="text-xs text-emerald-800">
                    Added study hours to <strong>{selectedSubject}</strong> and saved to your session history.
                  </p>
                </div>
              </div>
              <Button
                variant="success"
                size="sm"
                onClick={() => setSessionCompletedNotice(false)}
              >
                Dismiss
              </Button>
            </div>
          )}

          {/* Main Grid: Timer on Left/Center, AI Active Recall & Logs on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-6">
              <Card className="p-6 sm:p-9 border-2 border-slate-200 bg-white text-center shadow-lg relative overflow-hidden">
                <div
                  className="absolute top-0 left-0 right-0 h-1.5 transition-colors"
                  style={{
                    backgroundColor: currentSubjectObj?.color || "#2563EB",
                  }}
                />

                {/* Mode Switcher Tabs */}
                <div className="inline-flex flex-wrap justify-center items-center gap-1.5 p-1 rounded-xl bg-slate-100 mb-7 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => handleModeChange("POMODORO")}
                    className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeMode === "POMODORO"
                        ? "bg-white text-primary shadow-sm font-bold"
                        : "text-textSecondary hover:text-textPrimary"
                    }`}
                  >
                    <Brain className="w-3.5 h-3.5" />
                    Focus (25m)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange("SHORT_BREAK")}
                    className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeMode === "SHORT_BREAK"
                        ? "bg-white text-emerald-600 shadow-sm font-bold"
                        : "text-textSecondary hover:text-textPrimary"
                    }`}
                  >
                    <Coffee className="w-3.5 h-3.5" />
                    Short Break (5m)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange("LONG_BREAK")}
                    className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeMode === "LONG_BREAK"
                        ? "bg-white text-purple-600 shadow-sm font-bold"
                        : "text-textSecondary hover:text-textPrimary"
                    }`}
                  >
                    <Coffee className="w-3.5 h-3.5" />
                    Long Break (15m)
                  </button>
                </div>

                {/* Subject Selector & Session Goal */}
                <div className="max-w-md mx-auto mb-6 text-left space-y-3">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                      Select Study Subject to Credit:
                    </label>
                    <select
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-semibold text-textPrimary focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none cursor-pointer"
                    >
                      {subjects.map((subj) => (
                        <option key={subj.id} value={subj.name}>
                          {subj.code} — {subj.name} ({subj.syllabusProgress}% done)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">
                      What will you accomplish in this sprint? (Optional)
                    </label>
                    <input
                      type="text"
                      value={sessionNotes}
                      onChange={(e) => setSessionNotes(e.target.value)}
                      placeholder="e.g. Trace AVL rotations and code insert()"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-textPrimary outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                </div>

                {/* Big Digital Countdown */}
                <div className="py-5 sm:py-6">
                  <div className="text-6xl sm:text-7xl font-black font-mono tracking-tight text-textPrimary select-none">
                    {formattedTime}
                  </div>
                  <p className="text-xs font-semibold text-slate-400 mt-2 uppercase tracking-widest">
                    {TIMER_MODES[activeMode].label}
                  </p>

                  <div className="w-64 max-w-full mx-auto bg-slate-100 rounded-full h-2 mt-5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 bg-primary"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={resetTimer}
                    icon={RotateCcw}
                  >
                    Reset
                  </Button>

                  <Button
                    id="timer-toggle-btn"
                    variant={isRunning ? "secondary" : "primary"}
                    size="lg"
                    onClick={toggleStartPause}
                    icon={isRunning ? Pause : Play}
                    className="px-8 text-base shadow-md"
                  >
                    {isRunning ? "Pause" : "Start Focus"}
                  </Button>

                  <Button
                    id="log-session-btn"
                    variant="success"
                    size="lg"
                    disabled={isMutating}
                    onClick={handleManualLog}
                    icon={isMutating ? Loader2 : CheckCircle}
                    className={isMutating ? "[&>svg]:animate-spin" : ""}
                  >
                    Log Session
                  </Button>
                </div>
              </Card>

              {/* Subject Progress Summary */}
              {currentSubjectObj && (
                <Card className="p-5 bg-white border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
                      style={{ backgroundColor: currentSubjectObj.color }}
                    >
                      {currentSubjectObj.code.slice(0, 3)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-textPrimary">
                        {currentSubjectObj.name}
                      </h4>
                      <p className="text-xs text-textSecondary">
                        Instructor: {currentSubjectObj.instructor} • Completed:{" "}
                        <strong>{currentSubjectObj.completedHours}h</strong> /{" "}
                        {currentSubjectObj.targetHours}h
                      </p>
                    </div>
                  </div>

                  <div className="text-right self-end sm:self-center">
                    <span className="text-xs text-slate-500 block">
                      Syllabus Covered
                    </span>
                    <span className="text-base font-extrabold text-primary font-mono">
                      {currentSubjectObj.syllabusProgress}%
                    </span>
                  </div>
                </Card>
              )}
            </div>

            {/* Right Column: AI Active Recall Coach & Session History */}
            <div className="lg:col-span-5 space-y-6">
              {/* AI Active-Recall Sprint Coach */}
              <Card className="p-5 bg-gradient-to-b from-purple-50/70 to-white border-purple-200 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-secondary font-bold text-xs uppercase tracking-wider mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Active-Recall Coach</span>
                    </div>
                    <h3 className="text-base font-bold text-textPrimary">
                      25-Min Study Checkpoints
                    </h3>
                    <p className="text-xs text-textSecondary mt-0.5">
                      Generate exam-focused recall prompts for{" "}
                      <strong>{selectedSubject}</strong> before starting your sprint.
                    </p>
                  </div>
                  {aiInsightsMeta && recallPrompts && (
                    <Badge
                      variant={
                        aiInsightsMeta.mode === "live-ai"
                          ? "secondary"
                          : "neutral"
                      }
                      size="sm"
                    >
                      {aiInsightsMeta.mode === "live-ai"
                        ? aiInsightsMeta.provider
                        : "Heuristic"}
                    </Badge>
                  )}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isGeneratingInsights}
                  onClick={() => handleGenerateFocusPlan(false)}
                  icon={isGeneratingInsights ? Loader2 : Sparkles}
                  className={`w-full ${
                    isGeneratingInsights ? "[&>svg]:animate-spin" : ""
                  }`}
                >
                  {isGeneratingInsights
                    ? "Generating Recall Prompts..."
                    : "Generate Active-Recall Plan"}
                </Button>

                {coachError && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                    <p>{coachError}</p>
                    <button
                      type="button"
                      onClick={() => handleGenerateFocusPlan(true)}
                      className="font-semibold text-primary hover:underline cursor-pointer"
                    >
                      Use Smart Heuristic Mode
                    </button>
                  </div>
                )}

                {recallPrompts && recallPrompts.length > 0 && (
                  <ul className="space-y-2 pt-1">
                    {recallPrompts.map((prompt, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-xl bg-white border border-purple-100 text-xs text-textPrimary flex items-start gap-2.5 shadow-sm"
                      >
                        <span className="w-5 h-5 rounded-full bg-purple-100 text-secondary font-bold flex items-center justify-center shrink-0 text-[11px]">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{prompt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              {/* Recent Persisted Study Sessions Log */}
              <Card className="p-5 bg-white border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-textPrimary flex items-center gap-2">
                    <History className="w-4 h-4 text-primary" />
                    <span>Recent Focus Sessions</span>
                  </h3>
                  <Badge variant="neutral" size="sm">
                    {sessions.length} logged
                  </Badge>
                </div>

                {sessions.length === 0 ? (
                  <p className="text-xs text-textSecondary py-4 text-center">
                    No focus sessions logged yet. Start a Pomodoro above!
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {sessions.slice(0, 8).map((sess) => (
                      <div
                        key={sess.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-textPrimary truncate">
                            {sess.subject}
                          </p>
                          <p className="text-[11px] text-textSecondary mt-0.5 line-clamp-1">
                            {sess.notes}
                          </p>
                        </div>
                        <span className="text-xs font-mono font-bold text-primary bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md shrink-0 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {sess.minutes}m
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
