import fs from "fs";
import os from "os";
import path from "path";
import {
  calculateDaysLeft,
  mockStudySessions,
  mockSubjects,
  mockTasks,
  mockUpcomingExams,
} from "../data/dummyData";

const INITIAL_DB = () => ({
  subjects: structuredClone(mockSubjects),
  tasks: structuredClone(mockTasks),
  exams: structuredClone(mockUpcomingExams),
  sessions: structuredClone(mockStudySessions),
  todayStudiedMinutes: 135,
  isAutoScheduled: false,
  lastScheduledTime: null,
  lastAiStrategy: null,
});

function resolveDbPath() {
  if (globalThis.__studyflowDbPath) {
    return globalThis.__studyflowDbPath;
  }

  const localDir = path.join(process.cwd(), ".data");
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    const probe = path.join(localDir, ".write-test");
    fs.writeFileSync(probe, "ok");
    fs.unlinkSync(probe);
    globalThis.__studyflowDbPath = path.join(localDir, "studyflow-db.json");
    return globalThis.__studyflowDbPath;
  } catch {
    const tmpDir = path.join(os.tmpdir(), "studyflow-data");
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }
    globalThis.__studyflowDbPath = path.join(tmpDir, "studyflow-db.json");
    return globalThis.__studyflowDbPath;
  }
}

function syncExamReadinessAndDays(db) {
  db.exams = (db.exams || []).map((exam) => {
    const matchedSubject = (db.subjects || []).find(
      (s) =>
        s.name.toLowerCase() === exam.subject.toLowerCase() ||
        s.name.toLowerCase().includes(exam.subject.toLowerCase()) ||
        exam.subject.toLowerCase().includes(s.name.toLowerCase())
    );
    const coveragePct = matchedSubject
      ? matchedSubject.syllabusProgress
      : parseInt(exam.syllabusStatus, 10) || 50;
    const daysLeft = calculateDaysLeft(exam.date);
    const derivedReadiness =
      exam.readinessOverride ||
      (coveragePct >= 75
        ? "High"
        : coveragePct >= 60
        ? "Moderate"
        : "Needs Focus");

    return {
      ...exam,
      daysLeft,
      syllabusStatus: `${coveragePct}% Covered`,
      readiness: exam.readiness || derivedReadiness,
    };
  });
  return db;
}

export function readDb() {
  if (globalThis.__studyflowDbCache) {
    return syncExamReadinessAndDays(globalThis.__studyflowDbCache);
  }

  const dbPath = resolveDbPath();
  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, "utf-8");
      const parsed = JSON.parse(raw);
      globalThis.__studyflowDbCache = syncExamReadinessAndDays(parsed);
      return globalThis.__studyflowDbCache;
    }
  } catch (err) {
    console.warn("Failed to read StudyFlow JSON store, re-seeding:", err.message);
  }

  const seeded = syncExamReadinessAndDays(INITIAL_DB());
  writeDb(seeded);
  return seeded;
}

export function writeDb(nextDb) {
  const normalized = syncExamReadinessAndDays(nextDb);
  globalThis.__studyflowDbCache = normalized;
  const dbPath = resolveDbPath();
  try {
    fs.writeFileSync(dbPath, JSON.stringify(normalized, null, 2), "utf-8");
  } catch (err) {
    console.warn("Warning: could not write persistent JSON store:", err.message);
  }
  return normalized;
}

export function resetDb() {
  const fresh = INITIAL_DB();
  return writeDb(fresh);
}
