import { NextResponse } from "next/server";
import { resetDb } from "../../../lib/store";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const fresh = resetDb();
    return NextResponse.json(fresh);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to reset StudyFlow workspace.", details: error.message },
      { status: 500 }
    );
  }
}
