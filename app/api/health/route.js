import { NextResponse } from "next/server";
import { readDb } from "../../../lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDb();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());
  const hasOllama = Boolean(process.env.OLLAMA_BASE_URL?.trim());
  const configuredPreference = (process.env.AI_PROVIDER || "auto").toLowerCase();

  let activeProvider = "heuristic";
  if (configuredPreference === "gemini" && hasGemini) activeProvider = "gemini";
  else if (configuredPreference === "openai" && hasOpenAI) activeProvider = "openai";
  else if (configuredPreference === "ollama" && hasOllama) activeProvider = "ollama";
  else if (hasGemini) activeProvider = "gemini";
  else if (hasOpenAI) activeProvider = "openai";
  else if (hasOllama) activeProvider = "ollama";

  return NextResponse.json({
    ok: true,
    service: "StudyFlow API",
    timestamp: new Date().toISOString(),
    counts: {
      tasks: db.tasks.length,
      subjects: db.subjects.length,
      exams: db.exams.length,
      sessions: db.sessions.length,
    },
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
