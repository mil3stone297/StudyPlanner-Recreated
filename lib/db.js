import { neon } from "@neondatabase/serverless";

let _sql = null;
let _schemaPromise = null;

export function getDatabaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function isDatabaseConfigured() {
  return Boolean(getDatabaseUrl());
}

export function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error(
      "Database is not configured. Connect Neon Postgres (DATABASE_URL) in Vercel or .env.local."
    );
  }
  if (!_sql) {
    _sql = neon(url);
  }
  return _sql;
}

async function initSchema() {
  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT PRIMARY KEY,
      daily_target_hours NUMERIC(4,1) NOT NULL DEFAULT 4,
      semester TEXT NOT NULL DEFAULT 'Current Semester',
      major TEXT NOT NULL DEFAULT 'Computer Science & Engineering',
      is_auto_scheduled BOOLEAN NOT NULL DEFAULT FALSE,
      last_scheduled_time TEXT,
      last_ai_strategy JSONB,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      code TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#2563EB',
      bg_light TEXT NOT NULL DEFAULT '#EFF6FF',
      border_color TEXT NOT NULL DEFAULT '#BFDBFE',
      target_hours NUMERIC(6,2) NOT NULL DEFAULT 30,
      completed_hours NUMERIC(6,2) NOT NULL DEFAULT 0,
      syllabus_progress INTEGER NOT NULL DEFAULT 0,
      instructor TEXT NOT NULL DEFAULT 'Faculty Instructor',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON subjects (user_id)`;

  await sql`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      due_date TEXT NOT NULL,
      estimated_minutes INTEGER NOT NULL DEFAULT 45,
      priority TEXT NOT NULL DEFAULT 'Medium',
      status TEXT NOT NULL DEFAULT 'Pending',
      scheduled_slot TEXT,
      notes TEXT NOT NULL DEFAULT '',
      ai_reason TEXT,
      subtasks JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks (user_id)`;

  await sql`
    CREATE TABLE IF NOT EXISTS exams (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      exam_name TEXT NOT NULL,
      date TEXT NOT NULL,
      readiness TEXT NOT NULL DEFAULT 'Moderate',
      readiness_override TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_exams_user_id ON exams (user_id)`;

  await sql`
    CREATE TABLE IF NOT EXISTS study_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      minutes INTEGER NOT NULL,
      mode TEXT NOT NULL DEFAULT 'POMODORO',
      notes TEXT NOT NULL DEFAULT '',
      completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON study_sessions (user_id)`;

  await sql`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      quick_replies JSONB NOT NULL DEFAULT '[]'::jsonb,
      action JSONB,
      action_done_label TEXT,
      meta JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages (user_id)`;
}

export async function ensureSchema() {
  if (!_schemaPromise) {
    _schemaPromise = initSchema().catch((err) => {
      _schemaPromise = null;
      throw err;
    });
  }
  await _schemaPromise;
}
