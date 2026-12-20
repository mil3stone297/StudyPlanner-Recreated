# StudyFlow – AI Smart Study Planner 🎓⚡

> **Inspired by Motion (YC W20) & Sunsama (Product Hunt)**  
> Full-stack Next.js & AI-powered time-blocking, syllabus readiness tracker, and deep-work study optimizer for Computer Science and Engineering university students.
>
> - **Live Deployment:** https://studyplanner-recreated.vercel.app
> - **GitHub Repository:** https://github.com/mil3stone297/StudyPlanner-Recreated

---

## 🚀 Product Overview

University students face massive cognitive overload balancing dense theoretical subjects, coding lab assignments, project milestones, and upcoming semester exams. Traditional to-do lists fail because they don't solve the hardest problem: **deciding *when* and *how* to execute tasks given limited free hours and approaching exams**.

**StudyFlow (Milestone-2)** upgrades the Milestone-1 MVP into a full-stack, REST-API-backed, AI-powered study planner:

1. **AI Syllabus-Aware Time-Blocking Scheduler (`POST /api/ai/schedule`)**:
   - Analyzes pending tasks, task durations, upcoming exam deadlines, syllabus coverage gaps, and your custom evening study window/focus goal.
   - Generates a non-overlapping schedule with per-task AI reasoning (`aiReason`), overall strategy summary, and late-night burnout warnings.
2. **AI Task Breakdown & Smart Form Assistant (`POST /api/ai/task-assist`)**:
   - Type a short topic or assignment phrase in the Planner modal and click **AI Auto-Fill** to automatically infer the matching subject, realistic duration, exam-weighted priority, rationale, and 3–5 actionable study micro-steps.
3. **AI Exam Readiness & Active-Recall Coach (`POST /api/ai/study-insights`)**:
   - Evaluates live syllabus progress vs. exam countdowns to surface at-risk courses, daily target recommendations, high-ROI next steps, and subject-specific 25-minute active-recall checkpoints right inside the Pomodoro Timer.
4. **Context-Aware AI Study Chatbot (`POST /api/ai/chat`, `/chat` & Floating Drawer)**:
   - Conversational tutor and study assistant connected to your live courses, tasks, and exams — answers CS concept questions, recommends what to study next, and creates tasks or triggers AI scheduling directly from chat.
5. **Full REST API CRUD & Session Persistence (`/api/...`)**:
   - Full Create, Read, Update, and Delete workflows for Tasks, Subjects, Upcoming Exams, and Pomodoro Focus Session Logs, plus external public REST API motivation integration (`/api/study-quote`).

---

## 🏛️ Architecture & Project Structure

```
studyflow/
├── app/
│   ├── api/
│   │   ├── health/route.js           # Backend & AI provider status (no secrets exposed)
│   │   ├── reset/route.js            # Demo dataset reset endpoint
│   │   ├── study-quote/route.js      # External REST API integration (DummyJSON + fallback)
│   │   ├── tasks/route.js            # GET / POST tasks
│   │   ├── tasks/[id]/route.js       # PATCH / DELETE tasks & subtasks
│   │   ├── tasks/schedule/route.js   # Deterministic priority auto-schedule & clear
│   │   ├── subjects/route.js         # GET / POST academic subjects
│   │   ├── subjects/[id]/route.js    # PATCH / DELETE subjects
│   │   ├── exams/route.js            # GET / POST upcoming exams
│   │   ├── exams/[id]/route.js       # PATCH / DELETE exams
│   │   ├── sessions/route.js         # GET / POST Pomodoro focus session logs
│   │   └── ai/
│   │       ├── chat/route.js         # Context-Aware AI Study Chatbot with task/schedule actions
│   │       ├── schedule/route.js     # AI Syllabus-Aware Evening Scheduler
│   │       ├── task-assist/route.js  # AI Form Auto-Fill & Subtask Breakdown
│   │       └── study-insights/route.js # AI Exam Readiness & Active-Recall Coach
│   ├── layout.js                     # Global Root Layout with Auth/Study Context, Toast & Chatbot
│   ├── page.js                       # Landing Page
│   ├── login/page.js                 # Validated Student Login & Profile Target Setup
│   ├── dashboard/page.js             # Dashboard, AI Timeblocker, Quote Widget & Exams
│   ├── planner/page.js               # Full Task CRUD Planner with AI Task Modal & Filters
│   ├── timer/page.js                 # Pomodoro Timer, AI Active-Recall Coach & Logs
│   ├── subjects/page.js              # Subjects/Exams CRUD & AI Readiness Analyzer
│   └── chat/page.js                  # Full-screen StudyFlow AI Study Chatbot page
├── components/
│   ├── ApiStatusBanner.jsx           # API error notification & retry bar
│   ├── Badge.jsx                     # Priority & status pills
│   ├── Button.jsx                    # Design system button variants
│   ├── Card.jsx                      # Elevated surface card
│   ├── EmptyState.jsx                # Friendly zero-match empty state
│   ├── ExamModal.jsx                 # Create/Edit exam modal
│   ├── FloatingChatbot.jsx           # Persistent floating AI Study Chatbot drawer
│   ├── Input.jsx                     # Controlled form input with hydration-safe IDs
│   ├── Modal.jsx                     # Accessible dialog overlay
│   ├── Navbar.jsx                    # Responsive header with mobile drawer & AI status
│   ├── Sidebar.jsx                   # Desktop navigation & quick AI optimize trigger
│   ├── StudyChatbot.jsx              # Conversational AI study tutor & action component
│   ├── SubjectModal.jsx              # Create/Edit subject modal
│   ├── Table.jsx                     # Responsive data table
│   ├── TaskModal.jsx                 # Create/Edit task modal with AI Auto-Fill & subtasks
│   └── Toast.jsx                     # Floating status notifications
├── context/
│   ├── AuthContext.jsx               # Student session & localStorage persistence
│   └── StudyContext.jsx              # REST-backed global state, loading/error handling & AI actions
├── lib/
│   ├── aiClient.js                   # Server-side AI client (Gemini / OpenAI / Ollama + heuristic fallback)
│   └── store.js                      # Persistent JSON store (.data/studyflow-db.json or tmpdir fallback)
├── data/
│   └── dummyData.js                  # Initial CS student dataset & date helpers
├── .env.example                      # Safe template for AI API environment variables
├── .gitignore                        # Ignores .env*, .data/, node_modules/, .next/
├── DESIGN-SYSTEM.md                  # Visual tokens, typography & component specs
└── PRODUCT-ASSUMPTIONS.md            # Team Milestone-1 worksheet (student-authored)
```

