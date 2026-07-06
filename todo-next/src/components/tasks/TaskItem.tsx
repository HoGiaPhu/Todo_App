"use client";

import { useState } from "react";
import PriorityBadge from "@/components/ui/PriorityBadge";
import { validateTitle } from "@/lib/validation";
import type { Task } from "@/types";

interface TaskItemProps {
  task: Task;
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

  const handleSave = async () => {
    const validationError = validateTitle(title);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    try {
      await onUpdate(task.id, {
        title,
        description,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
      });
      setIsEditing(false);
      setError(null);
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

  return (
    <li
      className={`group rounded-xl border border-stone-200 bg-white p-4 transition hover:border-stone-300 hover:shadow-sm ${
        task.completed ? "opacity-60" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggle(task.id, !task.completed)}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
            task.completed
              ? "border-moss-500 bg-moss-500 text-white"
              : "border-stone-300 hover:border-moss-500"
          }`}
          aria-label={task.completed ? "Đánh dấu chưa xong" : "Hoàn thành"}
        >
          {task.completed && (
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        <div className="min-w-0 flex-1">
          {isEditing ? (
            <div className="space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-800 focus:border-earth-500 focus:outline-none"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả (tuỳ chọn)"
                rows={2}
                className="w-full resize-none rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-700 focus:border-earth-500 focus:outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(Number(e.target.value) as Task["priority"])
                  }
                  className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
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
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100"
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
          <div className="flex shrink-0 gap-1 opacity-0 transition group-hover:opacity-100">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-lg px-2 py-1 text-xs text-stone-500 hover:bg-stone-100 hover:text-stone-700"
            >
              Sửa
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Xoá công việc này?")) onDelete(task.id);
              }}
              className="rounded-lg px-2 py-1 text-xs text-priority-1 hover:bg-red-50"
            >
              Xoá
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
