import crypto from "crypto";
import {
  calculateDaysLeft,
  mockStudySessions,
  mockSubjects,
  mockTasks,
  mockUpcomingExams,
} from "../data/dummyData";
import { ensureSchema, getSql } from "./db";

function makeId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

function mapSubject(row) {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    color: row.color,
    bgLight: row.bg_light,
    borderColor: row.border_color,
    targetHours: Number(row.target_hours),
    completedHours: Number(row.completed_hours),
    syllabusProgress: Number(row.syllabus_progress),
    instructor: row.instructor,
  };
}

function mapTask(row) {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    dueDate: row.due_date,
    estimatedMinutes: Number(row.estimated_minutes),
    priority: row.priority,
    status: row.status,
    scheduledSlot: row.scheduled_slot || null,
    notes: row.notes || "",
    aiReason: row.ai_reason || null,
    subtasks: Array.isArray(row.subtasks) ? row.subtasks : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapExamRow(row, subjects) {
  const matchedSubject = subjects.find(
    (s) =>
      s.name.toLowerCase() === row.subject.toLowerCase() ||
      s.name.toLowerCase().includes(row.subject.toLowerCase()) ||
      row.subject.toLowerCase().includes(s.name.toLowerCase())
  );
  const coveragePct = matchedSubject ? matchedSubject.syllabusProgress : 0;
  const daysLeft = calculateDaysLeft(row.date);
  const derivedReadiness =
    row.readiness_override ||
    (coveragePct >= 75
      ? "High"
      : coveragePct >= 60
      ? "Moderate"
      : "Needs Focus");

  return {
    id: row.id,
    subject: row.subject,
    examName: row.exam_name,
    date: row.date,
    daysLeft,
    syllabusStatus: `${coveragePct}% Covered`,
    readiness: row.readiness || derivedReadiness,
    readinessOverride: row.readiness_override || null,
  };
}

function mapSession(row) {
  return {
    id: row.id,
    subject: row.subject,
    minutes: Number(row.minutes),
    mode: row.mode,
    notes: row.notes || "",
    completedAt:
      row.completed_at instanceof Date
        ? row.completed_at.toISOString()
        : String(row.completed_at),
  };
}

function mapChatMessage(row) {
  return {
    id: row.id,
    role: row.role,
    content: row.content,
    quickReplies: Array.isArray(row.quick_replies) ? row.quick_replies : [],
    action: row.action || null,
    actionDoneLabel: row.action_done_label || null,
    meta: row.meta || null,
    createdAt: row.created_at,
  };
}

function computeStudyMetrics(sessions) {
  const todayStr = new Date().toISOString().split("T")[0];
  let todayStudiedMinutes = 0;
  const daySet = new Set();

  for (const s of sessions) {
    const day = String(s.completedAt || "").slice(0, 10);
    if (day) {
      daySet.add(day);
      if (day === todayStr) {
        todayStudiedMinutes += Number(s.minutes) || 0;
      }
    }
  }

  let streak = 0;
  const cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);
  if (!daySet.has(cursor.toISOString().split("T")[0])) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  while (daySet.has(cursor.toISOString().split("T")[0])) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return { todayStudiedMinutes, studyStreakDays: streak };
}

export async function getUserSettings(userId) {
  await ensureSchema();
  const sql = getSql();
  await sql`
    INSERT INTO user_settings (user_id)
    VALUES (${userId})
    ON CONFLICT (user_id) DO NOTHING
  `;
  const [row] = await sql`
    SELECT * FROM user_settings WHERE user_id = ${userId}
  `;
  return {
    dailyTargetHours: Number(row?.daily_target_hours ?? 4),
    semester: row?.semester || "Current Semester",
    major: row?.major || "Computer Science & Engineering",
    isAutoScheduled: Boolean(row?.is_auto_scheduled),
    lastScheduledTime: row?.last_scheduled_time || null,
    lastAiStrategy: row?.last_ai_strategy || null,
  };
}

export async function updateUserSettings(userId, updates) {
  await ensureSchema();
  const sql = getSql();
  const current = await getUserSettings(userId);
  const nextDaily =
    updates.dailyTargetHours !== undefined
      ? Math.min(16, Math.max(1, Number(updates.dailyTargetHours) || 4))
      : current.dailyTargetHours;
  const nextSemester =
    typeof updates.semester === "string" && updates.semester.trim()
      ? updates.semester.trim().slice(0, 80)
      : current.semester;
  const nextMajor =
    typeof updates.major === "string" && updates.major.trim()
      ? updates.major.trim().slice(0, 100)
      : current.major;

  await sql`
    UPDATE user_settings
    SET daily_target_hours = ${nextDaily},
        semester = ${nextSemester},
        major = ${nextMajor},
        updated_at = NOW()
    WHERE user_id = ${userId}
  `;

  return {
    ...current,
    dailyTargetHours: nextDaily,
    semester: nextSemester,
    major: nextMajor,
  };
}

