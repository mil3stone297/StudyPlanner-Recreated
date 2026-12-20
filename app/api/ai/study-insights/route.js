import { NextResponse } from "next/server";
import { requireUserId } from "../../../../lib/auth";
import { generateStructuredAI } from "../../../../lib/aiClient";
import { getUserWorkspace } from "../../../../lib/store";

export const dynamic = "force-dynamic";

function buildHeuristicInsights(db, focusSubject) {
  const subjectsWithMetrics = db.subjects.map((subj) => {
    const exam = db.exams.find(
      (e) => e.subject.toLowerCase() === subj.name.toLowerCase()
    );
    const pendingForSubj = db.tasks.filter(
      (t) => t.status === "Pending" && t.subject === subj.name
    );
    const remainingHours = Math.max(0, subj.targetHours - subj.completedHours);
    const daysLeft = exam ? Math.max(1, exam.daysLeft) : 21;
    const hoursPerDayNeeded = parseFloat((remainingHours / daysLeft).toFixed(1));

    let riskLevel = "On Track";
    if (exam && exam.daysLeft <= 7 && subj.syllabusProgress < 75) {
      riskLevel = "High Risk";
    } else if (subj.syllabusProgress < 58 || pendingForSubj.length >= 2) {
      riskLevel = "Watch";
    }

    return {
      subj,
      exam,
      pendingCount: pendingForSubj.length,
      remainingHours,
      hoursPerDayNeeded,
      riskLevel,
    };
  });

  subjectsWithMetrics.sort((a, b) => {
    const rank = { "High Risk": 0, Watch: 1, "On Track": 2 };
    return (rank[a.riskLevel] ?? 2) - (rank[b.riskLevel] ?? 2);
  });

  const atRiskSubjects = subjectsWithMetrics
    .filter((m) => m.riskLevel !== "On Track")
    .slice(0, 3)
    .map((m) => ({
      subject: m.subj.name,
      code: m.subj.code,
      riskLevel: m.riskLevel,
      reason: m.exam
        ? `${m.subj.syllabusProgress}% covered with ${m.exam.examName} in ${m.exam.daysLeft} days (${m.pendingCount} pending tasks).`
        : `${m.subj.syllabusProgress}% syllabus covered with ${m.remainingHours}h remaining to target.`,
      recommendedHoursToday: Math.max(0.5, Math.min(2.5, m.hoursPerDayNeeded)),
    }));

  const urgentExam = [...db.exams].sort((a, b) => a.daysLeft - b.daysLeft)[0];
  const overallStatus = atRiskSubjects.some((a) => a.riskLevel === "High Risk")
    ? "Exam Crunch"
    : atRiskSubjects.length > 0
    ? "Attention Needed"
    : "On Track";

  const topActions = subjectsWithMetrics.slice(0, 3).map((m, idx) => {
    const nextTask = db.tasks.find(
      (t) => t.status === "Pending" && t.subject === m.subj.name
    );
    if (nextTask) {
      return `${idx + 1}. Complete "${nextTask.title}" (${nextTask.estimatedMinutes}m) for ${m.subj.code}.`;
    }
    return `${idx + 1}. Run a 25-minute active recall Pomodoro sprint on ${m.subj.name}.`;
  });

  const activeSubj = focusSubject || urgentExam?.subject || db.subjects[0]?.name;
  const promptTemplates = {
    "Data Structures & Algorithms": [
      "Trace time & space complexity for both best and worst cases without notes.",
      "Draw pointer state transitions step-by-step for an edge case (empty / 1-node / cyclic).",
      "Write pseudocode from memory and verify loop termination invariants.",
    ],
    "Operating Systems": [
      "Compare turnaround vs. waiting time trade-offs across FCFS, SJF, and Round Robin.",
      "Walk through all four Coffman conditions for deadlock and how to break each one.",
      "Explain context switch state saved inside the Process Control Block (PCB).",
    ],
    "Digital Design & Computer Organization": [
      "Verify K-map prime implicant groupings and check for redundant terms.",
      "Compare direct-mapped vs. 4-way set-associative cache tag/index/offset bits.",
      "Trace hazard stalls in a 5-stage instruction pipeline.",
    ],
    "Object-Oriented Programming (Java/C++)": [
      "Explain runtime polymorphism (vtable/dynamic dispatch) vs. compile-time overloading.",
      "Sketch the UML class relationships and explain why composition beats deep inheritance.",
      "Refactor a concrete conditional block into an interface-based strategy/factory.",
    ],
    "Computational Mathematics & Probability": [
      "Derive characteristic polynomial steps for a 3x3 matrix and verify trace = sum of eigenvalues.",
      "Set up Bayes' Theorem conditioning tree carefully before substituting values.",
      "Check linear independence via row-echelon pivot count.",
    ],
  };

  const sessionActiveRecallPrompts =
    promptTemplates[activeSubj] || [
      `Summarize the 3 core theorems or mechanisms in ${activeSubj} from memory.`,
      `Solve 1 medium-difficulty exam problem in ${activeSubj} without looking at notes.`,
      `List your top 2 weak spots in ${activeSubj} to revisit in the next Pomodoro.`,
    ];

  return {
    overallStatus,
    readinessSummary: urgentExam
      ? `${urgentExam.subject} (${urgentExam.examName}) is closest at ${urgentExam.daysLeft} days away. Focus on closing low-coverage subjects while protecting daily deep-work consistency.`
      : "Your semester workload is balanced across active courses.",
    atRiskSubjects,
    topActions,
    focusSubject: activeSubj,
    sessionActiveRecallPrompts,
  };
}

export async function POST(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json().catch(() => ({}));
    const focusSubject =
      typeof body.focusSubject === "string" ? body.focusSubject.trim() : "";
    const forceHeuristic = Boolean(body.forceHeuristic);

    const db = await getUserWorkspace(userId);

    const systemPrompt = `You are StudyFlow's AI Academic Readiness Coach for CS undergraduates.
Analyze the student's live subjects, syllabus progress, upcoming exams, pending tasks, and recent Pomodoro study sessions.
Return ONLY valid JSON with keys:
- overallStatus ("On Track" | "Attention Needed" | "Exam Crunch")
- readinessSummary (string, 2 concise data-backed sentences)
- atRiskSubjects (array of up to 3 objects: {subject, code, riskLevel ("High Risk" | "Watch"), reason, recommendedHoursToday (number)})
- topActions (array of 3 specific next study actions citing actual task titles or subjects)
- focusSubject (string)
- sessionActiveRecallPrompts (array of 3 sharp active-recall / exam-prep checkpoints tailored to focusSubject)`;

    const userPrompt = JSON.stringify({
      focusSubject: focusSubject || db.exams[0]?.subject || db.subjects[0]?.name,
      todayStudiedMinutes: db.todayStudiedMinutes,
      subjects: db.subjects,
      exams: db.exams,
      pendingTasks: db.tasks
        .filter((t) => t.status === "Pending")
        .map((t) => ({
          title: t.title,
          subject: t.subject,
          priority: t.priority,
          dueDate: t.dueDate,
          estimatedMinutes: t.estimatedMinutes,
        })),
      recentSessions: db.sessions.slice(0, 6),
    });

    const { result, meta } = await generateStructuredAI({
      systemPrompt,
      userPrompt,
      forceHeuristic,
      heuristicBuilder: () => buildHeuristicInsights(db, focusSubject),
    });

    return NextResponse.json({
      insights: result,
      meta,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message || "Failed to generate AI study insights.",
        providerError: true,
      },
      { status: 502 }
    );
  }
}