---

## 🔐 Multi-User Auth & Database (Clerk + Neon Postgres)

StudyFlow now runs on real per-user accounts and persistent serverless Postgres:
- **Authentication:** [Clerk](https://clerk.com/) (`@clerk/nextjs`) protects `/dashboard`, `/planner`, `/timer`, `/subjects`, `/chat`, and returns `401` on all private `/api/*` routes when signed out.
- **Database:** [Neon Postgres](https://neon.tech/) (`@neondatabase/serverless`) isolates `user_settings`, `subjects`, `tasks`, `exams`, `study_sessions`, and `chat_messages` strictly by `user_id`. Schema auto-initializes on first request via `lib/db.js`.
- **Onboarding:** New users start with a private empty workspace and can add their own courses or click **Load Sample Semester** (scoped strictly to their own account).
- **Live Streaks:** `todayStudiedMinutes` and `studyStreakDays` are computed from real rows in `study_sessions`.

---

## 🤖 AI Provider Configuration (Environment Variables)

StudyFlow keeps all AI keys strictly on the server inside Next.js API routes. Never commit `.env.local` to GitHub.

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Configure **any one** provider in `.env.local`:
   - **Google Gemini (Recommended)**:
     ```env
     AI_PROVIDER=gemini
     GEMINI_API_KEY=your_google_gemini_api_key
     GEMINI_MODEL=gemini-2.5-flash
     ```
   - **OpenAI**:
     ```env
     AI_PROVIDER=openai
     OPENAI_API_KEY=your_openai_api_key
     OPENAI_MODEL=gpt-4o-mini
     ```
   - **Local Ollama**:
     ```env
     AI_PROVIDER=ollama
     OLLAMA_BASE_URL=http://localhost:11434
     OLLAMA_MODEL=llama3.2
     ```

> **Smart Heuristic Mode:** If no API key is configured yet, StudyFlow automatically falls back to its built-in domain-specific heuristic engine (clearly badged in the UI) so all scheduling, task breakdown, and readiness workflows remain testable out-of-the-box.

---

## 🛠️ Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional for live LLM):**
   Create `.env.local` from `.env.example` and add your `GEMINI_API_KEY` (or `OPENAI_API_KEY`).

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Production build & lint verification:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

---

## ☁️ Deploying to Vercel & GitHub Submission

1. Push the repository to GitHub (verify `.env.local` is ignored by `.gitignore` and never committed).
2. Import the repository in **Vercel**.
3. Add `GEMINI_API_KEY` (and `AI_PROVIDER=gemini`) under **Project Settings → Environment Variables**.
4. Deploy and test `/api/health`, `/dashboard`, `/planner`, `/timer`, and `/subjects`.

---

## 📋 Milestone-2 Checklist

- [x] **Next.js App Router & Responsive UI:** Desktop & mobile navigation across `/`, `/login`, `/dashboard`, `/planner`, `/timer`, and `/subjects`
- [x] **State Management & Forms:** React Hooks (`useState`, `useEffect`), `AuthContext`, `StudyContext`, controlled forms with validation
- [x] **REST API & Full CRUD:** `fetch`-powered `GET`, `POST`, `PATCH`, `DELETE` endpoints for tasks, subjects, exams, and Pomodoro sessions + loading & error states
- [x] **External REST API Integration:** `/api/study-quote` fetching live quotes with timeout & fallback handling
- [x] **Meaningful AI Features:** AI Syllabus-Aware Scheduler, AI Task Auto-Fill & Breakdown, and AI Exam Readiness & Active-Recall Coach (supporting Gemini, OpenAI, and Ollama via env vars)
- [x] **Security:** `.gitignore` and `.env.example` ensure API keys remain strictly server-side
