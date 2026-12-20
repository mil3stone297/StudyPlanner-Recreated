import { NextResponse } from "next/server";
import { requireUserId } from "../../../../lib/auth";
import { generateStructuredAI } from "../../../../lib/aiClient";
import { getUserWorkspace } from "../../../../lib/store";

export const dynamic = "force-dynamic";

function buildHeuristicTaskAssist(rawInput, subjects, exams) {
  const lower = rawInput.toLowerCase();

  // Match subject by keywords or subject codes
  let matchedSubject = subjects[0]?.name || "Data Structures & Algorithms";
  const keywordRules = [
    {
      match: ["tree", "graph", "linked list", "array", "dp", "dynamic programming", "sort", "avl", "heap", "dsa", "cs301", "recursion", "hash"],
      target: "Data Structures & Algorithms",
    },
    {
      match: ["os", "deadlock", "semaphore", "mutex", "process", "thread", "scheduling", "paging", "virtual memory", "cpu", "cs302", "banker"],
      target: "Operating Systems",
    },
    {
      match: ["k-map", "karnaugh", "boolean", "flip-flop", "mux", "cache", "alu", "pipeline", "verilog", "circuit", "ddco", "cs303", "gate"],
      target: "Digital Design & Computer Organization",
    },
    {
      match: ["java", "c++", "oop", "polymorphism", "inheritance", "class", "interface", "factory", "pattern", "stream", "lambda", "cs304"],
      target: "Object-Oriented Programming (Java/C++)",
    },
    {
      match: ["math", "eigen", "matrix", "gaussian", "probability", "bayes", "integral", "variance", "distribution", "linear", "ma301"],
      target: "Computational Mathematics & Probability",
    },
  ];

  for (const subj of subjects) {
    if (
      lower.includes(subj.name.toLowerCase()) ||
      lower.includes(subj.code.toLowerCase())
    ) {
      matchedSubject = subj.name;
      break;
    }
  }

  for (const rule of keywordRules) {
    if (rule.match.some((kw) => lower.includes(kw))) {
      const found = subjects.find((s) =>
        s.name.toLowerCase().includes(rule.target.toLowerCase().slice(0, 10))
      );
      if (found) {
        matchedSubject = found.name;
        break;
      }
    }
  }

  // Estimate effort based on complexity signals
  let estimatedMinutes = 45;
  if (/(project|implement|simulate|build|lab|full|complete|midterm|chapter)/i.test(lower)) {
    estimatedMinutes = 75;
  } else if (/(notes|read|summary|review|quick|flashcard)/i.test(lower)) {
    estimatedMinutes = 30;
  } else if (/(solve|practice|problem set|design)/i.test(lower)) {
    estimatedMinutes = 60;
  }

  // Priority based on exam proximity & urgency words
  const relatedExam = exams.find(
    (e) => e.subject.toLowerCase() === matchedSubject.toLowerCase()
  );
  let priority = "Medium";
  if (
    /(urgent|exam|midterm|tomorrow|asap|lab test|quiz)/i.test(lower) ||
    (relatedExam && relatedExam.daysLeft <= 7)
  ) {
    priority = "High";
  } else if (/(optional|extra|read|browse)/i.test(lower)) {
    priority = "Low";
  }

  const cleanTitle =
    rawInput.trim().charAt(0).toUpperCase() + rawInput.trim().slice(1);

  const subtasks = [
    `Review core concepts and lecture definitions for "${cleanTitle}"`,
    `Work through 2–3 representative examples or code traces step-by-step`,
    `Verify edge cases and summarize key formulas/patterns in brief notes`,
  ];

  if (estimatedMinutes >= 60) {
    subtasks.push("Attempt timed self-test questions without looking at solutions");
  }

  return {
    refinedTitle: cleanTitle,
    recommendedSubject: matchedSubject,
    estimatedMinutes,
    priority,
    rationale: relatedExam
      ? `Matched to ${matchedSubject}; ${relatedExam.examName} is ${relatedExam.daysLeft} days away.`
      : `Matched to ${matchedSubject} with effort scaled for hands-on problem solving.`,
    subtasks,
  };
}

export async function POST(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const forceHeuristic = Boolean(body.forceHeuristic);

    if (title.length < 3) {
      return NextResponse.json(
        { error: "Enter at least a short topic or assignment phrase (3+ chars) for AI assist." },
        { status: 400 }
      );
    }

    const db = await getUserWorkspace(userId);

    const systemPrompt = `You are StudyFlow's AI Coursework Breakdown Assistant for CS undergraduates.
Given a brief task description or assignment prompt, infer the best matching subject from the student's enrolled subjects, estimate realistic study minutes (15-180), assign priority (High, Medium, Low) considering upcoming exams, and generate 3 to 5 concrete, actionable study micro-steps.
Return ONLY valid JSON with keys:
- refinedTitle (string)
- recommendedSubject (string, MUST exactly match one of the provided subject names)
- estimatedMinutes (number)
- priority ("High" | "Medium" | "Low")
- rationale (string, concise 1 sentence)
- subtasks (array of 3-5 short actionable strings)`;

    const userPrompt = JSON.stringify({
      taskInput: title,
      extraNotes: notes,
      enrolledSubjects: db.subjects.map((s) => ({
        name: s.name,
        code: s.code,
        syllabusProgress: s.syllabusProgress,
      })),
      upcomingExams: db.exams,
    });

    const { result, meta } = await generateStructuredAI({
      systemPrompt,
      userPrompt,
      forceHeuristic,
      heuristicBuilder: () =>
        buildHeuristicTaskAssist(`${title} ${notes}`.trim(), db.subjects, db.exams),
    });

    const validSubject =
      db.subjects.find(
        (s) => s.name.toLowerCase() === String(result?.recommendedSubject || "").toLowerCase()
      )?.name || db.subjects[0]?.name;

    const validPriority = ["High", "Medium", "Low"].includes(result?.priority)
      ? result.priority
      : "Medium";

    const minutes = Math.max(
      15,
      Math.min(180, Math.round(Number(result?.estimatedMinutes) || 45))
    );

    const subtasks = Array.isArray(result?.subtasks)
      ? result.subtasks
          .filter((s) => typeof s === "string" && s.trim())
          .slice(0, 5)
          .map((text, idx) => ({
            id: `st_ai_${Date.now()}_${idx}`,
            text: text.trim(),
            done: false,
          }))
      : [];

    return NextResponse.json({
      suggestion: {
        refinedTitle: result?.refinedTitle?.trim() || title,
        recommendedSubject: validSubject,
        estimatedMinutes: minutes,
        priority: validPriority,
        rationale: result?.rationale || "Suggested based on topic scope and exam proximity.",
        subtasks,
      },
      meta,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message || "AI task assistant failed.",
        providerError: true,
      },
      { status: 502 }
    );
  }
}
