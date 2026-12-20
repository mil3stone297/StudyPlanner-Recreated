import { NextResponse } from "next/server";
import { requireUserId } from "../../../lib/auth";
import { createExam, getExams, getSubjects } from "../../../lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const exams = await getExams(userId);
    return NextResponse.json({ exams });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch exams.", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json();
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const examName =
      typeof body.examName === "string" ? body.examName.trim() : "";
    const date = typeof body.date === "string" ? body.date.trim() : "";

    if (!subject) {
      return NextResponse.json(
        { error: "Subject is required." },
        { status: 400 }
      );
    }
    if (examName.length < 3) {
      return NextResponse.json(
        { error: "Assessment name must be at least 3 characters." },
        { status: 400 }
      );
    }
    if (!date) {
      return NextResponse.json(
        { error: "Exam date is required." },
        { status: 400 }
      );
    }

    const subjects = await getSubjects(userId);
    const matched = subjects.find(
      (s) => s.name.toLowerCase() === subject.toLowerCase()
    );
    const coveragePct = matched ? matched.syllabusProgress : 0;
    const readiness =
      body.readiness ||
      (coveragePct >= 75
        ? "High"
        : coveragePct >= 60
        ? "Moderate"
        : "Needs Focus");

    const exam = await createExam(userId, {
      subject,
      examName,
      date,
      readiness,
      readinessOverride: body.readiness || null,
    });

    return NextResponse.json({ exam }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create exam.", details: error.message },
      { status: 400 }
    );
  }
}