export async function getSubjects(userId) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM subjects
    WHERE user_id = ${userId}
    ORDER BY created_at ASC
  `;
  return rows.map(mapSubject);
}

export async function createSubject(userId, data) {
  await ensureSchema();
  const sql = getSql();
  const id = makeId("sub");
  const [row] = await sql`
    INSERT INTO subjects (
      id, user_id, name, code, color, bg_light, border_color,
      target_hours, completed_hours, syllabus_progress, instructor
    )
    VALUES (
      ${id}, ${userId}, ${data.name}, ${data.code}, ${data.color},
      ${data.bgLight}, ${data.borderColor}, ${data.targetHours},
      ${data.completedHours}, ${data.syllabusProgress}, ${data.instructor}
    )
    RETURNING *
  `;
  return mapSubject(row);
}

export async function getSubjectById(userId, id) {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql`
    SELECT * FROM subjects WHERE id = ${id} AND user_id = ${userId}
  `;
  return row ? mapSubject(row) : null;
}

export async function updateSubject(userId, id, data) {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql`
    UPDATE subjects
    SET name = ${data.name},
        code = ${data.code},
        instructor = ${data.instructor},
        target_hours = ${data.targetHours},
        completed_hours = ${data.completedHours},
        syllabus_progress = ${data.syllabusProgress}
    WHERE id = ${id} AND user_id = ${userId}
    RETURNING *
  `;
  return row ? mapSubject(row) : null;
}

export async function deleteSubject(userId, id) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM subjects WHERE id = ${id} AND user_id = ${userId} RETURNING id
  `;
  return rows.length > 0;
}

export async function getTasks(userId) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM tasks
    WHERE user_id = ${userId}
    ORDER BY
      CASE WHEN scheduled_slot IS NOT NULL AND status = 'Pending' THEN 0 ELSE 1 END,
      created_at DESC
  `;
  return rows.map(mapTask);
}

export async function getTaskById(userId, id) {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql`
    SELECT * FROM tasks WHERE id = ${id} AND user_id = ${userId}
  `;
  return row ? mapTask(row) : null;
}

export async function createTask(userId, data) {
  await ensureSchema();
  const sql = getSql();
  const id = makeId("task");
  const [row] = await sql`
    INSERT INTO tasks (
      id, user_id, title, subject, due_date, estimated_minutes,
      priority, status, scheduled_slot, notes, ai_reason, subtasks
    )
    VALUES (
      ${id}, ${userId}, ${data.title}, ${data.subject}, ${data.dueDate},
      ${data.estimatedMinutes}, ${data.priority}, ${data.status},
      ${data.scheduledSlot}, ${data.notes}, ${data.aiReason},
      ${JSON.stringify(data.subtasks || [])}::jsonb
    )
    RETURNING *
  `;
  return mapTask(row);
}

export async function updateTask(userId, id, data) {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql`
    UPDATE tasks
    SET title = ${data.title},
        subject = ${data.subject},
        due_date = ${data.dueDate},
        estimated_minutes = ${data.estimatedMinutes},
        priority = ${data.priority},
        status = ${data.status},
        scheduled_slot = ${data.scheduledSlot},
        notes = ${data.notes},
        ai_reason = ${data.aiReason},
        subtasks = ${JSON.stringify(data.subtasks || [])}::jsonb,
        updated_at = NOW()
    WHERE id = ${id} AND user_id = ${userId}
    RETURNING *
  `;
  return row ? mapTask(row) : null;
}

export async function deleteTask(userId, id) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM tasks WHERE id = ${id} AND user_id = ${userId} RETURNING id
  `;
  return rows.length > 0;
}

export async function saveTaskSchedule(userId, scheduledUpdates, meta) {
  await ensureSchema();
  const sql = getSql();
  await getUserSettings(userId);

  for (const item of scheduledUpdates) {
    await sql`
      UPDATE tasks
      SET scheduled_slot = ${item.scheduledSlot},
          ai_reason = ${item.aiReason},
          updated_at = NOW()
      WHERE id = ${item.id} AND user_id = ${userId}
    `;
  }

  await sql`
    UPDATE user_settings
    SET is_auto_scheduled = ${meta.isAutoScheduled},
        last_scheduled_time = ${meta.lastScheduledTime},
        last_ai_strategy = ${meta.lastAiStrategy ? JSON.stringify(meta.lastAiStrategy) : null}::jsonb,
        updated_at = NOW()
    WHERE user_id = ${userId}
  `;

  return getTasks(userId);
}

