"use client";

import { useState } from "react";
import { PRIORITY_CONFIG } from "@/components/ui/PriorityBadge";
import {
  validateDueDate,
  validatePriority,
  validateTitle,
} from "@/lib/validation";
import type { Task } from "@/types";

interface TaskFormProps {
  onSubmit: (data: {
    title: string;
    priority: Task["priority"];
    dueDate: string;
  }) => Promise<void>;
  isSubmitting?: boolean;
}

export default function TaskForm({ onSubmit, isSubmitting }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>(4);
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateTitle(title);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!validatePriority(priority)) {
      setError("Ưu tiên không hợp lệ");
      return;
    }

    const dueDateError = validateDueDate(dueDate);
    if (dueDateError) {
      setError(dueDateError);
      return;
    }

    setError(null);
    await onSubmit({ title: title.trim(), priority, dueDate });
    setTitle("");
    setPriority(4);
    setDueDate("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Thêm công việc mới..."
          className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-stone-800 placeholder:text-stone-400 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-500/20"
          disabled={isSubmitting}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-earth-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-earth-700 disabled:opacity-50"
        >
          Thêm
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <select
          value={priority}
          onChange={(e) =>
            setPriority(Number(e.target.value) as Task["priority"])
          }
          className="min-w-0 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 focus:border-earth-500 focus:outline-none"
          disabled={isSubmitting}
        >
          {([1, 2, 3, 4] as const).map((p) => (
            <option key={p} value={p}>
              Ưu tiên {p} - {PRIORITY_CONFIG[p].label}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => {
            setDueDate(e.target.value);
            if (error) setError(null);
          }}
          className="min-w-0 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 focus:border-earth-500 focus:outline-none"
          disabled={isSubmitting}
        />
      </div>

      {error && <p className="text-sm text-priority-1">{error}</p>}
    </form>
  );
}
