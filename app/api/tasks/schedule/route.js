import { NextResponse } from "next/server";
import { requireUserId } from "../../../../lib/auth";
import {
  clearTaskSchedule,
  getExams,
  getTasks,
  saveTaskSchedule,
} from "../../../../lib/store";

export const dynamic = "force-dynamic";

const PRIORITY_ORDER = {
  High: 1,
  Medium: 2,
  Low: 3,
};

const EVENING_TIME_SLOTS = [
  "04:00 PM - 05:00 PM",
  "05:15 PM - 06:15 PM",
  "06:30 PM - 07:30 PM",
  "08:00 PM - 09:00 PM",
  "09:15 PM - 10:15 PM",
  "10:30 PM - 11:15 PM",
  "11:30 PM - 12:15 AM",
];

export async function POST() {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const [tasks, exams] = await Promise.all([
      getTasks(userId),
      getExams(userId),
    ]);
    const pendingTasks = tasks.filter((t) => t.status === "Pending");

    const examBySubject = new Map();
    for (const exam of exams) {
      const existing = examBySubject.get(exam.subject.toLowerCase());
      if (!existing || exam.daysLeft < existing.daysLeft) {
        examBySubject.set(exam.subject.toLowerCase(), exam);
      }
    }

    const sortedPending = [...pendingTasks].sort((a, b) => {
      const priorityDiff =
        (PRIORITY_ORDER[a.priority] || 99) - (PRIORITY_ORDER[b.priority] || 99);
      if (priorityDiff !== 0) return priorityDiff;

      const examA = examBySubject.get(a.subject.toLowerCase());
      const examB = examBySubject.get(b.subject.toLowerCase());
      if (examA && examB && examA.daysLeft !== examB.daysLeft) {
        return examA.daysLeft - examB.daysLeft;
      }

      return new Date(a.dueDate) - new Date(b.dueDate);
    });

    let slotIndex = 0;
    const updates = sortedPending.map((task) => ({
      id: task.id,
      scheduledSlot:
        slotIndex < EVENING_TIME_SLOTS.length
          ? EVENING_TIME_SLOTS[slotIndex++]
          : null,
      aiReason: null,
    }));

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const nextTasks = await saveTaskSchedule(userId, updates, {
      isAutoScheduled: true,
      lastScheduledTime: timestamp,
      lastAiStrategy: null,
    });

    return NextResponse.json({
      tasks: nextTasks,
      isAutoScheduled: true,
      lastScheduledTime: timestamp,
      lastAiStrategy: null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to run auto-schedule.", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const tasks = await clearTaskSchedule(userId);
    return NextResponse.json({
      tasks,
      isAutoScheduled: false,
      lastAiStrategy: null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to clear schedule.", details: error.message },
      { status: 500 }
    );
  }
}
