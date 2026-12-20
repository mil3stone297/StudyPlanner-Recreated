import { NextResponse } from "next/server";
import { requireUserId } from "../../../../lib/auth";
import { generateStructuredAI } from "../../../../lib/aiClient";
import { getUserWorkspace, saveTaskSchedule } from "../../../../lib/store";

export const dynamic = "force-dynamic";

const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };

function parseHourToMinutes(hhmm, fallbackMinutes) {
  if (typeof hhmm !== "string" || !hhmm.includes(":")) return fallbackMinutes;
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return fallbackMinutes;
  return h * 60 + m;
}

function formatMinutesTo12h(totalMinutes) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, "0")}:${String(mins).padStart(2, "0")} ${period}`;
}

function buildHeuristicSchedule(pendingTasks, exams, subjects, prefs) {
  const startMin = parseHourToMinutes(prefs.startTime, 16 * 60);
  const endMinRaw = parseHourToMinutes(prefs.endTime, 23 * 60);
  const endMin = endMinRaw <= startMin ? endMinRaw + 1440 : endMinRaw;
  const breakMin = Math.max(5, Math.min(30, Number(prefs.breakMinutes) || 15));
  const focusGoal = (prefs.focusGoal || "").toLowerCase();

  const examMap = new Map();
  for (const ex of exams) {
    const key = ex.subject.toLowerCase();
    if (!examMap.has(key) || ex.daysLeft < examMap.get(key).daysLeft) {
      examMap.set(key, ex);
    }
  }

  const subjectMap = new Map();
  for (const s of subjects) {
    subjectMap.set(s.name.toLowerCase(), s);
  }

  const scored = [...pendingTasks].map((task) => {
    const subjLower = task.subject.toLowerCase();
    const nearestExam = examMap.get(subjLower);
    const subjObj = subjectMap.get(subjLower);

    let score = (PRIORITY_WEIGHT[task.priority] || 1) * 35;
    if (nearestExam) {
      score += Math.max(0, 30 - nearestExam.daysLeft) * 1.6;
    }
    if (subjObj && subjObj.syllabusProgress < 60) {
      score += 18;
    }
    if (
      focusGoal &&
      (subjLower.includes(focusGoal) ||
        task.title.toLowerCase().includes(focusGoal) ||
        (subjObj?.code && focusGoal.includes(subjObj.code.toLowerCase())))
    ) {
      score += 45;
    }

    const daysUntilDue = Math.max(
      0,
      Math.ceil(
        (new Date(`${task.dueDate}T00:00:00`).getTime() - Date.now()) / 86400000
      )
    );
    score += Math.max(0, 14 - daysUntilDue) * 2;

    const reasons = [];
    if (task.priority === "High") reasons.push("High priority task");
    if (nearestExam) {
      reasons.push(`${nearestExam.examName} in ${nearestExam.daysLeft}d`);
    }
    if (subjObj && subjObj.syllabusProgress < 60) {
      reasons.push(`low syllabus coverage (${subjObj.syllabusProgress}%)`);
    }
    if (focusGoal && score > 100 && reasons.length === 0) {
      reasons.push("matches your session focus goal");
    }

    return {
      task,
      score,
      reason:
        reasons.length > 0
          ? `Prioritized due to ${reasons.join(" + ")}.`
          : `Balanced workload fit before ${task.dueDate}.`,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  let cursor = startMin;
  const scheduledTasks = [];
  let totalScheduledMinutes = 0;
  let unscheduledCount = 0;

  for (const item of scored) {
    const duration = Math.max(15, Number(item.task.estimatedMinutes) || 45);
    if (cursor + duration <= endMin) {
      const slot = `${formatMinutesTo12h(cursor)} - ${formatMinutesTo12h(
        cursor + duration
      )}`;
      scheduledTasks.push({
        taskId: item.task.id,
        scheduledSlot: slot,
        aiReason: item.reason,
      });
      cursor += duration + breakMin;
      totalScheduledMinutes += duration;
    } else {
      unscheduledCount++;
    }
  }

  const topSubjects = Array.from(
    new Set(
      scheduledTasks
        .slice(0, 3)
        .map((st) => pendingTasks.find((t) => t.id === st.taskId)?.subject)
        .filter(Boolean)
    )
  );

  return {
    scheduledTasks,
    strategySummary:
      scheduledTasks.length > 0
        ? `Sequenced ${scheduledTasks.length} study blocks (${(
            totalScheduledMinutes / 60
          ).toFixed(1)}h total) starting with ${topSubjects.join(
            " and "
          )} based on exam proximity, syllabus readiness, and task priority.`
        : "No pending tasks fit inside the selected time window.",
    workloadWarning:
      unscheduledCount > 0
        ? `${unscheduledCount} lower-priority task(s) deferred beyond your ${formatMinutesTo12h(
            endMin
          )} cutoff to prevent late-night burnout.`
        : null,
  };
}

export async function POST(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json().catch(() => ({}));
    const prefs = {
      startTime: body.startTime || "16:00",
      endTime: body.endTime || "23:00",
      breakMinutes: Number(body.breakMinutes) || 15,
      focusGoal: typeof body.focusGoal === "string" ? body.focusGoal.trim() : "",
      forceHeuristic: Boolean(body.forceHeuristic),
    };

    const db = await getUserWorkspace(userId);
    const pendingTasks = db.tasks.filter((t) => t.status === "Pending");

    if (pendingTasks.length === 0) {
      return NextResponse.json(
        { error: "All tasks are already completed! Add a new task to schedule." },
        { status: 400 }
      );
    }

    const systemPrompt = `You are StudyFlow's Motion-style Academic Time-Blocking AI for an undergraduate CS student.
