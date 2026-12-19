"use client";

import React, { useEffect, useState } from "react";
import Modal from "./Modal";
import Input from "./Input";
import Button from "./Button";
import { BookOpen, Clock, Hash, Loader2, Plus, Save, User } from "lucide-react";

export default function SubjectModal({
  isOpen,
  onClose,
  subjectToEdit = null,
  onSave,
}) {
  const isEditing = Boolean(subjectToEdit);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [instructor, setInstructor] = useState("");
  const [targetHours, setTargetHours] = useState("30");
  const [completedHours, setCompletedHours] = useState("0");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFormError("");
    if (subjectToEdit) {
      setName(subjectToEdit.name || "");
      setCode(subjectToEdit.code || "");
      setInstructor(subjectToEdit.instructor || "");
      setTargetHours(String(subjectToEdit.targetHours || 30));
      setCompletedHours(String(subjectToEdit.completedHours || 0));
    } else {
      setName("");
      setCode("");
      setInstructor("");
      setTargetHours("30");
      setCompletedHours("0");
    }
  }, [isOpen, subjectToEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const tHours = Number(targetHours);
    const cHours = Number(completedHours);

    if (name.trim().length < 3) {
      setFormError("Subject name must be at least 3 characters.");
      return;
    }
    if (code.trim().length < 2) {
      setFormError("Course code (e.g., CS305) is required.");
      return;
    }
    if (!Number.isFinite(tHours) || tHours < 1 || tHours > 200) {
      setFormError("Target hours must be between 1 and 200.");
      return;
    }
    if (!Number.isFinite(cHours) || cHours < 0) {
      setFormError("Completed hours must be 0 or higher.");
      return;
    }

    setIsSaving(true);
    setFormError("");
    try {
      await onSave({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        instructor: instructor.trim() || "Faculty Instructor",
        targetHours: tHours,
        completedHours: cHours,
      });
      onClose();
    } catch (err) {
      setFormError(err.message || "Failed to save subject.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Academic Subject" : "Add Enrolled Subject"}
      subtitle="Track semester syllabus targets and Pomodoro hours per course."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-error font-medium">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Course Code"
            name="code"
            icon={Hash}
            placeholder="CS305"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <div className="sm:col-span-2">
            <Input
              label="Subject Name"
              name="subjectName"
              icon={BookOpen}
              placeholder="Computer Networks"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        </div>

        <Input
          label="Instructor"
          name="instructor"
          icon={User}
          placeholder="Dr. R. Subramanian"
          value={instructor}
          onChange={(e) => setInstructor(e.target.value)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Target Hours"
            name="targetHours"
            type="number"
            min="1"
            max="200"
            icon={Clock}
            value={targetHours}
            onChange={(e) => setTargetHours(e.target.value)}
            required
          />
          <Input
            label="Completed Hours"
            name="completedHours"
            type="number"
            min="0"
            max="200"
            icon={Clock}
            value={completedHours}
            onChange={(e) => setCompletedHours(e.target.value)}
            required
          />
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
            {isSaving
              ? "Saving..."
              : isEditing
              ? "Save Subject"
              : "Add Subject"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
