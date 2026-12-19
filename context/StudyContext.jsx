"use client";

/**
 * @owner Student 1
 * Study Context providing REST-API-backed CRUD state management for subjects, tasks,
 * upcoming exams, Pomodoro study logs, and AI-powered scheduling/insights.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  mockStudySessions,
  mockSubjects,
  mockTasks,
  mockUpcomingExams,
} from "../data/dummyData";

const StudyContext = createContext(null);

async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      payload?.error || `Request failed with status ${res.status}`
    );
    err.status = res.status;
    err.payload = payload;
    throw err;
  }
  return payload;
}

export function StudyProvider({ children }) {
  const [subjects, setSubjects] = useState(mockSubjects);
  const [tasks, setTasks] = useState(mockTasks);
  const [upcomingExams, setUpcomingExams] = useState(mockUpcomingExams);
  const [sessions, setSessions] = useState(mockStudySessions);
  const [todayStudiedMinutes, setTodayStudiedMinutes] = useState(135);
  const [isAutoScheduled, setIsAutoScheduled] = useState(false);
  const [lastScheduledTime, setLastScheduledTime] = useState(null);
  const [lastAiStrategy, setLastAiStrategy] = useState(null);

  const [aiStatus, setAiStatus] = useState({
    liveAiConfigured: false,
    activeProvider: "heuristic",
  });
  const [aiInsights, setAiInsights] = useState(null);
  const [aiInsightsMeta, setAiInsightsMeta] = useState(null);

  const INITIAL_CHAT_WELCOME = {
    id: "msg_welcome",
    role: "assistant",
    content:
      "Hi! I'm **StudyFlow AI**, your context-aware study chatbot. I can see your subjects, upcoming exams, and pending tasks — ask me what to study tonight, explain CS concepts, create tasks, or optimize your schedule.",
    quickReplies: [
      "What should I study first tonight?",
      "Plan my evening study schedule",
      "Explain OS Deadlock conditions",
    ],
    action: null,
  };
  const [chatMessages, setChatMessages] = useState([INITIAL_CHAT_WELCOME]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Loading & Error states
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [isAiScheduling, setIsAiScheduling] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshAll = useCallback(async () => {
    setIsLoadingData(true);
    setApiError(null);
    try {
      const [tasksRes, subjectsRes, examsRes, sessionsRes, healthRes] =
        await Promise.all([
          apiRequest("/api/tasks"),
          apiRequest("/api/subjects"),
          apiRequest("/api/exams"),
          apiRequest("/api/sessions"),
          apiRequest("/api/health"),
        ]);

      setTasks(tasksRes.tasks || []);
      setTodayStudiedMinutes(tasksRes.todayStudiedMinutes ?? 135);
      setIsAutoScheduled(Boolean(tasksRes.isAutoScheduled));
      setLastScheduledTime(tasksRes.lastScheduledTime || null);
      setLastAiStrategy(tasksRes.lastAiStrategy || null);

      setSubjects(subjectsRes.subjects || []);
      setUpcomingExams(examsRes.exams || []);
      setSessions(sessionsRes.sessions || []);

      if (healthRes?.ai) {
        setAiStatus(healthRes.ai);
      }
    } catch (error) {
      setApiError(
        error.message || "Unable to connect to StudyFlow REST API."
      );
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // TASK CRUD
  const addTask = async (newTask) => {
    setIsMutating(true);
    setApiError(null);
    try {
      const data = await apiRequest("/api/tasks", {
        method: "POST",
        body: JSON.stringify(newTask),
      });
      setTasks((prev) => [data.task, ...prev]);
      showToast("Study task created and saved.");
      return data.task;
    } catch (error) {
      setApiError(error.message);
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const updateTask = async (id, updates) => {
    setIsMutating(true);
    setApiError(null);
    try {
      const data = await apiRequest(`/api/tasks/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
      showToast("Task updated.");
      return data.task;
    } catch (error) {
      setApiError(error.message);
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const toggleTaskStatus = async (id) => {
    const existing = tasks.find((t) => t.id === id);
    if (!existing) return;
    const nextStatus = existing.status === "Pending" ? "Completed" : "Pending";
    try {
      const data = await apiRequest(`/api/tasks/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
      showToast(
        nextStatus === "Completed"
          ? "Task marked as completed!"
          : "Task moved back to pending."
      );
    } catch (error) {
      setApiError(error.message);
      showToast(error.message, "error");
    }
  };

  const toggleSubtask = async (taskId, subtaskId) => {
    const existing = tasks.find((t) => t.id === taskId);
    if (!existing || !Array.isArray(existing.subtasks)) return;
    const updatedSubtasks = existing.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, done: !st.done } : st
    );
    try {
      const data = await apiRequest(`/api/tasks/${encodeURIComponent(taskId)}`, {
        method: "PATCH",
        body: JSON.stringify({ subtasks: updatedSubtasks }),
      });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? data.task : t)));
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const deleteTask = async (id) => {
    setIsMutating(true);
    try {
      await apiRequest(`/api/tasks/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast("Task deleted.");
    } catch (error) {
      setApiError(error.message);
      showToast(error.message, "error");
    } finally {
      setIsMutating(false);
    }
  };

  // SCHEDULING (Deterministic & AI)
  const autoScheduleTasks = async () => {
    setIsAiScheduling(true);
    setApiError(null);
    try {
      const data = await apiRequest("/api/tasks/schedule", {
        method: "POST",
      });
      setTasks(data.tasks || []);
      setIsAutoScheduled(Boolean(data.isAutoScheduled));
      setLastScheduledTime(data.lastScheduledTime);
      setLastAiStrategy(null);
      showToast("Evening study blocks auto-scheduled!");
    } catch (error) {
      setApiError(error.message);
      showToast(error.message, "error");
    } finally {
      setIsAiScheduling(false);
    }
  };

  const aiScheduleTasks = async (preferences = {}) => {
    setIsAiScheduling(true);
    setApiError(null);
    try {
      const data = await apiRequest("/api/ai/schedule", {
        method: "POST",
        body: JSON.stringify(preferences),
      });
      setTasks(data.tasks || []);
      setIsAutoScheduled(Boolean(data.isAutoScheduled));
      setLastScheduledTime(data.lastScheduledTime);
      setLastAiStrategy(data.lastAiStrategy || null);
      showToast(
        data.meta?.mode === "live-ai"
          ? `Schedule optimized via ${data.meta.provider.toUpperCase()} AI!`
          : "Smart AI schedule generated!"
      );
      return data;
    } catch (error) {
      setApiError(error.message);
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsAiScheduling(false);
    }
  };

  const clearAutoSchedule = async () => {
    setIsAiScheduling(true);
    try {
      const data = await apiRequest("/api/tasks/schedule", {
        method: "DELETE",
      });
      setTasks(data.tasks || []);
      setIsAutoScheduled(false);
      setLastAiStrategy(null);
      showToast("Cleared scheduled time slots.");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setIsAiScheduling(false);
    }
  };

  // AI TASK ASSIST & INSIGHTS
  const requestAiTaskAssist = async ({ title, notes, forceHeuristic = false }) => {
    return apiRequest("/api/ai/task-assist", {
      method: "POST",
      body: JSON.stringify({ title, notes, forceHeuristic }),
    });
  };

  const generateAiInsights = async ({
    focusSubject = "",
    forceHeuristic = false,
  } = {}) => {
    setIsGeneratingInsights(true);
    setApiError(null);
    try {
      const data = await apiRequest("/api/ai/study-insights", {
        method: "POST",
        body: JSON.stringify({ focusSubject, forceHeuristic }),
      });
      setAiInsights(data.insights);
      setAiInsightsMeta(data.meta);
      return data;
    } catch (error) {
      setApiError(error.message);
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  // AI STUDY CHATBOT
  const sendChatMessage = async ({ message, forceHeuristic = false }) => {
    const userMsg = {
      id: `msg_u_${Date.now()}`,
      role: "user",
      content: message,
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setIsChatLoading(true);
    setApiError(null);

    try {
      const data = await apiRequest("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message,
          forceHeuristic,
          history: nextHistory.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const assistantMsg = {
        id: `msg_a_${Date.now()}`,
        role: "assistant",
        content: data.reply,
        quickReplies: data.quickReplies || [],
        action: data.action || null,
        meta: data.meta || null,
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
      return data;
    } catch (error) {
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsChatLoading(false);
    }
  };

  const markChatActionDone = (msgId, doneLabel) => {
    setChatMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, actionDoneLabel: doneLabel } : m
      )
    );
  };

  const clearChatHistory = () => {
    setChatMessages([
      {
        ...INITIAL_CHAT_WELCOME,
        id: `msg_welcome_${Date.now()}`,
      },
    ]);
  };

  // SUBJECTS CRUD
  const addSubject = async (subjectData) => {
    setIsMutating(true);
    try {
      const data = await apiRequest("/api/subjects", {
        method: "POST",
        body: JSON.stringify(subjectData),
      });
      setSubjects((prev) => [...prev, data.subject]);
      showToast(`Added ${data.subject.code} – ${data.subject.name}.`);
      return data.subject;
    } catch (error) {
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const updateSubject = async (id, updates) => {
    setIsMutating(true);
    try {
      const data = await apiRequest(`/api/subjects/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      setSubjects((prev) =>
        prev.map((s) => (s.id === id ? data.subject : s))
      );
      // Sync exam coverages
      const examsRes = await apiRequest("/api/exams");
      setUpcomingExams(examsRes.exams || []);
      showToast("Subject updated.");
      return data.subject;
    } catch (error) {
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const deleteSubject = async (id) => {
    setIsMutating(true);
    try {
      await apiRequest(`/api/subjects/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      showToast("Subject removed.");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setIsMutating(false);
    }
  };

  // EXAMS CRUD
  const addExam = async (examData) => {
    setIsMutating(true);
    try {
      const data = await apiRequest("/api/exams", {
        method: "POST",
        body: JSON.stringify(examData),
      });
      const examsRes = await apiRequest("/api/exams");
      setUpcomingExams(examsRes.exams || []);
      showToast(`Exam "${data.exam.examName}" added.`);
      return data.exam;
    } catch (error) {
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const updateExam = async (id, updates) => {
    setIsMutating(true);
    try {
      await apiRequest(`/api/exams/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      const examsRes = await apiRequest("/api/exams");
      setUpcomingExams(examsRes.exams || []);
      showToast("Exam updated.");
    } catch (error) {
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const deleteExam = async (id) => {
    setIsMutating(true);
    try {
      await apiRequest(`/api/exams/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setUpcomingExams((prev) => prev.filter((e) => e.id !== id));
      showToast("Exam deleted.");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setIsMutating(false);
    }
  };

  // POMODORO STUDY SESSION LOGGING
  const logStudySession = async (
    subjectName,
    minutes = 25,
    notes = "Deep-work Pomodoro block"
  ) => {
    setIsMutating(true);
    try {
      const data = await apiRequest("/api/sessions", {
        method: "POST",
        body: JSON.stringify({
          subject: subjectName,
          minutes,
          notes,
          mode: "POMODORO",
        }),
      });
      if (data.subjects) setSubjects(data.subjects);
      if (data.exams) setUpcomingExams(data.exams);
      if (data.session) setSessions((prev) => [data.session, ...prev]);
      if (typeof data.todayStudiedMinutes === "number") {
        setTodayStudiedMinutes(data.todayStudiedMinutes);
      }
      showToast(`Logged ${minutes}m study session for ${subjectName}.`);
      return data.session;
    } catch (error) {
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  const resetWorkspace = async () => {
    setIsMutating(true);
    try {
      const data = await apiRequest("/api/reset", { method: "POST" });
      setSubjects(data.subjects || []);
      setTasks(data.tasks || []);
      setUpcomingExams(data.exams || []);
      setSessions(data.sessions || []);
      setTodayStudiedMinutes(data.todayStudiedMinutes ?? 135);
      setIsAutoScheduled(false);
      setLastScheduledTime(null);
      setLastAiStrategy(null);
      setAiInsights(null);
      showToast("Workspace reset to default dataset.");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setIsMutating(false);
    }
  };

  // Aggregated analytics for Dashboard
  const pendingTasks = tasks.filter((t) => t.status === "Pending");
  const completedTasks = tasks.filter((t) => t.status === "Completed");
  const highPriorityPendingCount = pendingTasks.filter(
    (t) => t.priority === "High"
  ).length;
  const scheduledTasks = tasks.filter(
    (t) => t.scheduledSlot !== null && t.status === "Pending"
  );
  const averageSyllabusProgress = Math.round(
    subjects.reduce((acc, curr) => acc + curr.syllabusProgress, 0) /
      (subjects.length || 1)
  );

  return (
    <StudyContext.Provider
      value={{
        subjects,
        tasks,
        upcomingExams,
        sessions,
        todayStudiedMinutes,
        isAutoScheduled,
        lastScheduledTime,
        lastAiStrategy,
        aiStatus,
        aiInsights,
        aiInsightsMeta,
        isLoadingData,
        isMutating,
        isAiScheduling,
        isGeneratingInsights,
        chatMessages,
        isChatLoading,
        apiError,
        toast,
        pendingTasks,
        completedTasks,
        highPriorityPendingCount,
        scheduledTasks,
        averageSyllabusProgress,
        refreshAll,
        clearApiError: () => setApiError(null),
        showToast,
        dismissToast,
        addTask,
        updateTask,
        toggleTaskStatus,
        toggleSubtask,
        deleteTask,
        autoScheduleTasks,
        aiScheduleTasks,
        clearAutoSchedule,
        requestAiTaskAssist,
        generateAiInsights,
        sendChatMessage,
        markChatActionDone,
        clearChatHistory,
        addSubject,
        updateSubject,
        deleteSubject,
        addExam,
        updateExam,
        deleteExam,
        logStudySession,
        resetWorkspace,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error("useStudy must be used within a StudyProvider");
  }
  return context;
}
