import { NextResponse } from "next/server";
import { requireUserId } from "../../../lib/auth";
import { createSubject, getSubjects } from "../../../lib/store";

export const dynamic = "force-dynamic";

const SUBJECT_PALETTE = [
  { color: "#2563EB", bgLight: "#EFF6FF", borderColor: "#BFDBFE" },
  { color: "#7C3AED", bgLight: "#F5F3FF", borderColor: "#DDD6FE" },
  { color: "#F59E0B", bgLight: "#FFFBEB", borderColor: "#FDE68A" },
  { color: "#10B981", bgLight: "#ECFDF5", borderColor: "#A7F3D0" },
  { color: "#EC4899", bgLight: "#FDF2F8", borderColor: "#FBCFE8" },
  { color: "#0EA5E9", bgLight: "#F0F9FF", borderColor: "#BAE6FD" },
];

export async function GET() {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const subjects = await getSubjects(userId);
    return NextResponse.json({ subjects });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch subjects.", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const code =
      typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const instructor =
      typeof body.instructor === "string" && body.instructor.trim()
        ? body.instructor.trim()
        : "Faculty Instructor";
    const targetHours = Number(body.targetHours) || 30;
    const completedHours = Math.max(0, Number(body.completedHours) || 0);

    if (name.length < 3) {
      return NextResponse.json(
        { error: "Subject name must be at least 3 characters." },
        { status: 400 }
      );
    }
    if (code.length < 2) {
      return NextResponse.json(
        { error: "Course code (e.g., CS305) is required." },
        { status: 400 }
      );
    }
    if (targetHours < 1 || targetHours > 200) {
      return NextResponse.json(
        { error: "Target hours must be between 1 and 200." },
        { status: 400 }
      );
    }

    const existing = await getSubjects(userId);
    if (
      existing.some(
        (s) =>
          s.name.toLowerCase() === name.toLowerCase() ||
          s.code.toLowerCase() === code.toLowerCase()
      )
    ) {
      return NextResponse.json(
        { error: "A subject with this name or code already exists." },
        { status: 400 }
      );
    }

    const theme = SUBJECT_PALETTE[existing.length % SUBJECT_PALETTE.length];
    const syllabusProgress = Math.min(
      100,
      Math.round((completedHours / targetHours) * 100)
    );

    const subject = await createSubject(userId, {
      name,
      code,
      color: body.color || theme.color,
      bgLight: theme.bgLight,
      borderColor: theme.borderColor,
      targetHours,
      completedHours,
      syllabusProgress,
      instructor,
    });

    return NextResponse.json({ subject }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create subject.", details: error.message },
      { status: 400 }
    );
  }
}
