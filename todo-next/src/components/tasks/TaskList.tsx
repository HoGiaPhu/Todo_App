"use client";

import TaskItem from "@/components/tasks/TaskItem";
import type { Task } from "@/types";

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string, completed: boolean) => void;
  onUpdate: (id: string, data: Partial<Task>) => Promise<void>;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export default function TaskList({
  tasks,
  onToggle,
  onUpdate,
  onDelete,
  isLoading,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-stone-500">Đang tải công việc...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-stone-500">Chưa có công việc nào</p>
        <p className="mt-1 text-sm text-stone-400">
          Thêm công việc mới ở phía trên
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
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
