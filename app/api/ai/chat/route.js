import { NextResponse } from "next/server";
import { requireUserId } from "../../../../lib/auth";
import { generateStructuredAI } from "../../../../lib/aiClient";
import {
  clearChatMessages,
  getChatMessages,
  getUserWorkspace,
  markChatActionDone,
  saveChatMessage,
} from "../../../../lib/store";

export const dynamic = "force-dynamic";

const CS_CONCEPT_GUIDES = [
  {
    keywords: ["deadlock", "coffman", "banker", "semaphore", "mutex", "synchronization"],
    subject: "Operating Systems",
    title: "Revise Deadlock Conditions & Banker's Algorithm",
    reply:
      "In Operating Systems, a deadlock occurs only when all 4 **Coffman conditions** hold simultaneously:\n" +
      "1. **Mutual Exclusion** – at least one non-shareable resource.\n" +
      "2. **Hold and Wait** – a process holds ≥1 resource while waiting for more.\n" +
      "3. **No Preemption** – resources are released only voluntarily.\n" +
      "4. **Circular Wait** – a closed cycle of waiting processes.\n\n" +
      "You can prevent deadlocks by breaking any one condition (e.g., imposing a global lock ordering breaks Circular Wait) or avoid them dynamically using **Banker's Algorithm** safety checks.",
    quickReplies: [
      "Turn this into a 45m OS study task",
      "Give me a 25m active-recall quiz on OS",
      "What should I study next tonight?",
    ],
  },
  {
    keywords: ["scheduling", "sjf", "round robin", "fcfs", "turnaround", "context switch", "cpu"],
    subject: "Operating Systems",
    title: "Practice CPU Scheduling Gantt Charts (SJF & Round Robin)",
    reply:
      "Key formulas for CPU scheduling exam problems:\n" +
      "- **Completion Time (CT)**: Timestamp when process finishes.\n" +
      "- **Turnaround Time (TAT)** = `CT - Arrival Time`\n" +
      "- **Waiting Time (WT)** = `TAT - Burst Time`\n\n" +
      "Watch out for **Preemptive SJF (SRTF)** when a shorter job arrives mid-burst, and remember **Round Robin** tracks a FIFO ready queue strictly at each time quantum boundary.",
    quickReplies: [
      "Create a practice task for Round Robin",
      "When is my OS exam?",
      "Plan my evening study schedule",
    ],
  },
  {
    keywords: ["avl", "bst", "binary search tree", "linked list", "floyd", "cycle", "tree", "graph", "dijkstra", "dsa", "complexity", "big o"],
    subject: "Data Structures & Algorithms",
    title: "Practice DSA Implementations & Time Complexity",
    reply:
      "For DSA coding & theory exams, lock down both invariants and edge cases:\n" +
      "- **Linked Lists / Floyd's Cycle**: Fast pointer moves 2x, slow moves 1x. Once they meet, reset `slow = head` and advance both 1 step at a time to locate the cycle entry node in `O(n)` time, `O(1)` space.\n" +
      "- **AVL Rotations**: Balance factor = `height(left) - height(right)` ∈ `{-1, 0, +1}`. Fix LL/RR with a single rotation and LR/RL with a double rotation.\n" +
      "- **Always state time + auxiliary space** for empty, single-element, and worst-case inputs.",
    quickReplies: [
      "Create a 60m DSA practice task",
      "Explain my DSA readiness",
      "Schedule my high-priority tasks",
    ],
  },
  {
    keywords: ["k-map", "karnaugh", "boolean", "cache", "set-associative", "pipeline", "flip-flop", "mux", "ddco"],
    subject: "Digital Design & Computer Organization",
    title: "Solve K-Map & Cache Mapping Exercises",
    reply:
      "Quick DDCO exam checklist:\n" +
      "- **K-Maps**: Group only powers of 2 (`1, 2, 4, 8`), wrap across opposite edges/corners, cover every `1` with the largest possible prime implicants, and use don't-cares (`X`) only when they enlarge a group.\n" +
      "- **Cache Mapping**: Address bits split into `[Tag | Index | Block Offset]`, where `Offset = log2(blockSize)` and `Index = log2(numSets)`.",
    quickReplies: [
      "Add a 45m DDCO practice task",
      "How ready am I for DDCO?",
      "What should I study tonight?",
    ],
  },
  {
    keywords: ["polymorphism", "oop", "factory", "pattern", "inheritance", "interface", "stream", "lambda", "java", "c++"],
    subject: "Object-Oriented Programming (Java/C++)",
    title: "Review OOP Design Patterns & Polymorphism",
    reply:
      "Core OOP concepts tested in practicals & vivas:\n" +
      "- **Compile-time vs. Runtime Polymorphism**: Method overloading resolves at compile time by signature; method overriding dispatches dynamically at runtime via the object's vtable/actual type.\n" +
      "- **Abstract Factory / Strategy**: Program to interfaces rather than concrete classes so new variants plug in without modifying client code.",
    quickReplies: [
      "Add a 45m OOP coding task",
      "Check my OOP progress",
      "Plan my evening study schedule",
    ],
  },
  {
    keywords: ["eigenvalue", "gaussian", "matrix", "bayes", "probability", "variance", "math", "linear"],
    subject: "Computational Mathematics & Probability",
    title: "Solve Eigenvalues & Probability Problem Set",
    reply:
      "Two fast checks for Computational Math & Probability exams:\n" +
      "- **Eigenvalues**: After finding `det(A - λI) = 0`, double-check that `sum(λ_i) = trace(A)` and `product(λ_i) = det(A)`.\n" +
      "- **Bayes' Theorem**: Sketch the probability tree first so conditional priors (`P(A|B)`) and total probability denominators (`P(B)`) stay consistent.",
    quickReplies: [
      "Add a 60m Math practice task",
      "Check my Math exam readiness",
      "What should I study tonight?",
    ],
  },
];

