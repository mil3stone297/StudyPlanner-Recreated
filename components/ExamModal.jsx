"use client";

import React, { useEffect, useState } from "react";
import Modal from "./Modal";
import Input from "./Input";
import Button from "./Button";
import { Calendar, Loader2, Plus, Save } from "lucide-react";

export default function ExamModal({
  isOpen,
  onClose,
  subjects = [],
  examToEdit = null,
  onSave,
}) {
  const isEditing = Boolean(examToEdit);
  const [subject, setSubject] = useState("");
  const [examName, setExamName] = useState("");
  const [date, setDate] = useState("");
  const [readiness, setReadiness] = useState("Moderate");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFormError("");
    if (examToEdit) {
      setSubject(examToEdit.subject || subjects[0]?.name || "");
      setExamName(examToEdit.examName || "");
      setDate(examToEdit.date || "");
      setReadiness(examToEdit.readiness || "Moderate");
    } else {
      const nextWeek = new Date(Date.now() + 86400000 * 7)
        .toISOString()
        .split("T")[0];
      setSubject(subjects[0]?.name || "");
      setExamName("");
      setDate(nextWeek);
      setReadiness("Moderate");
    }
    // Intentionally omit `subjects` so background updates never wipe typed fields.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, examToEdit]);

  useEffect(() => {
    if (isOpen && !subject && subjects.length > 0) {
      setSubject(subjects[0].name);
    }
  }, [isOpen, subject, subjects]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject) {
      setFormError("Please select a subject.");
      return;
    }
    if (examName.trim().length < 3) {
      setFormError("Assessment title must be at least 3 characters.");
      return;
    }
    if (!date) {
      setFormError("Please pick an exam date.");
      return;
    }

    setIsSaving(true);
    setFormError("");
    try {
      await onSave({
        subject,
        examName: examName.trim(),
        date,
        readiness,
      });
      onClose();
    } catch (err) {
      setFormError(err.message || "Failed to save exam.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Exam Assessment" : "Schedule New Exam / Test"}
      subtitle="Upcoming exam countdowns directly influence AI scheduling priority."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-error font-medium">
            {formError}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-textPrimary">
            Subject <span className="text-error">*</span>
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

        <Input
          label="Assessment Name"
          name="examName"
          placeholder="e.g. Mid-Term Examination or Lab Practical"
          value={examName}
          onChange={(e) => setExamName(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Exam Date"
            name="examDate"
            type="date"
            icon={Calendar}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-textPrimary">
              Current Readiness
            </label>
            <select
              value={readiness}
              onChange={(e) => setReadiness(e.target.value)}
              className="w-full bg-white text-textPrimary text-sm rounded-lg border border-slate-300 py-2.5 px-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="High">High</option>
              <option value="Moderate">Moderate</option>
              <option value="Needs Focus">Needs Focus</option>
            </select>
          </div>
        </div>

        <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
          <Button variant="outline" size="md" type="button" onClick={onClose}>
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
            {isSaving ? "Saving..." : isEditing ? "Save Exam" : "Add Exam"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
