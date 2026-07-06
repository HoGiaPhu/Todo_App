"use client";

import { useState } from "react";
import PriorityBadge from "@/components/ui/PriorityBadge";
import { validateTitle } from "@/lib/validation";
import type { Task } from "@/types";

interface TaskItemProps {
  task: Task;
  pendingAction?: "toggle" | "delete";
  onToggle: (id: string, completed: boolean) => void;
  onUpdate: (id: string, data: Partial<Task>) => Promise<void>;
  onDelete: (id: string) => void;
}

function formatDueDate(date: Date | null | undefined): string {
  if (!date) return "";
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function TaskItem({
  task,
  pendingAction,
  onToggle,
  onUpdate,
  onDelete,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(
    task.dueDate ? task.dueDate.toISOString().split("T")[0] : ""
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isBusy = !!pendingAction || isSaving;

  const handleSave = async () => {
    const validationError = validateTitle(title);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (!dueDate) {
      setError("Vui lòng chọn ngày hết hạn");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      await onUpdate(task.id, {
        title,
        description,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
      });
      setIsEditing(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể lưu thay đổi"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setTitle(task.title);
    setDescription(task.description ?? "");
    setPriority(task.priority);
    setDueDate(task.dueDate ? task.dueDate.toISOString().split("T")[0] : "");
    setIsEditing(false);
    setError(null);
  };

  const handleDelete = () => {
    if (isBusy) return;
    if (window.confirm("Xoá công việc này?")) onDelete(task.id);
  };

  return (
    <li
      className={`group rounded-xl border border-stone-200 bg-white p-4 transition hover:border-stone-300 hover:shadow-sm ${
        task.completed ? "opacity-60" : ""
      } ${pendingAction === "delete" ? "pointer-events-none opacity-40" : ""}`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggle(task.id, !task.completed)}
          disabled={isBusy}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition disabled:cursor-not-allowed disabled:opacity-50 ${
            task.completed
              ? "border-moss-500 bg-moss-500 text-white"
              : "border-stone-300 hover:border-moss-500"
          }`}
          aria-label={task.completed ? "Đánh dấu chưa xong" : "Hoàn thành"}
        >
          {pendingAction === "toggle" ? (
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-stone-300" />
          ) : (
            task.completed && (
              <svg
                className="h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )
          )}
        </button>

        <div className="min-w-0 flex-1">
          {isEditing ? (
            <div className="space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-earth-500 focus:outline-none"
                disabled={isSaving}
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả (tuỳ chọn)"
                rows={2}
                className="w-full resize-none rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-700 focus:border-earth-500 focus:outline-none"
                disabled={isSaving}
              />
              <div className="flex flex-wrap gap-2">
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(Number(e.target.value) as Task["priority"])
                  }
                  className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  disabled={isSaving}
                >
                  <option value={1}>Ưu tiên 1</option>
                  <option value={2}>Ưu tiên 2</option>
                  <option value={3}>Ưu tiên 3</option>
                  <option value={4}>Ưu tiên 4</option>
                </select>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  disabled={isSaving}
                />
              </div>
              {error && <p className="text-sm text-priority-1">{error}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="rounded-lg bg-earth-600 px-3 py-1.5 text-sm text-white hover:bg-earth-700 disabled:opacity-50"
                >
                  {isSaving ? "Đang lưu..." : "Lưu"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="rounded-lg px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100 disabled:opacity-50"
                >
                  Huỷ
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span
                  className={`text-stone-800 ${
                    task.completed ? "line-through text-stone-500" : ""
                  }`}
                >
                  {task.title}
                </span>
                <PriorityBadge priority={task.priority} />
              </div>
              {task.description && (
                <p className="mt-1 text-sm text-stone-500">{task.description}</p>
              )}
              {task.dueDate && (
                <p className="mt-1 text-xs text-stone-400">
                  Hạn: {formatDueDate(task.dueDate)}
                </p>
              )}
            </>
          )}
        </div>

        {!isEditing && (
          <div className="flex shrink-0 gap-1 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              disabled={isBusy}
              className="rounded-lg px-2 py-1 text-xs text-stone-500 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-50"
            >
              Sửa
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isBusy}
              className="rounded-lg px-2 py-1 text-xs text-priority-1 hover:bg-red-50 disabled:opacity-50"
            >
              {pendingAction === "delete" ? "..." : "Xoá"}
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
