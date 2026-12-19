import { NextResponse } from "next/server";
import { calculateDaysLeft } from "../../../../data/dummyData";
import { readDb, writeDb } from "../../../../lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const db = readDb();
    const idx = db.exams.findIndex((e) => e.id === id);

    if (idx === -1) {
      return NextResponse.json({ error: "Exam not found." }, { status: 404 });
    }

    const current = db.exams[idx];
    const nextDate =
      typeof body.date === "string" && body.date.trim()
        ? body.date.trim()
        : current.date;

    const updated = {
      ...current,
      subject:
        typeof body.subject === "string" && body.subject.trim()
          ? body.subject.trim()
          : current.subject,
      examName:
        typeof body.examName === "string" && body.examName.trim()
          ? body.examName.trim()
          : current.examName,
      date: nextDate,
      daysLeft: calculateDaysLeft(nextDate),
      readiness: body.readiness || current.readiness,
      readinessOverride: body.readiness || current.readinessOverride || null,
    };

    db.exams[idx] = updated;
    db.exams.sort((a, b) => new Date(a.date) - new Date(b.date));
    writeDb(db);

    return NextResponse.json({ exam: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update exam.", details: error.message },
      { status: 400 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = params;
    const db = readDb();
    if (!db.exams.some((e) => e.id === id)) {
      return NextResponse.json({ error: "Exam not found." }, { status: 404 });
    }

    db.exams = db.exams.filter((e) => e.id !== id);
    writeDb(db);

    return NextResponse.json({ deletedId: id, success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete exam.", details: error.message },
      { status: 500 }
    );
  }
}