function inferSubjectFromText(text, subjects) {
  const lower = text.toLowerCase();
  for (const s of subjects) {
    if (
      lower.includes(s.name.toLowerCase()) ||
      lower.includes(s.code.toLowerCase())
    ) {
      return s.name;
    }
  }
  for (const guide of CS_CONCEPT_GUIDES) {
    if (guide.keywords.some((kw) => lower.includes(kw))) {
      const found = subjects.find((s) =>
        s.name.toLowerCase().includes(guide.subject.toLowerCase().slice(0, 10))
      );
      if (found) return found.name;
    }
  }
  return subjects[0]?.name || "Data Structures & Algorithms";
}

function buildHeuristicChatReply(message, db) {
  const lower = message.toLowerCase();
  const pending = db.tasks.filter((t) => t.status === "Pending");
  const sortedExams = [...db.exams].sort((a, b) => a.daysLeft - b.daysLeft);
  const nearestExam = sortedExams[0];
  const lowestSubj = [...db.subjects].sort(
    (a, b) => a.syllabusProgress - b.syllabusProgress
  )[0];
  const highTasks = pending.filter((t) => t.priority === "High");

  // 1. Explicit intent: Create / Add task
  if (
    /(^|\b)(add|create|make|new)\b.*\b(task|todo|assignment|reminder)\b/i.test(
      message
    ) ||
    /turn this into a .*task/i.test(lower)
  ) {
    const minMatch = message.match(/(\d+)\s*(min|mins|minute|minutes|m)\b/i);
    const estimatedMinutes = minMatch
      ? Math.max(15, Math.min(180, Number(minMatch[1])))
      : 45;
    const priority = /high|urgent|asap|exam/i.test(lower)
      ? "High"
      : /low|optional/i.test(lower)
      ? "Low"
      : "Medium";
    const subject = inferSubjectFromText(message, db.subjects);
    const cleaned = message
      .replace(/^(please\s+)?(add|create|make|new)\s+(a\s+)?/i, "")
      .replace(/\b(\d+)\s*(min|mins|minute|minutes|m)\b/gi, "")
      .replace(/\b(high|medium|low)\s+priority\b/gi, "")
      .replace(/\b(study\s+)?task\s*(for|to|about)?\b/gi, "")
      .trim();

    const title =
      cleaned.length >= 4
        ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
        : `Study ${subject} Key Topics`;
    const dueDate = new Date(Date.now() + 86400000 * 2)
      .toISOString()
      .split("T")[0];

    return {
      reply: `I prepared a ready-to-save study task for **${subject}** (${estimatedMinutes} mins, **${priority}** priority). Click **Add Task to Planner** below to save it immediately.`,
      quickReplies: [
        "Schedule my tasks for tonight",
        "What should I focus on first?",
      ],
      action: {
        type: "CREATE_TASK",
        label: "Add Task to Planner",
        payload: {
          title,
          subject,
          estimatedMinutes,
          priority,
          dueDate,
          notes: "Created via StudyFlow AI Chatbot.",
          subtasks: [
            {
              id: `st_chat_${Date.now()}_1`,
              text: `Review core definitions & lecture notes for ${title}`,
              done: false,
            },
            {
              id: `st_chat_${Date.now()}_2`,
              text: "Work through 2–3 exam-style practice problems",
              done: false,
            },
            {
              id: `st_chat_${Date.now()}_3`,
              text: "Summarize key takeaways & edge cases",
              done: false,
            },
          ],
        },
      },
    };
  }

  // 2. Explicit intent: Schedule / Plan evening
  if (
    /(schedule|timeblock|time-block|plan my (day|evening|tonight)|auto[- ]?schedule|optimize my day)/i.test(
      lower
    )
  ) {
    const topTwo = highTasks.slice(0, 2).map((t) => `"${t.title}"`);
    return {
      reply:
        pending.length > 0
          ? `You currently have **${pending.length} pending tasks** (${highTasks.length} high-priority). Based on your nearest exam (**${
              nearestExam ? `${nearestExam.subject} in ${nearestExam.daysLeft}d` : "upcoming coursework"
            }**), I recommend prioritizing ${
              topTwo.length > 0 ? topTwo.join(" and ") : `"${pending[0].title}"`
            } in your early evening blocks.\n\nClick below to run the **AI Day Optimizer** and assign non-overlapping slots!`
          : "All your tasks are currently marked completed! Add a new task in the Planner or start a review Pomodoro.",
      quickReplies: [
        "Which exam needs the most focus?",
        "Add a 45m revision task",
      ],
      action:
        pending.length > 0
          ? {
              type: "RUN_SCHEDULE",
              label: "Run AI Optimize My Day",
              payload: {
                startTime: "16:00",
                endTime: "23:00",
                breakMinutes: 15,
                focusGoal: nearestExam
                  ? `Prioritize ${nearestExam.subject}`
                  : "",
              },
            }
          : null,
    };
  }

  // 3. Explicit intent: What to study / Exam readiness / Progress
  if (
    /(what should i study|study first|focus|priority|urgent|exam|midterm|readiness|behind|progress|syllabus|gap)/i.test(
      lower
    )
  ) {
    const examSummary = sortedExams
      .slice(0, 3)
      .map(
        (ex) =>
          `- **${ex.subject}** (${ex.examName}): **${ex.daysLeft} days left** • ${ex.syllabusStatus} (${ex.readiness})`
      )
      .join("\n");

    const topTask = highTasks[0] || pending[0];
    return {
      reply:
        `Here is your live academic snapshot:\n${examSummary || "- No upcoming exams recorded."}\n\n` +
        (lowestSubj
          ? `**Lowest Syllabus Coverage:** ${lowestSubj.code} – ${lowestSubj.name} at **${lowestSubj.syllabusProgress}%** (${lowestSubj.completedHours}h / ${lowestSubj.targetHours}h).\n`
          : "") +
        (topTask
          ? `**Recommended Immediate Action:** Start with **${topTask.title}** (${topTask.estimatedMinutes}m, ${topTask.priority} priority) or run a 25-minute Pomodoro sprint.`
          : "You've cleared all pending tasks — great job!"),
      quickReplies: [
        "Plan my evening study schedule",
        "Start a Pomodoro on my urgent subject",
        "Explain OS Deadlock conditions",
      ],
      action: topTask
        ? {
            type: "START_POMODORO",
            label: `Open Timer (${topTask.subject.split(" ")[0]})`,
            payload: { subject: topTask.subject },
          }
        : null,
    };
  }

  // 4. CS Concept Tutor Questions
  for (const guide of CS_CONCEPT_GUIDES) {
    if (guide.keywords.some((kw) => lower.includes(kw))) {
      return {
        reply: guide.reply,
        quickReplies: guide.quickReplies,
        action: {
          type: "CREATE_TASK",
          label: `Create 45m ${guide.subject.split(" ")[0]} Task`,
          payload: {
            title: guide.title,
            subject: guide.subject,
            estimatedMinutes: 45,
            priority: "Medium",
            dueDate: new Date(Date.now() + 86400000 * 2)
              .toISOString()
              .split("T")[0],
            notes: "Added from AI Tutor chat explanation.",
            subtasks: [],
          },
        },
      };
    }
  }

  // 5. Default conversational study assistant response
  const studiedHrs = ((db.todayStudiedMinutes || 0) / 60).toFixed(1);
  return {
    reply:
      `Hi! I'm **StudyFlow AI**, connected to your live workspace (**${pending.length} pending tasks**, **${studiedHrs}h studied today**, and **${db.exams.length} upcoming exams**).\n\n` +
      `You can ask me things like:\n` +
      `- *"What should I study first tonight?"*\n` +
      `- *"Plan my evening study schedule"*\n` +
      `- *"Create a 60m task to revise AVL rotations"*\n` +
      `- *"Explain Coffman deadlock conditions or Round Robin"*`,
    quickReplies: [
      "What should I study first tonight?",
      "Which exam needs the most focus right now?",
      "Plan my evening study schedule",
    ],
    action: null,
  };
}

