"use client";

/**
 * Subjects, Exam Manager & AI Study Gap Analyzer Page
 * Provides full REST CRUD for academic subjects and upcoming exams,
 * alongside AI-powered readiness & study-gap diagnostics.
 */

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import SubjectModal from "../../components/SubjectModal";
import ExamModal from "../../components/ExamModal";
import ApiStatusBanner from "../../components/ApiStatusBanner";
import { useStudy } from "../../context/StudyContext";
import {
  AlertTriangle,
  BookOpen,
  BrainCircuit,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
} from "lucide-react";

export default function SubjectsInsightsPage() {
  const {
    subjects,
    upcomingExams,
    aiInsights,
    aiInsightsMeta,
    isGeneratingInsights,
    apiError,
    clearApiError,
    refreshAll,
    generateAiInsights,
    addSubject,
    updateSubject,
    deleteSubject,
    addExam,
    updateExam,
    deleteExam,
    resetWorkspace,
  } = useStudy();

  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subjectToEdit, setSubjectToEdit] = useState(null);

  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [examToEdit, setExamToEdit] = useState(null);

  const [insightsError, setInsightsError] = useState(null);

  const handleRunAiAnalysis = async (forceHeuristic = false) => {
    setInsightsError(null);
    try {
      await generateAiInsights({ forceHeuristic });
    } catch (err) {
      setInsightsError(err.message || "AI analysis failed.");
    }
  };

  const handleSaveSubject = async (payload) => {
    if (subjectToEdit) {
      await updateSubject(subjectToEdit.id, payload);
    } else {
      await addSubject(payload);
    }
  };

  const handleSaveExam = async (payload) => {
    if (examToEdit) {
      await updateExam(examToEdit.id, payload);
    } else {
      await addExam(payload);
    }
  };

  const examColumns = [
    {
      key: "subject",
      label: "Subject",
      render: (val) => <span className="font-semibold text-textPrimary">{val}</span>,
    },
    {
      key: "examName",
      label: "Assessment",
      render: (val) => <span className="text-textSecondary">{val}</span>,
    },
    {
      key: "date",
      label: "Date & Countdown",
      render: (val, row) => (
        <div className="flex flex-col">
          <span className="font-mono text-xs font-medium">{val}</span>
          <span
            className={`text-[11px] font-semibold ${
              row.daysLeft <= 7 ? "text-red-600" : "text-amber-700"
            }`}
          >
            {row.daysLeft} days left
          </span>
        </div>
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
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setExamToEdit(row);
              setIsExamModalOpen(true);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-blue-50 cursor-pointer"
            title="Edit exam"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => deleteExam(row.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-error hover:bg-red-50 cursor-pointer"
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-7 overflow-y-auto min-w-0">
          <ApiStatusBanner
            error={apiError}
            onRetry={refreshAll}
            onDismiss={clearApiError}
          />

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="secondary" size="sm">
                  AI Academic Coach
                </Badge>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-textSecondary font-medium">
                  Coursework & Exam CRUD
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-textPrimary tracking-tight">
                Subjects & AI Study Insights
              </h1>
              <p className="text-sm text-textSecondary mt-0.5">
                Track syllabus targets, manage exam dates, and diagnose study gaps with AI.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={RotateCcw}
                onClick={() => resetWorkspace("sample")}
                title="Load sample CS semester into your account"
              >
                Load Sample Semester
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => {
                  setSubjectToEdit(null);
                  setIsSubjectModalOpen(true);
                }}
              >
                Add Subject
              </Button>
            </div>
          </div>

          {/* AI Exam Readiness & Study Gap Analyzer */}
          <Card className="p-6 bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 text-white border-0 shadow-lg space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold">
                  <BrainCircuit className="w-3.5 h-3.5" />
                  <span>AI Study Gap & Exam Readiness Analyzer</span>
                </div>
                <h2 className="text-xl font-bold">
                  Personalized Syllabus & Risk Diagnosis
                </h2>
                <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                  Inspects live syllabus hours, upcoming exam deadlines, pending tasks, and Pomodoro logs to highlight at-risk courses.
                </p>
              </div>

              <Button
                variant="primary"
                size="md"
                disabled={isGeneratingInsights}
                onClick={() => handleRunAiAnalysis(false)}
                icon={isGeneratingInsights ? Loader2 : Sparkles}
                className={`shrink-0 shadow-md ${
                  isGeneratingInsights ? "[&>svg]:animate-spin" : ""
                }`}
              >
                {isGeneratingInsights
                  ? "Analyzing Progress..."
                  : "Analyze Readiness with AI"}
              </Button>
            </div>

            {insightsError && (
              <div className="p-3.5 rounded-xl bg-amber-500/20 border border-amber-300/40 text-xs text-amber-100 flex flex-wrap items-center justify-between gap-2">
                <span>{insightsError}</span>
                <button
                  type="button"
                  onClick={() => handleRunAiAnalysis(true)}
                  className="font-bold underline cursor-pointer"
                >
                  Run Local Heuristic Analysis
                </button>
              </div>
            )}

            {aiInsights && (
              <div className="pt-4 border-t border-white/15 space-y-4 animate-fade-in">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                      Overall Standing:
                    </span>
                    <Badge
                      variant={
                        aiInsights.overallStatus === "On Track"
                          ? "success"
                          : aiInsights.overallStatus === "Attention Needed"
                          ? "warning"
                          : "danger"
                      }
                      size="md"
                    >
                      {aiInsights.overallStatus}
                    </Badge>
                  </div>
                  {aiInsightsMeta && (
                    <span className="text-[11px] text-blue-200 font-mono">
                      Engine:{" "}
                      {aiInsightsMeta.mode === "live-ai"
                        ? `${aiInsightsMeta.provider} (${aiInsightsMeta.model})`
                        : "Smart Heuristic Mode"}
                    </span>
                  )}
                </div>

                <p className="text-sm text-white/95 leading-relaxed bg-white/10 rounded-xl p-3.5">
                  {aiInsights.readinessSummary}
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* At-Risk Subjects */}
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Subjects Needing Attention</span>
                    </h4>
                    {(aiInsights.atRiskSubjects || []).length === 0 ? (
                      <p className="text-xs text-emerald-200">
                        All subjects are currently well on track!
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {aiInsights.atRiskSubjects.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg bg-white/10 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <strong className="text-white">
                                {item.code ? `${item.code} – ` : ""}
                                {item.subject}
                              </strong>
                              <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 font-mono text-[10px] font-bold">
                                +{item.recommendedHoursToday}h/day
                              </span>
                            </div>
                            <p className="text-blue-100 text-[11px]">
                              {item.reason}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Top Recommended Actions */}
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Highest-ROI Next Actions</span>
                    </h4>
                    <ul className="space-y-2">
                      {(aiInsights.topActions || []).map((action, idx) => (
                        <li
                          key={idx}
                          className="p-2.5 rounded-lg bg-white/10 text-xs text-blue-50 leading-relaxed"
                        >
                          {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Enrolled Subjects Grid (CRUD) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-textPrimary">
                Enrolled Courses ({subjects.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map((subj) => {
                const remaining = Math.max(
                  0,
                  parseFloat((subj.targetHours - subj.completedHours).toFixed(1))
                );
                return (
                  <Card
                    key={subj.id}
                    hoverable
                    className="p-5 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <span
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-white"
                          style={{ backgroundColor: subj.color }}
                        >
                          {subj.code}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSubjectToEdit(subj);
                              setIsSubjectModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-blue-50 cursor-pointer"
                            title="Edit subject"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSubject(subj.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-error hover:bg-red-50 cursor-pointer"
                            title="Delete subject"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-textPrimary leading-snug">
                        {subj.name}
                      </h3>
                      <p className="text-xs text-textSecondary mt-1 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                        <span>{subj.instructor}</span>
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          {subj.completedHours}h / {subj.targetHours}h ({remaining}h left)
                        </span>
                        <span className="font-mono font-bold text-textPrimary">
                          {subj.syllabusProgress}%
                        </span>
                      </div>

                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${subj.syllabusProgress}%`,
                            backgroundColor: subj.color,
                          }}
                        />
                      </div>

                      <div className="pt-1 flex justify-end">
                        <Link href="/timer">
                          <Button variant="ghost" size="sm" icon={Timer}>
                            Start Pomodoro
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Upcoming Exams Management Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-textPrimary">
                  Upcoming Exams & Assessments ({upcomingExams.length})
                </h2>
                <p className="text-xs text-textSecondary">
                  Add, update, or remove exam deadlines tracked by the AI scheduler.
                </p>
              </div>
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
            </div>

            <Table
              columns={examColumns}
              data={upcomingExams}
              emptyMessage="No upcoming exams scheduled."
            />
          </div>
        </main>
      </div>

      <SubjectModal
        isOpen={isSubjectModalOpen}
        onClose={() => {
          setIsSubjectModalOpen(false);
          setSubjectToEdit(null);
        }}
        subjectToEdit={subjectToEdit}
        onSave={handleSaveSubject}
      />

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
