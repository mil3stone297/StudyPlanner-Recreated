/**
 * @owner Student 2
 * Realistic mock dataset for a Computer Science & Engineering undergraduate student.
 */

function offsetDateISO(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().split("T")[0];
}

export function calculateDaysLeft(dateStr) {
  if (!dateStr) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.max(0, Math.ceil((target.getTime() - today.getTime()) / 86400000));
}

export const mockUser = {
  id: "usr_cs_2026",
  name: "Aarav Sharma",
  email: "aarav.sharma@university.edu",
  semester: "Semester 5 (Fall 2026)",
  major: "Computer Science & Engineering",
  dailyTargetHours: 4,
  studyStreakDays: 5,
  avatarUrl:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
};

export const mockSubjects = [
  {
    id: "sub_dsa",
    name: "Data Structures & Algorithms",
    code: "CS301",
    color: "#2563EB", // Primary Blue
    bgLight: "#EFF6FF",
    borderColor: "#BFDBFE",
    targetHours: 35,
    completedHours: 24,
    syllabusProgress: 68,
    instructor: "Dr. K. Raman",
  },
  {
    id: "sub_os",
    name: "Operating Systems",
    code: "CS302",
    color: "#7C3AED", // Secondary Violet
    bgLight: "#F5F3FF",
    borderColor: "#DDD6FE",
    targetHours: 30,
    completedHours: 21,
    syllabusProgress: 70,
    instructor: "Prof. S. Mukherjee",
  },
  {
    id: "sub_ddco",
    name: "Digital Design & Computer Organization",
    code: "CS303",
    color: "#F59E0B", // Accent Amber
    bgLight: "#FFFBEB",
    borderColor: "#FDE68A",
    targetHours: 25,
    completedHours: 13,
    syllabusProgress: 52,
    instructor: "Dr. A. Verma",
  },
  {
    id: "sub_oop",
    name: "Object-Oriented Programming (Java/C++)",
    code: "CS304",
    color: "#10B981", // Success Emerald
    bgLight: "#ECFDF5",
    borderColor: "#A7F3D0",
    targetHours: 28,
    completedHours: 22,
    syllabusProgress: 78,
    instructor: "Prof. N. Deshmukh",
  },
  {
    id: "sub_math",
    name: "Computational Mathematics & Probability",
    code: "MA301",
    color: "#EC4899", // Pink
    bgLight: "#FDF2F8",
    borderColor: "#FBCFE8",
    targetHours: 30,
    completedHours: 15,
    syllabusProgress: 50,
    instructor: "Dr. P. Sen",
  },
];

