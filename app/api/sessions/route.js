import { NextResponse } from "next/server";
import { readDb, writeDb } from "../../../lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = readDb();
    return NextResponse.json({
      sessions: db.sessions,
      todayStudiedMinutes: db.todayStudiedMinutes,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch study sessions.", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const minutes = Number(body.minutes);
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const mode = typeof body.mode === "string" ? body.mode : "POMODORO";

    if (!subject) {
      return NextResponse.json(
        { error: "Subject name is required to log a focus session." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 240) {
      return NextResponse.json(
        { error: "Session duration must be between 1 and 240 minutes." },
        { status: 400 }
      );
    }

    const db = readDb();
    const additionalHours = parseFloat((minutes / 60).toFixed(2));

    let updatedSubject = null;
    db.subjects = db.subjects.map((subj) => {
      if (subj.name === subject) {
        const updatedCompleted = parseFloat(
          (subj.completedHours + additionalHours).toFixed(2)
        );
        const updatedProgress = Math.min(
          100,
          Math.round((updatedCompleted / subj.targetHours) * 100)
        );
        updatedSubject = {
          ...subj,
          completedHours: updatedCompleted,
          syllabusProgress: updatedProgress,
        };
        return updatedSubject;
      }
      return subj;
    });

    const newSession = {
      id: `sess_${Date.now()}`,
      subject,
      minutes: Math.round(minutes),
      mode,
      notes: notes || "Focused deep-work study block",
      completedAt: new Date().toISOString(),
    };

    db.sessions = [newSession, ...db.sessions].slice(0, 30);
    db.todayStudiedMinutes = (db.todayStudiedMinutes || 0) + Math.round(minutes);
    writeDb(db);

    return NextResponse.json(
      {
        session: newSession,
        subject: updatedSubject,
        subjects: db.subjects,
        exams: db.exams,
        todayStudiedMinutes: db.todayStudiedMinutes,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to log study session.", details: error.message },
      { status: 400 }
    );
  }
}