export async function clearTaskSchedule(userId) {
  await ensureSchema();
  const sql = getSql();
  await getUserSettings(userId);

  await sql`
    UPDATE tasks
    SET scheduled_slot = NULL,
        ai_reason = NULL,
        updated_at = NOW()
    WHERE user_id = ${userId} AND status <> 'Completed'
  `;

  await sql`
    UPDATE user_settings
    SET is_auto_scheduled = FALSE,
        last_ai_strategy = NULL,
        updated_at = NOW()
    WHERE user_id = ${userId}
  `;

  return getTasks(userId);
}

export async function getExams(userId) {
  await ensureSchema();
  const sql = getSql();
  const [examRows, subjects] = await Promise.all([
    sql`
      SELECT * FROM exams
      WHERE user_id = ${userId}
      ORDER BY date ASC
    `,
    getSubjects(userId),
  ]);
  return examRows.map((row) => mapExamRow(row, subjects));
}

export async function getExamById(userId, id) {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql`
    SELECT * FROM exams WHERE id = ${id} AND user_id = ${userId}
  `;
  if (!row) return null;
  const subjects = await getSubjects(userId);
  return mapExamRow(row, subjects);
}

export async function createExam(userId, data) {
  await ensureSchema();
  const sql = getSql();
  const id = makeId("exam");
  const [row] = await sql`
    INSERT INTO exams (
      id, user_id, subject, exam_name, date, readiness, readiness_override
    )
    VALUES (
      ${id}, ${userId}, ${data.subject}, ${data.examName}, ${data.date},
      ${data.readiness}, ${data.readinessOverride}
    )
    RETURNING *
  `;
  const subjects = await getSubjects(userId);
  return mapExamRow(row, subjects);
}

export async function updateExam(userId, id, data) {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql`
    UPDATE exams
    SET subject = ${data.subject},
        exam_name = ${data.examName},
        date = ${data.date},
        readiness = ${data.readiness},
        readiness_override = ${data.readinessOverride}
    WHERE id = ${id} AND user_id = ${userId}
    RETURNING *
  `;
  if (!row) return null;
  const subjects = await getSubjects(userId);
  return mapExamRow(row, subjects);
}

export async function deleteExam(userId, id) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM exams WHERE id = ${id} AND user_id = ${userId} RETURNING id
  `;
  return rows.length > 0;
}

export async function getSessions(userId) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM study_sessions
    WHERE user_id = ${userId}
    ORDER BY completed_at DESC
    LIMIT 100
  `;
  const sessions = rows.map(mapSession);
  const metrics = computeStudyMetrics(sessions);
  return { sessions: sessions.slice(0, 30), ...metrics };
}

export async function createSession(userId, { subject, minutes, mode, notes }) {
  await ensureSchema();
  const sql = getSql();
  const id = makeId("sess");
  const additionalHours = parseFloat((minutes / 60).toFixed(2));

  const [sessionRow] = await sql`
    INSERT INTO study_sessions (id, user_id, subject, minutes, mode, notes)
    VALUES (${id}, ${userId}, ${subject}, ${minutes}, ${mode}, ${notes})
    RETURNING *
  `;

  const [subjRow] = await sql`
    SELECT * FROM subjects
    WHERE user_id = ${userId} AND name = ${subject}
    LIMIT 1
  `;

  let updatedSubject = null;
  if (subjRow) {
    const updatedCompleted = parseFloat(
      (Number(subjRow.completed_hours) + additionalHours).toFixed(2)
    );
    const updatedProgress = Math.min(
      100,
      Math.round((updatedCompleted / Number(subjRow.target_hours)) * 100)
    );
    const [uRow] = await sql`
      UPDATE subjects
      SET completed_hours = ${updatedCompleted},
          syllabus_progress = ${updatedProgress}
      WHERE id = ${subjRow.id} AND user_id = ${userId}
      RETURNING *
    `;
    updatedSubject = mapSubject(uRow);
  }

  const [subjects, exams, sessionData] = await Promise.all([
    getSubjects(userId),
    getExams(userId),
    getSessions(userId),
  ]);

  return {
    session: mapSession(sessionRow),
    subject: updatedSubject,
    subjects,
    exams,
    todayStudiedMinutes: sessionData.todayStudiedMinutes,
    studyStreakDays: sessionData.studyStreakDays,
  };
}

