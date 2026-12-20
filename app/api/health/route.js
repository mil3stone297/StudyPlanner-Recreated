import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "../../../lib/db";
import { detectConfiguredProvider } from "../../../lib/aiClient";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());
  const hasOllama = Boolean(process.env.OLLAMA_BASE_URL?.trim());
  const activeProvider = detectConfiguredProvider() || "heuristic";

  return NextResponse.json({
    ok: true,
    service: "StudyFlow API",
    timestamp: new Date().toISOString(),
    databaseConfigured: isDatabaseConfigured(),
    authConfigured: Boolean(
      process.env.CLERK_SECRET_KEY &&
        process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    ),
    ai: {
      liveAiConfigured: activeProvider !== "heuristic",
      activeProvider,
      availableProviders: {
        gemini: hasGemini,
        openai: hasOpenAI,
        ollama: hasOllama,
      },
    },
  });
}