Given pending tasks, upcoming exams, syllabus progress, and available evening hours, build an optimal non-overlapping schedule.
Rules:
1. Return ONLY valid JSON with keys: scheduledTasks (array of {taskId, scheduledSlot, aiReason}), strategySummary (string), workloadWarning (string or null).
2. scheduledSlot format must be "HH:MM PM - HH:MM PM" (or AM) respecting each task's estimatedMinutes and breakMinutes between tasks within startTime and endTime.
3. Only schedule taskIds present in the pendingTasks input. Leave lower-priority tasks unscheduled if they exceed endTime, and explain in workloadWarning.
4. Keep aiReason concise (max 18 words) citing exam urgency, due date, or syllabus gaps.`;

    const userPrompt = JSON.stringify({
      preferences: {
        startTime: prefs.startTime,
        endTime: prefs.endTime,
        breakMinutes: prefs.breakMinutes,
        focusGoal: prefs.focusGoal || "Maximize midterm readiness",
      },
      pendingTasks: pendingTasks.map((t) => ({
        id: t.id,
        title: t.title,
        subject: t.subject,
        dueDate: t.dueDate,
        estimatedMinutes: t.estimatedMinutes,
        priority: t.priority,
      })),
      upcomingExams: db.exams,
      subjects: db.subjects.map((s) => ({
        name: s.name,
        code: s.code,
        syllabusProgress: s.syllabusProgress,
        completedHours: s.completedHours,
        targetHours: s.targetHours,
      })),
    });

    const { result, meta } = await generateStructuredAI({
      systemPrompt,
      userPrompt,
      forceHeuristic: prefs.forceHeuristic,
      heuristicBuilder: () =>
        buildHeuristicSchedule(pendingTasks, db.exams, db.subjects, prefs),
    });

    const aiMap = new Map();
    for (const item of result?.scheduledTasks || []) {
      if (item?.taskId && item?.scheduledSlot) {
        aiMap.set(item.taskId, {
          scheduledSlot: String(item.scheduledSlot),
          aiReason: item.aiReason ? String(item.aiReason) : null,
        });
      }
    }

    const completedTasks = db.tasks.filter((t) => t.status === "Completed");
    const updatedPending = pendingTasks.map((task) => {
      const assigned = aiMap.get(task.id);
      return {
        ...task,
        scheduledSlot: assigned ? assigned.scheduledSlot : null,
        aiReason: assigned ? assigned.aiReason : null,
      };
    });

    // Sort scheduled tasks first in order of AI output
    const orderMap = new Map(
      (result?.scheduledTasks || []).map((item, idx) => [item.taskId, idx])
    );
    updatedPending.sort((a, b) => {
      const idxA = orderMap.has(a.id) ? orderMap.get(a.id) : 9999;
      const idxB = orderMap.has(b.id) ? orderMap.get(b.id) : 9999;
      return idxA - idxB;
    });

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const strategyPayload = {
      strategySummary: result?.strategySummary || "AI schedule optimized.",
      workloadWarning: result?.workloadWarning || null,
      provider: meta.provider,
      model: meta.model,
      mode: meta.mode,
      notice: meta.notice,
      generatedAt: timestamp,
    };

    const scheduleUpdates = updatedPending.map((t) => ({
      id: t.id,
      scheduledSlot: t.scheduledSlot,
      aiReason: t.aiReason,
    }));

    const nextTasks = await saveTaskSchedule(userId, scheduleUpdates, {
      isAutoScheduled: true,
      lastScheduledTime: timestamp,
      lastAiStrategy: strategyPayload,
    });

    return NextResponse.json({
      tasks: nextTasks,
      isAutoScheduled: true,
      lastScheduledTime: timestamp,
      lastAiStrategy: strategyPayload,
      meta,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message || "AI scheduler encountered an unexpected error.",
        providerError: true,
      },
      { status: 502 }
    );
  }
}
