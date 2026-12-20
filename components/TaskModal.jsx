"use client";

import React, { useEffect, useState } from "react";
import Modal from "./Modal";
import Input from "./Input";
import Button from "./Button";
import Badge from "./Badge";
import {
  Calendar,
  Clock,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";

export default function TaskModal({
  isOpen,
  onClose,
  subjects = [],
  taskToEdit = null,
  onSave,
  onAiAssist,
}) {
  const isEditing = Boolean(taskToEdit);

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [estimatedMinutes, setEstimatedMinutes] = useState("45");
  const [priority, setPriority] = useState("High");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtaskText, setNewSubtaskText] = useState("");
  const [aiMetaNotice, setAiMetaNotice] = useState(null);

  const [formError, setFormError] = useState("");
  const [aiError, setAiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isAssisting, setIsAssisting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFormError("");
    setAiError("");
    setAiMetaNotice(null);
    setNewSubtaskText("");

    if (taskToEdit) {
      setTitle(taskToEdit.title || "");
      setSubject(taskToEdit.subject || subjects[0]?.name || "");
      setEstimatedMinutes(String(taskToEdit.estimatedMinutes || 45));
      setPriority(taskToEdit.priority || "Medium");
      setDueDate(
        taskToEdit.dueDate || new Date().toISOString().split("T")[0]
      );
      setNotes(taskToEdit.notes || "");
      setSubtasks(Array.isArray(taskToEdit.subtasks) ? taskToEdit.subtasks : []);
    } else {
      const defaultDue = new Date(Date.now() + 86400000 * 2)
        .toISOString()
        .split("T")[0];
      setTitle("");
      setSubject(subjects[0]?.name || "");
      setEstimatedMinutes("45");
      setPriority("High");
      setDueDate(defaultDue);
      setNotes("");
      setSubtasks([]);
    }
    // Intentionally omit `subjects` so background updates never wipe typed fields.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, taskToEdit]);

  useEffect(() => {
    if (isOpen && !subject && subjects.length > 0) {
      setSubject(subjects[0].name);
    }
  }, [isOpen, subject, subjects]);

  const handleAiAssist = async (forceHeuristic = false) => {
    if (title.trim().length < 3) {
      setAiError(
        "Type a brief topic or assignment (at least 3 characters) first, then click AI Auto-Fill."
      );
      return;
    }

    setAiError("");
    setIsAssisting(true);
    try {
      const res = await onAiAssist({
        title: title.trim(),
        notes: notes.trim(),
        forceHeuristic,
      });
      const s = res?.suggestion;
      if (s) {
        if (s.refinedTitle) setTitle(s.refinedTitle);
        if (s.recommendedSubject) setSubject(s.recommendedSubject);
        if (s.estimatedMinutes) setEstimatedMinutes(String(s.estimatedMinutes));
        if (s.priority) setPriority(s.priority);
        if (Array.isArray(s.subtasks)) setSubtasks(s.subtasks);
        setAiMetaNotice({
          rationale: s.rationale,
          mode: res.meta?.mode,
          provider: res.meta?.provider,
          model: res.meta?.model,
        });
      }
    } catch (err) {
      setAiError(err.message || "AI Auto-Fill failed.");
    } finally {
      setIsAssisting(false);
    }
  };

  const handleAddSubtask = () => {
    if (!newSubtaskText.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      {
        id: `st_${Date.now()}_${prev.length}`,
        text: newSubtaskText.trim(),
        done: false,
      },
    ]);
    setNewSubtaskText("");
  };

  const handleRemoveSubtask = (id) => {
    setSubtasks((prev) => prev.filter((st) => st.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    const mins = Number(estimatedMinutes);

    if (trimmed.length < 3) {
      setFormError("Task title must be at least 3 characters long.");
      return;
    }
    if (!subject) {
      setFormError("Please select an academic subject.");
      return;
    }
    if (!Number.isFinite(mins) || mins < 10 || mins > 360) {
      setFormError("Duration must be between 10 and 360 minutes.");
      return;
    }
    if (!dueDate) {
      setFormError("Please choose a due date.");
      return;
    }

    setFormError("");
    setIsSaving(true);
    try {
      await onSave({
        title: trimmed,
        subject,
        estimatedMinutes: Math.round(mins),
        priority,
        dueDate,
        notes: notes.trim(),
        subtasks,
      });
      onClose();
    } catch (err) {
      setFormError(err.message || "Could not save task.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Study Task" : "Create New Study Task"}
      subtitle={
        isEditing
          ? "Update schedule parameters, notes, or checklist steps."
          : "Enter a topic and let AI estimate effort, priority, and study steps."
      }
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-error font-medium">
            {formError}
          </div>
        )}

        <div className="space-y-2">
          <Input
            label="Task Title / Assignment Topic"
            name="taskTitle"
            placeholder="e.g. Implement AVL tree rotations and test edge cases"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="flex flex-wrap items-center justify-between gap-2 bg-purple-50/70 border border-purple-200/80 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-700 leading-snug">
              <strong className="text-secondary">AI Form Assistant:</strong>{" "}
              Auto-detect subject, estimate minutes & generate study steps.
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isAssisting}
              onClick={() => handleAiAssist(false)}
              icon={isAssisting ? Loader2 : Sparkles}
              className={isAssisting ? "[&>svg]:animate-spin" : ""}
            >
              {isAssisting ? "Analyzing..." : "AI Auto-Fill"}
            </Button>
          </div>

          {aiError && (
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
              <span>{aiError}</span>
              <button
                type="button"
                onClick={() => handleAiAssist(true)}
                className="font-semibold text-primary hover:underline cursor-pointer"
              >
                Use Local Smart Assist
              </button>
            </div>
          )}

          {aiMetaNotice && (
            <div className="p-2.5 rounded-lg bg-blue-50/80 border border-blue-200 text-xs text-slate-700 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-primary">AI Rationale</span>
                <Badge
                  variant={
                    aiMetaNotice.mode === "live-ai" ? "secondary" : "neutral"
                  }
                  size="sm"
                >
                  {aiMetaNotice.mode === "live-ai"
                    ? `${aiMetaNotice.provider} AI`
                    : "Heuristic AI"}
                </Badge>
              </div>
              <p className="text-[11px] text-slate-600">
                {aiMetaNotice.rationale}
              </p>
            </div>
          )}
        </div>

        {/* Subject Selection */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-textPrimary">
            Academic Subject <span className="text-error">*</span>
          </label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full bg-white text-textPrimary text-sm rounded-lg border border-slate-300 py-2.5 px-3.5 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.name}>
                {s.code} – {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Duration, Priority, Due Date */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Minutes"
            name="duration"
            type="number"
            min="10"
            max="360"
            icon={Clock}
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-textPrimary">
              Priority <span className="text-error">*</span>
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full bg-white text-textPrimary text-sm rounded-lg border border-slate-300 py-2.5 px-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <Input
            label="Due Date"
            name="dueDate"
            type="date"
            icon={Calendar}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>

        {/* Study Notes */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-textPrimary">
            Study Notes / Scope (Optional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Key chapters, textbook sections, or lab requirements..."
            className="w-full bg-white text-textPrimary text-sm rounded-lg border border-slate-300 p-2.5 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
          />
        </div>

        {/* Subtasks Checklist */}
        <div className="space-y-2 pt-1">
          <label className="text-xs font-semibold text-textPrimary block">
            Actionable Study Checklist ({subtasks.length})
          </label>

          {subtasks.length > 0 && (
            <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {subtasks.map((st, idx) => (
                <li
                  key={st.id || idx}
                  className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                >
                  <span className="text-textPrimary truncate">
                    {idx + 1}. {st.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(st.id)}
                    className="text-slate-400 hover:text-error cursor-pointer shrink-0"
                    title="Remove step"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newSubtaskText}
              onChange={(e) => setNewSubtaskText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
              placeholder="Add a micro-step (or click AI Auto-Fill above)..."
              className="flex-1 bg-white text-textPrimary text-xs rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddSubtask}
              icon={Plus}
            >
              Step
            </Button>
          </div>
        </div>

        <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
          <Button
            variant="outline"
            size="md"
            type="button"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            type="submit"
            disabled={isSaving}
            icon={isSaving ? Loader2 : isEditing ? Save : Plus}
            className={isSaving ? "[&>svg]:animate-spin" : ""}
          >
            {isSaving
              ? "Saving..."
              : isEditing
              ? "Save Changes"
              : "Create Task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
