/**
 * Server-side multi-provider AI client supporting Google Gemini, OpenAI, and Ollama.
 * Reads API credentials strictly from environment variables (never exposed to browser).
 */

export function detectConfiguredProvider() {
  const pref = (process.env.AI_PROVIDER || "auto").toLowerCase();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());
  const hasOllama = Boolean(process.env.OLLAMA_BASE_URL?.trim());

  if (pref === "gemini" && hasGemini) return "gemini";
  if (pref === "openai" && hasOpenAI) return "openai";
  if (pref === "ollama" && hasOllama) return "ollama";
  if (hasGemini) return "gemini";
  if (hasOpenAI) return "openai";
  if (hasOllama) return "ollama";
  return null;
}

function parseJsonResponse(rawText) {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty response returned by AI provider.");
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

async function callGemini(systemPrompt, userPrompt) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Gemini error (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return {
    data: parseJsonResponse(text),
    provider: "gemini",
    model,
  };
}

async function callOpenAI(systemPrompt, userPrompt) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI error (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  return {
    data: parseJsonResponse(text),
    provider: "openai",
    model,
  };
}

async function callOllama(systemPrompt, userPrompt) {
  const baseUrl = process.env.OLLAMA_BASE_URL?.trim().replace(/\/+$/, "");
  const model = process.env.OLLAMA_MODEL?.trim() || "llama3.2";

  const res = await fetch(`${baseUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      model,
      stream: false,
      format: "json",
      system: systemPrompt,
      prompt: userPrompt,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Ollama error (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  return {
    data: parseJsonResponse(data?.response),
    provider: "ollama",
    model,
  };
}

/**
 * Execute structured JSON inference against the configured AI provider.
 * When no API key is set (or forceHeuristic=true), uses the caller's heuristicBuilder cleanly.
 */
export async function generateStructuredAI({
  systemPrompt,
  userPrompt,
  heuristicBuilder,
  forceHeuristic = false,
}) {
  const provider = forceHeuristic ? null : detectConfiguredProvider();

  if (!provider) {
    return {
      result: heuristicBuilder(),
      meta: {
        mode: "heuristic-fallback",
        provider: "heuristic",
        model: "StudyFlow Rules Engine v2",
        notice: forceHeuristic
          ? "Generated with local heuristic fallback."
          : "Smart Heuristic Mode active. Add GEMINI_API_KEY, OPENAI_API_KEY, or OLLAMA_BASE_URL in .env.local for live LLM inference.",
      },
    };
  }

  let output;
  if (provider === "gemini") {
    output = await callGemini(systemPrompt, userPrompt);
  } else if (provider === "openai") {
    output = await callOpenAI(systemPrompt, userPrompt);
  } else {
    output = await callOllama(systemPrompt, userPrompt);
  }

  return {
    result: output.data,
    meta: {
      mode: "live-ai",
      provider: output.provider,
      model: output.model,
      notice: null,
    },
  };
}
