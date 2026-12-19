import { NextResponse } from "next/server";
import { readDb, writeDb } from "../../../../lib/store";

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

/**
 * Motion-style deterministic priority-weighted auto-scheduler (non-AI quick schedule)
 */
export async function POST() {
  try {
    const db = readDb();
    const completedTasks = db.tasks.filter((t) => t.status === "Completed");
    const pendingTasks = db.tasks.filter((t) => t.status === "Pending");

    const examBySubject = new Map();
    for (const exam of db.exams) {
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
    const scheduledPending = sortedPending.map((task) => {
      if (slotIndex < EVENING_TIME_SLOTS.length) {
        const assignedSlot = EVENING_TIME_SLOTS[slotIndex++];
        return {
          ...task,
          scheduledSlot: assignedSlot,
          aiReason: null,
        };
      }
      return {
        ...task,
        scheduledSlot: null,
      };
    });

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    db.tasks = [...scheduledPending, ...completedTasks];
    db.isAutoScheduled = true;
    db.lastScheduledTime = timestamp;
    db.lastAiStrategy = null;
    writeDb(db);

    return NextResponse.json({
      tasks: db.tasks,
      isAutoScheduled: db.isAutoScheduled,
      lastScheduledTime: db.lastScheduledTime,
      lastAiStrategy: db.lastAiStrategy,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to run auto-schedule.", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const db = readDb();
    db.tasks = db.tasks.map((t) => ({
      ...t,
      scheduledSlot: t.status === "Completed" ? t.scheduledSlot : null,
      aiReason: t.status === "Completed" ? t.aiReason : null,
    }));
    db.isAutoScheduled = false;
    db.lastAiStrategy = null;
    writeDb(db);

    return NextResponse.json({
      tasks: db.tasks,
      isAutoScheduled: false,
      lastScheduledTime: db.lastScheduledTime,
      lastAiStrategy: null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to clear schedule.", details: error.message },
      { status: 500 }
    );
  }
}
