import { NextResponse } from "next/server";
import { requireUserId } from "../../../../lib/auth";
import { deleteExam, getExamById, updateExam } from "../../../../lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request, context) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const { id } = await context.params;
    const current = await getExamById(userId, id);
    if (!current) {
      return NextResponse.json({ error: "Exam not found." }, { status: 404 });
    }

    const body = await request.json();
    const updated = await updateExam(userId, id, {
      subject:
        typeof body.subject === "string" && body.subject.trim()
          ? body.subject.trim()
          : current.subject,
      examName:
        typeof body.examName === "string" && body.examName.trim()
          ? body.examName.trim()
          : current.examName,
      date:
        typeof body.date === "string" && body.date.trim()
          ? body.date.trim()
          : current.date,
      readiness: body.readiness || current.readiness,
      readinessOverride: body.readiness || current.readinessOverride || null,
    });

    return NextResponse.json({ exam: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update exam.", details: error.message },
      { status: 400 }
    );
  }
}

export async function DELETE(_request, context) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const { id } = await context.params;
    const deleted = await deleteExam(userId, id);
    if (!deleted) {
      return NextResponse.json({ error: "Exam not found." }, { status: 404 });
    }
    return NextResponse.json({ deletedId: id, success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete exam.", details: error.message },
      { status: 500 }
    );
  }
}
