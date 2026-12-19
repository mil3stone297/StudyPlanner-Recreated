"use client";

/**
 * Dedicated StudyFlow AI Chatbot page with live academic sidebar context
 * and actionable study assistance.
 */

import React from "react";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import StudyChatbot from "../../components/StudyChatbot";
import { useStudy } from "../../context/StudyContext";
import { BookOpen, Calendar, Sparkles } from "lucide-react";

export default function ChatPage() {
  const { pendingTasks, upcomingExams, subjects } = useStudy();

  const nearestExams = [...upcomingExams]
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar className="hidden md:flex" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto min-w-0">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="secondary" size="sm">
                  Conversational AI Tutor
                </Badge>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-textSecondary font-medium">
                  Context-Aware Study Assistant
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-textPrimary tracking-tight">
                StudyFlow AI Chatbot
              </h1>
              <p className="text-sm text-textSecondary mt-0.5">
                Ask CS concept questions, analyze exam urgency, create tasks, or trigger time-blocking from chat.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <StudyChatbot />
            </div>

            <div className="lg:col-span-4 space-y-4">
              <Card className="p-4 sm:p-5 bg-white border-slate-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                  <Sparkles className="w-4 h-4" />
                  <span>Live Context Shared With AI</span>
                </div>
                <p className="text-xs text-textSecondary leading-relaxed">
                  Unlike a generic chatbot, StudyFlow AI reads your active workspace so every answer fits your real workload:
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-blue-50/80 border border-blue-100">
                    <span className="text-slate-500 block text-[11px]">
                      Pending Tasks
                    </span>
                    <strong className="text-base text-primary font-extrabold">
                      {pendingTasks.length}
                    </strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-purple-50/80 border border-purple-100">
                    <span className="text-slate-500 block text-[11px]">
                      Active Courses
                    </span>
                    <strong className="text-base text-secondary font-extrabold">
                      {subjects.length}
                    </strong>
                  </div>
                </div>
              </Card>

              <Card className="p-4 sm:p-5 bg-white border-slate-200 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  <span>Nearest Deadlines</span>
                </h3>
                {nearestExams.length === 0 ? (
                  <p className="text-xs text-textSecondary">
                    No upcoming exams tracked.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {nearestExams.map((exam) => (
                      <div
                        key={exam.id}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-textPrimary truncate flex items-center gap-1">
                            <BookOpen className="w-3 h-3 text-primary shrink-0" />
                            <span className="truncate">{exam.subject}</span>
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {exam.examName}
                          </p>
                        </div>
                        <Badge
                          variant={exam.daysLeft <= 7 ? "danger" : "warning"}
                          size="sm"
                        >
                          {exam.daysLeft}d
                        </Badge>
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
