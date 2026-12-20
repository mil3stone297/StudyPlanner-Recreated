import { NextResponse } from "next/server";
import { requireUserId } from "../../../lib/auth";
import { clearUserWorkspace, loadSampleSemester } from "../../../lib/store";

export const dynamic = "force-dynamic";

/**
 * Scoped strictly to the signed-in user's own data.
 * mode="sample" loads an optional sample CS semester; mode="clear" empties the user's workspace.
 */
export async function POST(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json().catch(() => ({}));
    if (body.mode === "clear") {
      await clearUserWorkspace(userId);
      return NextResponse.json({
        subjects: [],
        tasks: [],
        exams: [],
        sessions: [],
        todayStudiedMinutes: 0,
        studyStreakDays: 0,
        isAutoScheduled: false,
        lastScheduledTime: null,
        lastAiStrategy: null,
      });
    }

    const workspace = await loadSampleSemester(userId);
    return NextResponse.json(workspace);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update workspace data.", details: error.message },
      { status: 500 }
    );
  }
}
