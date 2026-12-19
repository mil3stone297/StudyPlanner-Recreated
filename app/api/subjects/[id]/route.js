import { NextResponse } from "next/server";
import { readDb, writeDb } from "../../../../lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const db = readDb();
    const idx = db.subjects.findIndex((s) => s.id === id);

    if (idx === -1) {
      return NextResponse.json({ error: "Subject not found." }, { status: 404 });
    }

    const current = db.subjects[idx];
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

    const updated = {
      ...current,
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
    };

    db.subjects[idx] = updated;
    writeDb(db);

    return NextResponse.json({ subject: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update subject.", details: error.message },
      { status: 400 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = params;
    const db = readDb();
    if (!db.subjects.some((s) => s.id === id)) {
      return NextResponse.json({ error: "Subject not found." }, { status: 404 });
    }

    db.subjects = db.subjects.filter((s) => s.id !== id);
    writeDb(db);

    return NextResponse.json({ deletedId: id, success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete subject.", details: error.message },
      { status: 500 }
    );
  }
}
