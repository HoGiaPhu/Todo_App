"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TaskFilters, { type StatusFilter } from "@/components/tasks/TaskFilters";
import TaskForm from "@/components/tasks/TaskForm";
import TaskList from "@/components/tasks/TaskList";
import { useGuestUser } from "@/hooks/useGuestUser";
import { validatePriority, validateTitle } from "@/lib/validation";
import {
  createProject,
  deleteProject,
  subscribeProjects,
} from "@/services/projectService";
import {
  createTask,
  deleteTask,
  subscribeTasks,
  updateTask,
} from "@/services/taskService";
import type { Project, Task } from "@/types";

export default function TodoApp() {
  const userId = useGuestUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    const unsubTasks = subscribeTasks(userId, (data) => {
      setTasks(data);
      setIsLoading(false);
    });

    const unsubProjects = subscribeProjects(userId, setProjects);

    return () => {
      unsubTasks();
      unsubProjects();
    };
  }, [userId]);

  const taskCounts = useMemo(() => {
    const byProject: Record<string, number> = {};
    let inbox = 0;

    for (const task of tasks) {
      if (!task.completed) {
        if (!task.projectId) {
          inbox++;
        } else {
          byProject[task.projectId] = (byProject[task.projectId] ?? 0) + 1;
        }
      }
    }

    return { inbox, byProject };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesView =
        activeView === null
          ? !task.projectId
          : task.projectId === activeView;

      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && !task.completed) ||
        (statusFilter === "completed" && task.completed);

      return matchesView && matchesSearch && matchesStatus;
    });
  }, [tasks, activeView, search, statusFilter]);

  const viewTitle = useMemo(() => {
    if (activeView === null) return "Inbox";
    return projects.find((p) => p.id === activeView)?.name ?? "Dự án";
  }, [activeView, projects]);

  const handleAddTask = useCallback(
    async (data: {
      title: string;
      priority: Task["priority"];
      dueDate: string;
    }) => {
      if (!userId) return;

      const validationError = validateTitle(data.title);
      if (validationError) {
        setError(validationError);
        return;
      }
      if (!validatePriority(data.priority)) {
        setError("Ưu tiên không hợp lệ");
        return;
      }

      setIsSubmitting(true);
      setError(null);
      try {
        await createTask({
          title: data.title,
          priority: data.priority,
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
          projectId: activeView ?? undefined,
          userId,
        });
      } catch (err) {
        setError("Không thể thêm công việc. Kiểm tra kết nối Firestore.");
        console.error(err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [userId, activeView]
  );

  const handleToggle = useCallback(async (id: string, completed: boolean) => {
    try {
      await updateTask(id, { completed });
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleUpdate = useCallback(
    async (id: string, data: Partial<Task>) => {
      await updateTask(id, data);
    },
    []
  );

  const handleDelete = useCallback(async (id: string) => {
    try {
      await deleteTask(id);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleAddProject = useCallback(
    async (name: string) => {
      if (!userId) return;
      await createProject(name, userId);
    },
    [userId]
  );

  const handleDeleteProject = useCallback(
    async (projectId: string) => {
      const projectTasks = tasks.filter((t) => t.projectId === projectId);
      await Promise.all(
        projectTasks.map((t) => updateTask(t.id, { projectId: undefined }))
      );
      await deleteProject(projectId);
      if (activeView === projectId) setActiveView(null);
    },
    [tasks, activeView]
  );

  if (!userId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <p className="text-stone-500">Đang khởi tạo...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar
        projects={projects}
        activeView={activeView}
        onViewChange={setActiveView}
        onAddProject={handleAddProject}
        onDeleteProject={handleDeleteProject}
        taskCounts={taskCounts}
      />

      <main className="flex flex-1 flex-col overflow-hidden">
        <header className="border-b border-stone-200 bg-white/80 px-6 py-5 backdrop-blur-sm">
          <h2 className="text-xl font-semibold text-stone-800">{viewTitle}</h2>
          <p className="mt-0.5 text-sm text-stone-500">
            {filteredTasks.length} công việc
          </p>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-2xl space-y-6">
            <TaskForm onSubmit={handleAddTask} isSubmitting={isSubmitting} />

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-priority-1">
                {error}
              </div>
            )}

            <TaskFilters
              search={search}
              onSearchChange={setSearch}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
            />

            <TaskList
              tasks={filteredTasks}
              onToggle={handleToggle}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