export async function getChatMessages(userId) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM chat_messages
    WHERE user_id = ${userId}
    ORDER BY created_at ASC
    LIMIT 60
  `;
  return rows.map(mapChatMessage);
}

export async function saveChatMessage(userId, msg) {
  await ensureSchema();
  const sql = getSql();
  const id = msg.id || makeId("msg");
  const [row] = await sql`
    INSERT INTO chat_messages (
      id, user_id, role, content, quick_replies, action, action_done_label, meta
    )
    VALUES (
      ${id}, ${userId}, ${msg.role}, ${msg.content},
      ${JSON.stringify(msg.quickReplies || [])}::jsonb,
      ${msg.action ? JSON.stringify(msg.action) : null}::jsonb,
      ${msg.actionDoneLabel || null},
      ${msg.meta ? JSON.stringify(msg.meta) : null}::jsonb
    )
    RETURNING *
  `;
  return mapChatMessage(row);
}

export async function markChatActionDone(userId, msgId, label) {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql`
    UPDATE chat_messages
    SET action_done_label = ${label}
    WHERE id = ${msgId} AND user_id = ${userId}
    RETURNING *
  `;
  return row ? mapChatMessage(row) : null;
}

export async function clearChatMessages(userId) {
  await ensureSchema();
  const sql = getSql();
  await sql`DELETE FROM chat_messages WHERE user_id = ${userId}`;
}

export async function clearUserWorkspace(userId) {
  await ensureSchema();
  const sql = getSql();
  await sql`DELETE FROM tasks WHERE user_id = ${userId}`;
  await sql`DELETE FROM exams WHERE user_id = ${userId}`;
  await sql`DELETE FROM subjects WHERE user_id = ${userId}`;
  await sql`DELETE FROM study_sessions WHERE user_id = ${userId}`;
  await sql`DELETE FROM chat_messages WHERE user_id = ${userId}`;
  await sql`
    INSERT INTO user_settings (user_id, is_auto_scheduled, last_scheduled_time, last_ai_strategy)
    VALUES (${userId}, FALSE, NULL, NULL)
    ON CONFLICT (user_id) DO UPDATE
    SET is_auto_scheduled = FALSE,
        last_scheduled_time = NULL,
        last_ai_strategy = NULL,
        updated_at = NOW()
  `;
}

export async function loadSampleSemester(userId) {
  await clearUserWorkspace(userId);
  const sql = getSql();

  for (const s of mockSubjects) {
    await sql`
      INSERT INTO subjects (
        id, user_id, name, code, color, bg_light, border_color,
        target_hours, completed_hours, syllabus_progress, instructor
      )
      VALUES (
        ${makeId("sub")}, ${userId}, ${s.name}, ${s.code}, ${s.color},
        ${s.bgLight}, ${s.borderColor}, ${s.targetHours},
        ${s.completedHours}, ${s.syllabusProgress}, ${s.instructor}
      )
    `;
  }

  for (const t of mockTasks) {
    await sql`
      INSERT INTO tasks (
        id, user_id, title, subject, due_date, estimated_minutes,
        priority, status, scheduled_slot, notes, ai_reason, subtasks
      )
      VALUES (
        ${makeId("task")}, ${userId}, ${t.title}, ${t.subject}, ${t.dueDate},
        ${t.estimatedMinutes}, ${t.priority}, ${t.status}, ${t.scheduledSlot},
        ${t.notes || ""}, ${t.aiReason || null},
        ${JSON.stringify(t.subtasks || [])}::jsonb
      )
    `;
  }

  for (const e of mockUpcomingExams) {
    await sql`
      INSERT INTO exams (
        id, user_id, subject, exam_name, date, readiness, readiness_override
      )
      VALUES (
        ${makeId("exam")}, ${userId}, ${e.subject}, ${e.examName}, ${e.date},
        ${e.readiness}, NULL
      )
    `;
  }

  for (const sess of mockStudySessions) {
    await sql`
      INSERT INTO study_sessions (id, user_id, subject, minutes, mode, notes, completed_at)
      VALUES (
        ${makeId("sess")}, ${userId}, ${sess.subject}, ${sess.minutes},
        ${sess.mode}, ${sess.notes}, ${sess.completedAt}
      )
    `;
  }

  return getUserWorkspace(userId);
}

export async function getUserWorkspace(userId) {
  const [settings, subjects, tasks, exams, sessionData, chatMessages] =
    await Promise.all([
      getUserSettings(userId),
      getSubjects(userId),
      getTasks(userId),
      getExams(userId),
      getSessions(userId),
      getChatMessages(userId),
    ]);

  return {
    settings,
    subjects,
    tasks,
    exams,
    sessions: sessionData.sessions,
    todayStudiedMinutes: sessionData.todayStudiedMinutes,
    studyStreakDays: sessionData.studyStreakDays,
    isAutoScheduled: settings.isAutoScheduled,
    lastScheduledTime: settings.lastScheduledTime,
    lastAiStrategy: settings.lastAiStrategy,
    chatMessages,
  };
}
