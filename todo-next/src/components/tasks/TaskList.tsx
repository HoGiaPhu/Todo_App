"use client";

import TaskItem from "@/components/tasks/TaskItem";
import type { Task } from "@/types";

export type TaskListState = "loading" | "empty" | "no-results" | "list";

interface TaskListProps {
  tasks: Task[];
  listState: TaskListState;
  pendingActions: Record<string, "toggle" | "delete">;
  onToggle: (id: string, completed: boolean) => void;
  onUpdate: (id: string, data: Partial<Task>) => Promise<void>;
  onDelete: (id: string) => void;
}

export default function TaskList({
  tasks,
  listState,
  pendingActions,
  onToggle,
  onUpdate,
  onDelete,
}: TaskListProps) {
  if (listState === "loading") {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-stone-500">Đang tải công việc...</p>
      </div>
    );
  }

  if (listState === "empty") {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-stone-500">Chưa có công việc nào</p>
        <p className="mt-1 text-sm text-stone-400">
          Thêm công việc mới ở phía trên
        </p>
      </div>
    );
  }

  if (listState === "no-results") {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-stone-500">
          Không tìm thấy công việc phù hợp
        </p>
        <p className="mt-1 text-sm text-stone-400">
          Thử đổi từ khoá tìm kiếm hoặc bộ lọc trạng thái
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          pendingAction={pendingActions[task.id]}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