export const mockTasks = [
  {
    id: "task_1",
    title: "Implement Linked List Reversal & Cycle Detection",
    subject: "Data Structures & Algorithms",
    dueDate: offsetDateISO(2),
    estimatedMinutes: 60,
    priority: "High",
    status: "Pending",
    scheduledSlot: null,
    notes: "Focus on Floyd's tortoise-and-hare pointer invariant and edge cases.",
    aiReason: null,
    subtasks: [
      { id: "st_1_1", text: "Write iterative & recursive list reversal", done: true },
      { id: "st_1_2", text: "Implement Floyd's cycle detection + entry point", done: false },
      { id: "st_1_3", text: "Test empty, single-node, and cyclic lists", done: false },
    ],
  },
  {
    id: "task_2",
    title: "Revise OS Process Scheduling (SJF, Round Robin) Notes",
    subject: "Operating Systems",
    dueDate: offsetDateISO(1),
    estimatedMinutes: 60,
    priority: "High",
    status: "Pending",
    scheduledSlot: null,
    notes: "Solve Gantt chart problems for preemptive SJF and varying time quantum.",
    aiReason: null,
    subtasks: [
      { id: "st_2_1", text: "Compare turnaround & waiting time formulas", done: false },
      { id: "st_2_2", text: "Practice 3 Round Robin Gantt chart questions", done: false },
    ],
  },
  {
    id: "task_3",
    title: "Solve K-Map Minimization Problems (Chapter 3)",
    subject: "Digital Design & Computer Organization",
    dueDate: offsetDateISO(3),
    estimatedMinutes: 45,
    priority: "Medium",
    status: "Pending",
    scheduledSlot: null,
    notes: "Include 4-variable SOP and don't-care conditions.",
    aiReason: null,
    subtasks: [],
  },
  {
    id: "task_4",
    title: "Design Polymorphism & Abstract Factory Pattern Demo",
    subject: "Object-Oriented Programming (Java/C++)",
    dueDate: offsetDateISO(4),
    estimatedMinutes: 60,
    priority: "Medium",
    status: "Pending",
    scheduledSlot: null,
    notes: "Prepare UML diagram alongside clean Java interfaces.",
    aiReason: null,
    subtasks: [],
  },
  {
    id: "task_5",
    title: "Solve Eigenvalues & Gaussian Elimination Problem Set",
    subject: "Computational Mathematics & Probability",
    dueDate: offsetDateISO(5),
    estimatedMinutes: 75,
    priority: "High",
    status: "Pending",
    scheduledSlot: null,
    notes: "Review characteristic polynomial shortcuts and rank-nullity theorem.",
    aiReason: null,
    subtasks: [],
  },
  {
    id: "task_6",
    title: "Review Binary Search Trees & AVL Rotations",
    subject: "Data Structures & Algorithms",
    dueDate: offsetDateISO(6),
    estimatedMinutes: 50,
    priority: "Low",
    status: "Pending",
    scheduledSlot: null,
    notes: "Trace LL, RR, LR, RL double rotations carefully.",
    aiReason: null,
    subtasks: [],
  },
  {
    id: "task_7",
    title: "Simulate Semaphore & Producer-Consumer Deadlock in C",
    subject: "Operating Systems",
    dueDate: offsetDateISO(7),
    estimatedMinutes: 90,
    priority: "Medium",
    status: "Pending",
    scheduledSlot: null,
    notes: "Use POSIX pthread_mutex and sem_wait/sem_post.",
    aiReason: null,
    subtasks: [],
  },
  {
    id: "task_8",
    title: "Read Cache Memory Mapping (Direct, Set-Associative)",
    subject: "Digital Design & Computer Organization",
    dueDate: offsetDateISO(0),
    estimatedMinutes: 30,
    priority: "Low",
    status: "Completed",
    scheduledSlot: "3:00 PM - 3:30 PM",
    notes: "Completed tag/index/offset bit split derivations.",
    aiReason: null,
    subtasks: [],
  },
  {
    id: "task_9",
    title: "Construct Conditional Probability & Bayes Theorem Proofs",
    subject: "Computational Mathematics & Probability",
    dueDate: offsetDateISO(-1),
    estimatedMinutes: 45,
    priority: "Low",
    status: "Completed",
    scheduledSlot: "11:00 AM - 11:45 AM",
    notes: "Finished worksheet exercises 1-8.",
    aiReason: null,
    subtasks: [],
  },
  {
    id: "task_10",
    title: "Practice Java Stream API & Lambda Expressions",
    subject: "Object-Oriented Programming (Java/C++)",
    dueDate: offsetDateISO(8),
    estimatedMinutes: 45,
    priority: "Medium",
    status: "Pending",
    scheduledSlot: null,
    notes: "Focus on map, filter, reduce, and Collectors.groupingBy.",
    aiReason: null,
    subtasks: [],
  },
];

export const mockUpcomingExams = [
  {
    id: "exam_1",
    subject: "Operating Systems",
    examName: "Mid-Term Examination",
    date: offsetDateISO(5),
    daysLeft: 5,
    syllabusStatus: "70% Covered",
    readiness: "High",
  },
  {
    id: "exam_2",
    subject: "Data Structures & Algorithms",
    examName: "Lab Practical & Theory Exam",
    date: offsetDateISO(9),
    daysLeft: 9,
    syllabusStatus: "68% Covered",
    readiness: "Moderate",
  },
  {
    id: "exam_3",
    subject: "Computational Mathematics & Probability",
    examName: "Internal Assessment 2",
    date: offsetDateISO(13),
    daysLeft: 13,
    syllabusStatus: "50% Covered",
    readiness: "Needs Focus",
  },
  {
    id: "exam_4",
    subject: "Digital Design & Computer Organization",
    examName: "Unit Test & Circuit Simulation",
    date: offsetDateISO(18),
    daysLeft: 18,
    syllabusStatus: "52% Covered",
    readiness: "Needs Focus",
  },
];

export const mockStudySessions = [
  {
    id: "sess_1",
    subject: "Operating Systems",
    minutes: 50,
    mode: "POMODORO",
    notes: "CPU Scheduling & Context Switch overhead",
    completedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: "sess_2",
    subject: "Data Structures & Algorithms",
    minutes: 50,
    mode: "POMODORO",
    notes: "Recursion trees & Master Theorem practice",
    completedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "sess_3",
    subject: "Computational Mathematics & Probability",
    minutes: 35,
    mode: "POMODORO",
    notes: "Matrix rank and row-echelon examples",
    completedAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export const mockTimelineSlots = [
  { time: "04:00 PM", label: "Evening Block 1" },
  { time: "05:00 PM", label: "Evening Block 2" },
  { time: "06:15 PM", label: "Evening Block 3" },
  { time: "07:30 PM", label: "Dinner / Break" },
  { time: "08:30 PM", label: "Night Deep Work 1" },
  { time: "09:45 PM", label: "Night Deep Work 2" },
];
