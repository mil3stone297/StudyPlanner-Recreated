import { NextResponse } from "next/server";
import { requireUserId } from "../../../lib/auth";
import {
  createTask,
  getSessions,
  getTasks,
  getUserSettings,
} from "../../../lib/store";

export const dynamic = "force-dynamic";

const VALID_PRIORITIES = new Set(["High", "Medium", "Low"]);

export async function GET(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const [allTasks, settings, sessionData] = await Promise.all([
      getTasks(userId),
      getUserSettings(userId),
      getSessions(userId),
    ]);

    const { searchParams } = new URL(request.url);
    const subject = searchParams.get("subject");
    const priority = searchParams.get("priority");
    const status = searchParams.get("status");
    const q = searchParams.get("q");

    let tasks = allTasks;
    if (subject && subject !== "ALL") {
      tasks = tasks.filter((t) => t.subject === subject);
    }
    if (priority && priority !== "ALL") {
      tasks = tasks.filter((t) => t.priority === priority);
    }
    if (status && status !== "ALL") {
      tasks = tasks.filter((t) => t.status === status);
    }
    if (q) {
      const lower = q.toLowerCase();
      tasks = tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(lower) ||
          t.subject.toLowerCase().includes(lower)
      );
    }

    return NextResponse.json({
      tasks,
      todayStudiedMinutes: sessionData.todayStudiedMinutes,
      studyStreakDays: sessionData.studyStreakDays,
      isAutoScheduled: settings.isAutoScheduled,
      lastScheduledTime: settings.lastScheduledTime,
      lastAiStrategy: settings.lastAiStrategy,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load tasks.", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate.trim()
        ? body.dueDate.trim()
        : new Date().toISOString().split("T")[0];
    const estimatedMinutes = Number(body.estimatedMinutes);
    const priority = VALID_PRIORITIES.has(body.priority)
      ? body.priority
      : "Medium";

    if (title.length < 3) {
      return NextResponse.json(
        { error: "Task title must be at least 3 characters long." },
        { status: 400 }
      );
    }
    if (!subject) {
      return NextResponse.json(
        { error: "Academic subject is required." },
        { status: 400 }
      );
    }
    if (
      !Number.isFinite(estimatedMinutes) ||
      estimatedMinutes < 10 ||
      estimatedMinutes > 360
    ) {
      return NextResponse.json(
        { error: "Estimated duration must be between 10 and 360 minutes." },
        { status: 400 }
      );
    }

    const subtasks = Array.isArray(body.subtasks)
      ? body.subtasks
          .filter((st) => st && typeof st.text === "string" && st.text.trim())
          .map((st, idx) => ({
            id: st.id || `st_${Date.now()}_${idx}`,
            text: st.text.trim(),
            done: Boolean(st.done),
          }))
      : [];

    const task = await createTask(userId, {
      title,
      subject,
      dueDate,
      estimatedMinutes: Math.round(estimatedMinutes),
      priority,
      status: body.status === "Completed" ? "Completed" : "Pending",
      scheduledSlot: body.scheduledSlot || null,
      notes: typeof body.notes === "string" ? body.notes.trim() : "",
      aiReason: typeof body.aiReason === "string" ? body.aiReason.trim() : null,
      subtasks,
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Invalid request payload when creating task.",
        details: error.message,
      },
      { status: 400 }
    );
  }
}