export async function GET() {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const messages = await getChatMessages(userId);
    return NextResponse.json({ messages });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load chat history.", details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json();
    const messageId = typeof body.messageId === "string" ? body.messageId : "";
    const label = typeof body.label === "string" ? body.label : "Done";
    if (!messageId) {
      return NextResponse.json({ error: "messageId required." }, { status: 400 });
    }
    const updated = await markChatActionDone(userId, messageId, label);
    return NextResponse.json({ message: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update chat message.", details: error.message },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    await clearChatMessages(userId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to clear chat history.", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const { userId, response } = await requireUserId();
  if (response) return response;

  try {
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const forceHeuristic = Boolean(body.forceHeuristic);

    if (!message) {
      return NextResponse.json(
        { error: "Please enter a message for the StudyFlow chatbot." },
        { status: 400 }
      );
    }

    const db = await getUserWorkspace(userId);

    const systemPrompt = `You are StudyFlow AI, an intelligent academic tutor and study-planning chatbot for a Computer Science undergraduate student.
You have access to the student's live workspace: enrolled subjects, syllabus coverage %, pending/completed tasks, upcoming exams with daysLeft, and today's studied minutes.
Guidelines:
1. Answer clearly, concisely, and helpfully using live data when asked about priorities, schedules, or exam readiness.
2. When asked CS/engineering concept questions (DSA, OS, DDCO, OOP, Math), teach clearly with concrete examples or formulas.
3. Return ONLY valid JSON matching this schema:
{
  "reply": "string (helpful response, markdown bold/lists allowed)",
  "quickReplies": ["up to 3 short suggested follow-up prompts"],
  "action": null OR {
    "type": "CREATE_TASK" | "RUN_SCHEDULE" | "START_POMODORO",
    "label": "short button label",
    "payload": { ... }
  }
}
4. If the user asks to add/create a task, populate action with type="CREATE_TASK" and payload={title, subject (MUST match an enrolled subject name), estimatedMinutes (15-180), priority ("High"|"Medium"|"Low"), dueDate (YYYY-MM-DD), notes, subtasks: [{text, done:false}]}.
5. If the user asks to auto-schedule or plan their evening, set action={type:"RUN_SCHEDULE", label:"Run AI Optimize My Day", payload:{startTime:"16:00", endTime:"23:00", breakMinutes:15, focusGoal:""}}.`;

    const userPrompt = JSON.stringify({
      userMessage: message,
      recentConversation: history.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      liveWorkspace: {
        todayStudiedMinutes: db.todayStudiedMinutes,
        subjects: db.subjects.map((s) => ({
          code: s.code,
          name: s.name,
          syllabusProgress: s.syllabusProgress,
          completedHours: s.completedHours,
          targetHours: s.targetHours,
        })),
        upcomingExams: db.exams,
        pendingTasks: db.tasks
          .filter((t) => t.status === "Pending")
          .slice(0, 12)
          .map((t) => ({
            title: t.title,
            subject: t.subject,
            priority: t.priority,
            dueDate: t.dueDate,
            estimatedMinutes: t.estimatedMinutes,
            scheduledSlot: t.scheduledSlot,
          })),
      },
    });

    const { result, meta } = await generateStructuredAI({
      systemPrompt,
      userPrompt,
      forceHeuristic,
      heuristicBuilder: () => buildHeuristicChatReply(message, db),
    });

    const normalizedAction = result?.action?.type
      ? {
          type: result.action.type,
          label: result.action.label || "Apply Action",
          payload: result.action.payload || {},
        }
      : null;

    if (
      normalizedAction?.type === "CREATE_TASK" &&
      normalizedAction.payload
    ) {
      const matchedSubj = db.subjects.find(
        (s) =>
          s.name.toLowerCase() ===
          String(normalizedAction.payload.subject || "").toLowerCase()
      );
      normalizedAction.payload.subject =
        matchedSubj?.name || db.subjects[0]?.name || "Data Structures & Algorithms";
      normalizedAction.payload.dueDate =
        normalizedAction.payload.dueDate ||
        new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0];
      normalizedAction.payload.estimatedMinutes = Math.max(
        15,
        Math.min(180, Number(normalizedAction.payload.estimatedMinutes) || 45)
      );
      if (Array.isArray(normalizedAction.payload.subtasks)) {
        normalizedAction.payload.subtasks = normalizedAction.payload.subtasks.map(
          (st, idx) =>
            typeof st === "string"
              ? { id: `st_ai_${Date.now()}_${idx}`, text: st, done: false }
              : {
                  id: st.id || `st_ai_${Date.now()}_${idx}`,
                  text: st.text || String(st),
                  done: Boolean(st.done),
                }
        );
      }
    }

    const replyText =
      typeof result?.reply === "string" && result.reply.trim()
        ? result.reply.trim()
        : "I'm ready to help with your study schedule and CS topics!";
    const quickReplies = Array.isArray(result?.quickReplies)
      ? result.quickReplies.slice(0, 3)
      : [];

    const userMessage = await saveChatMessage(userId, {
      role: "user",
      content: message,
    });
    const assistantMessage = await saveChatMessage(userId, {
      role: "assistant",
      content: replyText,
      quickReplies,
      action: normalizedAction,
      meta,
    });

    return NextResponse.json({
      userMessage,
      assistantMessage,
      reply: replyText,
      quickReplies,
      action: normalizedAction,
      meta,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message || "StudyFlow chatbot failed to respond.",
        providerError: true,
      },
      { status: 502 }
    );
  }
}
