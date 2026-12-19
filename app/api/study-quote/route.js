import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const FALLBACK_QUOTES = [
  {
    quote:
      "Deep work is the ability to focus without distraction on a cognitively demanding task.",
    author: "Cal Newport",
    source: "Curated Study Principle",
  },
  {
    quote:
      "Plans are nothing; planning is everything. Time-blocking converts intentions into scheduled reality.",
    author: "Dwight D. Eisenhower",
    source: "Curated Study Principle",
  },
  {
    quote:
      "Spaced repetition and active recall outperform passive re-reading by orders of magnitude.",
    author: "Cognitive Learning Science",
    source: "Curated Study Principle",
  },
  {
    quote:
      "First solve the problem. Then, write the code.",
    author: "John Johnson",
    source: "CS Engineering Wisdom",
  },
];

export async function GET() {
  try {
    const response = await fetch("https://dummyjson.com/quotes/random", {
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });

    if (!response.ok) {
      throw new Error(`Upstream HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data?.quote) {
      throw new Error("Invalid quote payload");
    }

    return NextResponse.json({
      quote: data.quote,
      author: data.author || "Unknown",
      source: "DummyJSON Public REST API",
      liveExternal: true,
    });
  } catch {
    const fallback =
      FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
    return NextResponse.json({
      ...fallback,
      liveExternal: false,
    });
  }
}
