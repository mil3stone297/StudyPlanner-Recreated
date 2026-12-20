import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/**
 * Returns the authenticated Clerk userId for protected API route handlers,
 * or a 401 JSON response when unauthenticated.
 */
export async function requireUserId() {
  const { userId } = await auth();
  if (!userId) {
    return {
      userId: null,
      response: NextResponse.json(
        { error: "Unauthorized. Please sign in to continue." },
        { status: 401 }
      ),
    };
  }
  return { userId, response: null };
}
