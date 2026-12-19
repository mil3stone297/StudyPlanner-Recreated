import { NextResponse } from "next/server";
import { readDb, writeDb } from "../../../../lib/store";

export const dynamic = "force-dynamic";

const VALID_PRIORITIES = new Set(["High", "Medium", "Low"]);
const VALID_STATUSES = new Set(["Pending", "Completed"]);

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const db = readDb();

    const idx = db.tasks.findIndex((t) => t.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const current = db.tasks[idx];
    const nextTitle =
      typeof body.title === "string" ? body.title.trim() : current.title;

    if (nextTitle.length < 3) {
      return NextResponse.json(
        { error: "Task title must be at least 3 characters long." },
        { status: 400 }
      );
    }

    const nextDuration =
      body.estimatedMinutes !== undefined
        ? Number(body.estimatedMinutes)
        : current.estimatedMinutes;

    if (!Number.isFinite(nextDuration) || nextDuration < 10 || nextDuration > 360) {
      return NextResponse.json(
        { error: "Estimated duration must be between 10 and 360 minutes." },
        { status: 400 }
      );
    }

    const nextPriority =
      body.priority !== undefined
        ? VALID_PRIORITIES.has(body.priority)
          ? body.priority
          : current.priority
        : current.priority;

    const nextStatus =
      body.status !== undefined
        ? VALID_STATUSES.has(body.status)
          ? body.status
          : current.status
        : current.status;

    const nextSubtasks = Array.isArray(body.subtasks)
      ? body.subtasks
          .filter((st) => st && typeof st.text === "string" && st.text.trim())
          .map((st, sIdx) => ({
            id: st.id || `st_${Date.now()}_${sIdx}`,
            text: st.text.trim(),
            done: Boolean(st.done),
          }))
      : current.subtasks || [];

    const updated = {
      ...current,
      title: nextTitle,
      subject:
        typeof body.subject === "string" && body.subject.trim()
          ? body.subject.trim()
          : current.subject,
      dueDate:
        typeof body.dueDate === "string" && body.dueDate.trim()
          ? body.dueDate.trim()
          : current.dueDate,
      estimatedMinutes: Math.round(nextDuration),
      priority: nextPriority,
      status: nextStatus,
      scheduledSlot:
        body.scheduledSlot !== undefined
          ? body.scheduledSlot
          : current.scheduledSlot,
      notes:
        typeof body.notes === "string" ? body.notes.trim() : current.notes || "",
      aiReason:
        body.aiReason !== undefined ? body.aiReason : current.aiReason || null,
      subtasks: nextSubtasks,
      updatedAt: new Date().toISOString(),
    };

    db.tasks[idx] = updated;
    writeDb(db);

    return NextResponse.json({ task: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update task.", details: error.message },
      { status: 400 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = params;
    const db = readDb();
    const exists = db.tasks.some((t) => t.id === id);

    if (!exists) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    db.tasks = db.tasks.filter((t) => t.id !== id);
    writeDb(db);

    return NextResponse.json({ deletedId: id, success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete task.", details: error.message },
      { status: 500 }
    );
  }
}
