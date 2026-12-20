"use client";

/**
 * Study Context backed by Neon Postgres + Clerk-authenticated REST APIs.
 * Every user's subjects, tasks, exams, sessions, settings, and chat messages are fully isolated.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth as useClerkAuth } from "@clerk/nextjs";
import { useAuth } from "./AuthContext";

const StudyContext = createContext(null);

const WELCOME_MESSAGE = {
  id: "msg_welcome",
  role: "assistant",
  content:
    "Hi! I'm **StudyFlow AI**, your private study assistant. I read your enrolled subjects, upcoming exams, and pending tasks — ask me what to study tonight, explain CS concepts, create tasks, or optimize your schedule.",
  quickReplies: [
    "What should I study first tonight?",
    "Plan my evening study schedule",
    "Explain OS Deadlock conditions",
  ],
  action: null,
};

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
  const { isLoaded: clerkLoaded, isSignedIn } = useClerkAuth();
  const { updateProfile } = useAuth();

  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [todayStudiedMinutes, setTodayStudiedMinutes] = useState(0);
  const [studyStreakDays, setStudyStreakDays] = useState(0);
  const [isAutoScheduled, setIsAutoScheduled] = useState(false);
  const [lastScheduledTime, setLastScheduledTime] = useState(null);
  const [lastAiStrategy, setLastAiStrategy] = useState(null);

  const [aiStatus, setAiStatus] = useState({
    liveAiConfigured: false,
    activeProvider: "heuristic",
  });
  const [aiInsights, setAiInsights] = useState(null);
  const [aiInsightsMeta, setAiInsightsMeta] = useState(null);

  const [chatMessages, setChatMessages] = useState([WELCOME_MESSAGE]);
  const [isChatLoading, setIsChatLoading] = useState(false);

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
    if (!clerkLoaded) return;

    // Fetch public AI health regardless of sign-in state
    apiRequest("/api/health")
      .then((healthRes) => {
        if (healthRes?.ai) setAiStatus(healthRes.ai);
      })
      .catch(() => {});

    if (!isSignedIn) {
      setSubjects([]);
      setTasks([]);
      setUpcomingExams([]);
      setSessions([]);
      setTodayStudiedMinutes(0);
      setStudyStreakDays(0);
      setIsAutoScheduled(false);
      setLastScheduledTime(null);
      setLastAiStrategy(null);
      setChatMessages([WELCOME_MESSAGE]);
      setIsLoadingData(false);
      setApiError(null);
      return;
    }

    setIsLoadingData(true);
    setApiError(null);
    try {
      const [
        tasksRes,
        subjectsRes,
        examsRes,
        sessionsRes,
        profileRes,
        chatRes,
      ] = await Promise.all([
        apiRequest("/api/tasks"),
        apiRequest("/api/subjects"),
        apiRequest("/api/exams"),
        apiRequest("/api/sessions"),
        apiRequest("/api/profile"),
        apiRequest("/api/ai/chat"),
      ]);

      setTasks(tasksRes.tasks || []);
      setTodayStudiedMinutes(tasksRes.todayStudiedMinutes ?? 0);
      setStudyStreakDays(
        tasksRes.studyStreakDays ?? sessionsRes.studyStreakDays ?? 0
      );
      setIsAutoScheduled(Boolean(tasksRes.isAutoScheduled));
      setLastScheduledTime(tasksRes.lastScheduledTime || null);
      setLastAiStrategy(tasksRes.lastAiStrategy || null);

      setSubjects(subjectsRes.subjects || []);
      setUpcomingExams(examsRes.exams || []);
      setSessions(sessionsRes.sessions || []);

      if (chatRes?.messages?.length > 0) {
        setChatMessages(chatRes.messages);
      } else {
        setChatMessages([WELCOME_MESSAGE]);
      }

      if (profileRes?.settings) {
        updateProfile({
          dailyTargetHours: profileRes.settings.dailyTargetHours,
          semester: profileRes.settings.semester,
          major: profileRes.settings.major,
          studyStreakDays:
            tasksRes.studyStreakDays ?? sessionsRes.studyStreakDays ?? 0,
        });
      }
    } catch (error) {
      setApiError(error.message || "Unable to connect to StudyFlow database.");
    } finally {
      setIsLoadingData(false);
    }
  }, [clerkLoaded, isSignedIn, updateProfile]);

  useEffect(() => {
    if (!clerkLoaded) return;
    refreshAll();
    // Only re-fetch workspace when Clerk finishes loading or sign-in state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clerkLoaded, isSignedIn]);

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
      showToast("Study task saved to your account.");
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
      const data = await apiRequest(
        `/api/tasks/${encodeURIComponent(taskId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ subtasks: updatedSubtasks }),
        }
      );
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

  // SCHEDULING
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

  // AI FEATURES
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

  // AI CHATBOT (Persisted per user in Postgres)
  const sendChatMessage = async ({ message, forceHeuristic = false }) => {
    const tempId = `msg_temp_${Date.now()}`;
    const optimisticUserMsg = {
      id: tempId,
      role: "user",
      content: message,
    };
    const nextHistory = [...chatMessages, optimisticUserMsg];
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

      setChatMessages((prev) => {
        const replaced = prev.map((m) =>
          m.id === tempId && data.userMessage ? data.userMessage : m
        );
        const assistantMsg = data.assistantMessage || {
          id: `msg_a_${Date.now()}`,
          role: "assistant",
          content: data.reply,
          quickReplies: data.quickReplies || [],
          action: data.action || null,
          meta: data.meta || null,
        };
        return [...replaced, assistantMsg];
      });
      return data;
    } catch (error) {
      showToast(error.message, "error");
      throw error;
    } finally {
      setIsChatLoading(false);
    }
  };

  const markChatActionDone = async (msgId, doneLabel) => {
    setChatMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, actionDoneLabel: doneLabel } : m
      )
    );
    try {
      await apiRequest("/api/ai/chat", {
        method: "PATCH",
        body: JSON.stringify({ messageId: msgId, label: doneLabel }),
      });
    } catch {
      // Ignore non-critical label sync failure
    }
  };

  const clearChatHistory = async () => {
    try {
      await apiRequest("/api/ai/chat", { method: "DELETE" });
      setChatMessages([
        {
          ...WELCOME_MESSAGE,
          id: `msg_welcome_${Date.now()}`,
        },
      ]);
      showToast("Chat history cleared.");
    } catch (error) {
      showToast(error.message, "error");
    }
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
      const data = await apiRequest(
        `/api/subjects/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify(updates),
        }
      );
      setSubjects((prev) =>
        prev.map((s) => (s.id === id ? data.subject : s))
      );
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

  // SESSIONS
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
      if (typeof data.studyStreakDays === "number") {
        setStudyStreakDays(data.studyStreakDays);
        updateProfile({ studyStreakDays: data.studyStreakDays });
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

  const resetWorkspace = async (mode = "sample") => {
    setIsMutating(true);
    try {
      const data = await apiRequest("/api/reset", {
        method: "POST",
        body: JSON.stringify({ mode }),
      });
      setSubjects(data.subjects || []);
      setTasks(data.tasks || []);
      setUpcomingExams(data.exams || []);
      setSessions(data.sessions || []);
      setTodayStudiedMinutes(data.todayStudiedMinutes ?? 0);
      setStudyStreakDays(data.studyStreakDays ?? 0);
      setIsAutoScheduled(false);
      setLastScheduledTime(null);
      setLastAiStrategy(null);
      setAiInsights(null);
      setChatMessages([WELCOME_MESSAGE]);
      updateProfile({ studyStreakDays: data.studyStreakDays ?? 0 });
      showToast(
        mode === "clear"
          ? "Workspace cleared."
          : "Sample CS semester loaded into your account."
      );
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setIsMutating(false);
    }
  };

  const pendingTasks = tasks.filter((t) => t.status === "Pending");
  const completedTasks = tasks.filter((t) => t.status === "Completed");
  const highPriorityPendingCount = pendingTasks.filter(
    (t) => t.priority === "High"
  ).length;
  const scheduledTasks = tasks.filter(
    (t) => t.scheduledSlot !== null && t.status === "Pending"
  );
  const averageSyllabusProgress =
    subjects.length > 0
      ? Math.round(
          subjects.reduce((acc, curr) => acc + curr.syllabusProgress, 0) /
            subjects.length
        )
      : 0;

  return (
    <StudyContext.Provider
      value={{
        subjects,
        tasks,
        upcomingExams,
        sessions,
        todayStudiedMinutes,
        studyStreakDays,
        isAutoScheduled,
        lastScheduledTime,
        lastAiStrategy,
        aiStatus,
        aiInsights,
        aiInsightsMeta,
        chatMessages,
        isChatLoading,
        isLoadingData,
        isMutating,
        isAiScheduling,
        isGeneratingInsights,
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
