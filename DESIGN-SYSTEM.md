# StudyFlow UI Design System

A unified design system crafted for **StudyFlow – Smart Study Planner**, inspired by modern productivity powerhouses like Motion and Sunsama. Built with clean aesthetics, high contrast, focus-inducing hierarchy, and accessible student-centric workflows.

---

## 1. Color Palette

| Token Name | Hex Code | Tailwind Equivalent | Role & Application |
|---|---|---|---|
| **Primary** | `#2563EB` | `blue-600` | Main actions, primary buttons, active links, branding accents |
| **Secondary** | `#7C3AED` | `violet-600` | Auto-schedule badges, secondary highlights, AI focus features |
| **Background** | `#F8FAFC` | `slate-50` | Full page app canvas, low-strain clean contrast |
| **Surface** | `#FFFFFF` | `white` | Cards, modals, sidebars, tables, elevated interactive containers |
| **Text Primary** | `#111827` | `gray-900` | Primary headings, prominent labels, modal titles |
| **Text Secondary** | `#4B5563` | `gray-600` | Descriptions, timestamps, slot intervals, table subtitles |
| **Accent** | `#F59E0B` | `amber-500` | Medium priority tags, streak flame icons, upcoming deadlines |
| **Success** | `#10B981` | `emerald-500` | Completed study sessions, high syllabus readiness, checkmarks |
| **Error / Urgent** | `#EF4444` | `red-500` | High-priority exam alerts, delete action, destructive triggers |

### Extended Neutral Tokens
- **Border Default:** `#E2E8F0` (`slate-200`)
- **Border Subdued:** `#F1F5F9` (`slate-100`)
- **Card Hover Glow:** `rgba(37, 99, 235, 0.08)`

---

## 2. Typography

Primary Font Family: **Inter** (sans-serif fallback: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto)

| Hierarchy Style | Size | Weight | Line Height | Usage Example |
|---|---|---|---|---|
| **H1 (Hero / Page Title)** | `32px` (`2rem`) | `700` (Bold) | `1.25` | "Study Smarter, Not Longer", "Dashboard" |
| **H2 (Section Header)** | `24px` (`1.5rem`) | `600` (Semi Bold) | `1.3` | "Today's Auto-Timeblocked Schedule" |
| **H3 (Card / Modal Title)**| `20px` (`1.25rem`)| `500` (Medium) | `1.4` | "Upcoming Exams & Midterms", "Add New Task" |
| **Body (Main Text)** | `16px` (`1rem`) | `400` (Regular) | `1.5` | Task descriptions, explanatory copy |
| **Small (Secondary / Meta)**| `14px` (`0.875rem`)| `400` (Regular) | `1.4` | Badges, timestamps, duration hints, table headers |

---

## 3. Reusable UI Components Specification

The application implements decoupled, reusable UI components located in `/components` (expanded for Milestone-2):

### Core Primitives & Modals
- **`Button` (`components/Button.jsx`)**: Variants (`primary`, `secondary`, `outline`, `danger`, `ghost`, `success`), sizes (`sm`, `md`, `lg`), leading/trailing icons.
- **`Card` (`components/Card.jsx`)**: Elevated surface container with optional hover transitions.
- **`Input` (`components/Input.jsx`)**: Controlled input with label, validation error display, leading icon, and hydration-safe `useId()`.
- **`Badge` (`components/Badge.jsx`)**: Priority, AI mode, and readiness pills with optional status dots.
- **`EmptyState` (`components/EmptyState.jsx`)**: Actionable placeholder when filtered views have zero results.
- **`Navbar` (`components/Navbar.jsx`)**: Responsive top header with desktop routes, mobile slide-down navigation drawer, AI status indicator, daily progress pill, and streak counter.
- **`Sidebar` (`components/Sidebar.jsx`)**: Persistent desktop workspace navigation, live subject progress bars, and AI Auto-Scheduler quick trigger.
- **`Modal` (`components/Modal.jsx`)**: Accessible backdrop-blurred dialog overlay with Escape-key dismissal.
- **`Table` (`components/Table.jsx`)**: Responsive tabular display for upcoming exams and assessments.
- **`TaskModal` (`components/TaskModal.jsx`)**: Create/Edit task dialog with controlled validation, subtask checklist editor, and **AI Auto-Fill** integration.
- **`ExamModal` (`components/ExamModal.jsx`)**: Create/Edit exam assessment dialog.
- **`SubjectModal` (`components/SubjectModal.jsx`)**: Create/Edit academic course dialog.
- **`ApiStatusBanner` (`components/ApiStatusBanner.jsx`)**: Error banner with Retry and Dismiss actions.
- **`Toast` (`components/Toast.jsx`)**: Floating feedback toast synced to `StudyContext`.

---

## 4. Layout & Spacing Rules

- **Base Spacing Unit:** 4px grid (`p-1` = 4px, `p-4` = 16px, `p-6` = 24px, `p-8` = 32px)
- **Container Max-Width:** `max-w-7xl` (`1280px`) with dynamic horizontal padding `px-4 sm:px-6 lg:px-8`
- **Border Radius:** `rounded-lg` (8px) for buttons/inputs, `rounded-xl` (12px) for cards, `rounded-2xl` (16px) for modals
- **Transitions:** Standard `transition-all duration-200 ease-in-out` for snappy, high-performance interactions.
