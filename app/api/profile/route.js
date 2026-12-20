import { NextResponse } from "next/server";
import { requireUserId } from "../../../lib/auth";
import { getUserSettings, updateUserSettings } from "../../../lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const settings = await getUserSettings(userId);
    return NextResponse.json({ settings });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load profile settings.", details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json();
    const settings = await updateUserSettings(userId, body);
    return NextResponse.json({ settings });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update profile settings.", details: error.message },
      { status: 400 }
    );
  }
}
