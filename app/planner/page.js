"use client";

/**
 * @owner Student 2
 * Task & Subject Planner page with full REST API CRUD (Create, Read, Edit/Update, Delete),
 * subtask checklist tracking, filtering, and AI Task Auto-Fill modal.
 */

import React, { useState } from "react";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Badge from "../../components/Badge";
import Input from "../../components/Input";
import EmptyState from "../../components/EmptyState";
import TaskModal from "../../components/TaskModal";
import ApiStatusBanner from "../../components/ApiStatusBanner";
import { useStudy } from "../../context/StudyContext";
import {
  Plus,
  Filter,
  Check,
  Trash2,
  Clock,
  Calendar,
  BookOpen,
  Search,
  Sparkles,
  Pencil,
  Loader2,
  CheckSquare,
  Square,
} from "lucide-react";

export default function PlannerPage() {
  const {
    tasks,
    subjects,
    isLoadingData,
    isAiScheduling,
    apiError,
    clearApiError,
    refreshAll,
    addTask,
    updateTask,
    toggleTaskStatus,
    toggleSubtask,
    deleteTask,
    aiScheduleTasks,
    requestAiTaskAssist,
  } = useStudy();

  // Filters
  const [selectedSubject, setSelectedSubject] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Create / Edit Task Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  const handleOpenCreateModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    if (taskToEdit) {
      await updateTask(taskToEdit.id, payload);
    } else {
      await addTask(payload);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSubject =
      selectedSubject === "ALL" || task.subject === selectedSubject;
    const matchesPriority =
      selectedPriority === "ALL" || task.priority === selectedPriority;
    const matchesStatus =
      selectedStatus === "ALL" || task.status === selectedStatus;
    const matchesQuery =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.notes || "").toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSubject && matchesPriority && matchesStatus && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar className="hidden md:flex" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto min-w-0">
          <ApiStatusBanner
            error={apiError}
            onRetry={refreshAll}
            onDismiss={clearApiError}
          />

          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="secondary" size="sm">
                  Full CRUD + AI Assist
                </Badge>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-textSecondary font-medium">
                  {tasks.length} total tasks synced
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-textPrimary tracking-tight">
                Task & Subject Planner
              </h1>
              <p className="text-sm text-textSecondary mt-0.5">
                Create, edit, filter, and break down coursework with AI effort estimation.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="outline"
                size="md"
                disabled={isAiScheduling}
                onClick={() => aiScheduleTasks().catch(() => {})}
                icon={isAiScheduling ? Loader2 : Sparkles}
                className={`text-secondary border-purple-200 hover:bg-purple-50 ${
                  isAiScheduling ? "[&>svg]:animate-spin" : ""
                }`}
              >
                {isAiScheduling ? "Scheduling..." : "AI Optimize Day"}
              </Button>
              <Button
                id="add-task-btn"
                variant="primary"
                size="md"
                icon={Plus}
                onClick={handleOpenCreateModal}
                className="shadow-sm"
              >
                Add New Task
              </Button>
            </div>
          </div>

          {/* Filter Bar Controls */}
          <Card className="p-4 sm:p-5 bg-white border-slate-200 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 max-w-md">
                <Input
                  icon={Search}
                  placeholder="Filter tasks by keyword, note, or subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold shrink-0 self-start md:self-auto">
                {["ALL", "Pending", "Completed"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setSelectedStatus(status)}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      selectedStatus === status
                        ? "bg-white text-textPrimary shadow-sm font-bold"
                        : "text-textSecondary hover:text-textPrimary"
                    }`}
                  >
                    {status === "ALL" ? "All Tasks" : status}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[11px] flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Subject:
                </span>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-textPrimary text-xs rounded-lg px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-primary cursor-pointer font-medium max-w-full"
                >
                  <option value="ALL">All Subjects ({subjects.length})</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.code} – {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[11px]">
                  Priority:
                </span>
                <div className="flex items-center gap-1">
                  {["ALL", "High", "Medium", "Low"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSelectedPriority(p)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        selectedPriority === p
                          ? "bg-blue-50 text-primary font-bold border border-blue-200"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Tasks Grid / Loading / Empty State */}
          {isLoadingData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((idx) => (
                <Card key={idx} className="h-44 animate-pulse bg-slate-100/70">
                  <div className="h-4 w-28 bg-slate-200 rounded mb-3" />
                  <div className="h-5 w-3/4 bg-slate-200 rounded mb-2" />
                  <div className="h-3 w-1/2 bg-slate-200 rounded" />
                </Card>
              ))}
            </div>
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              title="No study tasks found"
              description="No tasks match your selected subject, priority, or search criteria. Reset filters or create a new AI-assisted task."
              actionLabel="Add New Task"
              onAction={handleOpenCreateModal}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTasks.map((task) => {
                const isCompleted = task.status === "Completed";
                const priorityVariant =
                  task.priority === "High"
                    ? "danger"
                    : task.priority === "Medium"
                    ? "warning"
                    : "neutral";
                const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
                const doneSubtasks = subtasks.filter((st) => st.done).length;

                return (
                  <Card
                    key={task.id}
                    hoverable
                    className={`flex flex-col justify-between p-5 border transition-all ${
                      isCompleted
                        ? "bg-slate-50/60 border-slate-200 opacity-70"
                        : "bg-white border-slate-200/90 hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <Badge variant={priorityVariant} size="sm" dot>
                          {task.priority} Priority
                        </Badge>

                        <div className="flex items-center gap-1.5 text-xs text-textSecondary font-mono">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{task.estimatedMinutes}m</span>
                        </div>
                      </div>

                      <h3
                        className={`text-base font-semibold text-textPrimary leading-snug mb-1.5 ${
                          isCompleted ? "line-through text-slate-400" : ""
                        }`}
                      >
                        {task.title}
                      </h3>

                      <div className="flex items-center gap-1.5 text-xs text-textSecondary mb-2">
                        <BookOpen className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate">{task.subject}</span>
                      </div>

                      {task.notes && (
                        <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100 mb-3 line-clamp-2">
                          {task.notes}
                        </p>
                      )}

                      {subtasks.length > 0 && (
                        <div className="mb-3 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                            <span>Study Steps</span>
                            <span>
                              {doneSubtasks}/{subtasks.length} done
                            </span>
                          </div>
                          <ul className="space-y-1">
                            {subtasks.map((st) => (
                              <li key={st.id}>
                                <button
                                  type="button"
                                  onClick={() => toggleSubtask(task.id, st.id)}
                                  className="w-full text-left flex items-start gap-2 text-xs text-slate-700 hover:text-primary transition-colors cursor-pointer"
                                >
                                  {st.done ? (
                                    <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                  ) : (
                                    <Square className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                  )}
                                  <span
                                    className={
                                      st.done
                                        ? "line-through text-slate-400"
                                        : ""
                                    }
                                  >
                                    {st.text}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Due {task.dueDate}</span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {task.scheduledSlot && (
                          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-purple-50 text-secondary border border-purple-200">
                            {task.scheduledSlot}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleTaskStatus(task.id)}
                          className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-slate-100 text-slate-700 hover:bg-primary hover:text-white"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isCompleted ? "Done" : "Mark Done"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(task)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Edit task"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-error hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          <TaskModal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setTaskToEdit(null);
            }}
            subjects={subjects}
            taskToEdit={taskToEdit}
            onSave={handleSaveTask}
            onAiAssist={requestAiTaskAssist}
          />
        </main>
      </div>
    </div>
  );
}
