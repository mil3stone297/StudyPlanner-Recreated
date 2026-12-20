import { NextResponse } from "next/server";
import { requireUserId } from "../../../../lib/auth";
import {
  deleteSubject,
  getSubjectById,
  updateSubject,
} from "../../../../lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request, context) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const { id } = await context.params;
    const current = await getSubjectById(userId, id);
    if (!current) {
      return NextResponse.json({ error: "Subject not found." }, { status: 404 });
    }

    const body = await request.json();
    const targetHours =
      body.targetHours !== undefined ? Number(body.targetHours) : current.targetHours;
    const completedHours =
      body.completedHours !== undefined
        ? Number(body.completedHours)
        : current.completedHours;

    if (!Number.isFinite(targetHours) || targetHours < 1 || targetHours > 200) {
      return NextResponse.json(
        { error: "Target hours must be between 1 and 200." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(completedHours) || completedHours < 0) {
      return NextResponse.json(
        { error: "Completed hours cannot be negative." },
        { status: 400 }
      );
    }

    const syllabusProgress =
      body.syllabusProgress !== undefined
        ? Math.min(100, Math.max(0, Math.round(Number(body.syllabusProgress))))
        : Math.min(100, Math.round((completedHours / targetHours) * 100));

    const updated = await updateSubject(userId, id, {
      name:
        typeof body.name === "string" && body.name.trim()
          ? body.name.trim()
          : current.name,
      code:
        typeof body.code === "string" && body.code.trim()
          ? body.code.trim().toUpperCase()
          : current.code,
      instructor:
        typeof body.instructor === "string" && body.instructor.trim()
          ? body.instructor.trim()
          : current.instructor,
      targetHours,
      completedHours: parseFloat(completedHours.toFixed(2)),
      syllabusProgress,
    });

    return NextResponse.json({ subject: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update subject.", details: error.message },
      { status: 400 }
    );
  }
}

export async function DELETE(_request, context) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const { id } = await context.params;
    const deleted = await deleteSubject(userId, id);
    if (!deleted) {
      return NextResponse.json({ error: "Subject not found." }, { status: 404 });
    }
    return NextResponse.json({ deletedId: id, success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete subject.", details: error.message },
      { status: 500 }
    );
  }
}
