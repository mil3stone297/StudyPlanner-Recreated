import { NextResponse } from "next/server";
import { calculateDaysLeft } from "../../../data/dummyData";
import { readDb, writeDb } from "../../../lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = readDb();
    return NextResponse.json({ exams: db.exams });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch exams.", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const examName = typeof body.examName === "string" ? body.examName.trim() : "";
    const date = typeof body.date === "string" ? body.date.trim() : "";

    if (!subject) {
      return NextResponse.json({ error: "Subject is required." }, { status: 400 });
    }
    if (examName.length < 3) {
      return NextResponse.json(
        { error: "Assessment name must be at least 3 characters." },
        { status: 400 }
      );
    }
    if (!date) {
      return NextResponse.json({ error: "Exam date is required." }, { status: 400 });
    }

    const db = readDb();
    const matched = db.subjects.find(
      (s) => s.name.toLowerCase() === subject.toLowerCase()
    );
    const coveragePct = matched ? matched.syllabusProgress : 50;
    const readiness =
      body.readiness ||
      (coveragePct >= 75 ? "High" : coveragePct >= 60 ? "Moderate" : "Needs Focus");

    const newExam = {
      id: `exam_${Date.now()}`,
      subject,
      examName,
      date,
      daysLeft: calculateDaysLeft(date),
      syllabusStatus: `${coveragePct}% Covered`,
      readiness,
      readinessOverride: body.readiness || null,
    };

    db.exams = [...db.exams, newExam].sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );
    writeDb(db);

    return NextResponse.json({ exam: newExam }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create exam.", details: error.message },
      { status: 400 }
    );
  }
}
