import { NextResponse } from "next/server";
import { requireUserId } from "../../../lib/auth";
import { createSession, getSessions } from "../../../lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const data = await getSessions(userId);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch study sessions.", details: error.message },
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

    const result = await createSession(userId, {
      subject,
      minutes: Math.round(minutes),
      mode,
      notes: notes || "Focused deep-work study block",
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to log study session.", details: error.message },
      { status: 400 }
    );
  }
}
