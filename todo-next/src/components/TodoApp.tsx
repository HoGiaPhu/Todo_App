"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AuthScreen from "@/components/AuthScreen";
import Sidebar from "@/components/layout/Sidebar";
import TaskFilters, { type StatusFilter } from "@/components/tasks/TaskFilters";
import TaskForm from "@/components/tasks/TaskForm";
import TaskList, { type TaskListState } from "@/components/tasks/TaskList";
import AlertBanner from "@/components/ui/AlertBanner";
import { useAuthUser } from "@/hooks/useAuthUser";
import { getFirestoreErrorMessage } from "@/lib/errors";
import {
  validateDueDate,
  validatePriority,
  validateTitle,
} from "@/lib/validation";
import { clearAccountSession } from "@/services/accountService";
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

type PendingAction = "toggle" | "delete";

export default function TodoApp() {
  const { user, isAuthLoading } = useAuthUser();
  const userId = user?.uid;
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingActions, setPendingActions] = useState<
    Record<string, PendingAction>
  >({});

  const showError = useCallback((err: unknown) => {
    setError(getFirestoreErrorMessage(err));
  }, []);

  useEffect(() => {
    if (!userId) {
      queueMicrotask(() => {
        setTasks([]);
        setProjects([]);
        setActiveView(null);
        setIsLoading(true);
      });
      return;
    }

    queueMicrotask(() => {
      setTasks([]);
      setProjects([]);
      setActiveView(null);
      setIsLoading(true);
      setError(null);
    });

    const unsubTasks = subscribeTasks(
      userId,
      (data) => {
        setTasks(data);
        setIsLoading(false);
      },
      (err) => {
        showError(err);
        setIsLoading(false);
      }
    );

    const unsubProjects = subscribeProjects(userId, setProjects, showError);

    return () => {
      unsubTasks();
      unsubProjects();
    };
  }, [userId, showError]);

  const viewTasks = useMemo(() => {
    return tasks.filter((task) =>
      activeView === null ? !task.projectId : task.projectId === activeView
    );
  }, [tasks, activeView]);

  const filteredTasks = useMemo(() => {
    return viewTasks.filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && !task.completed) ||
        (statusFilter === "completed" && task.completed);

      return matchesSearch && matchesStatus;
    });
  }, [viewTasks, search, statusFilter]);

  const listState = useMemo((): TaskListState => {
    if (isLoading) return "loading";
    if (viewTasks.length === 0) return "empty";
    if (filteredTasks.length === 0) return "no-results";
    return "list";
  }, [isLoading, viewTasks.length, filteredTasks.length]);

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

  const viewTitle = useMemo(() => {
    if (activeView === null) return "Inbox";
    return projects.find((p) => p.id === activeView)?.name ?? "Dự án";
  }, [activeView, projects]);

  const setTaskPending = useCallback(
    (taskId: string, action: PendingAction | null) => {
      setPendingActions((prev) => {
        const next = { ...prev };
        if (action) {
          next[taskId] = action;
        } else {
          delete next[taskId];
        }
        return next;
      });
    },
    []
  );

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

      const dueDateError = validateDueDate(data.dueDate);
      if (dueDateError) {
        setError(dueDateError);
        return;
      }

      setIsSubmitting(true);
      setError(null);
      try {
        await createTask({
          title: data.title.trim(),
          priority: data.priority,
          dueDate: new Date(`${data.dueDate}T00:00:00`),
          projectId: activeView ?? undefined,
          userId,
        });
      } catch (err) {
        showError(err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [userId, activeView, showError]
  );

  const handleToggle = useCallback(
    async (id: string, completed: boolean) => {
      if (pendingActions[id]) return;

      setTaskPending(id, "toggle");
      setError(null);
      try {
        await updateTask(id, { completed });
      } catch (err) {
        showError(err);
      } finally {
        setTaskPending(id, null);
      }
    },
    [pendingActions, setTaskPending, showError]
  );

  const handleUpdate = useCallback(
    async (id: string, data: Partial<Task>) => {
      if (data.title !== undefined) {
        const validationError = validateTitle(data.title);
        if (validationError) throw new Error(validationError);
      }
      await updateTask(id, data);
    },
    []
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (pendingActions[id]) return;

      setTaskPending(id, "delete");
      setError(null);
      try {
        await deleteTask(id);
      } catch (err) {
        showError(err);
      } finally {
        setTaskPending(id, null);
      }
    },
    [pendingActions, setTaskPending, showError]
  );

  const handleAddProject = useCallback(
    async (name: string) => {
      if (!userId) return;
      await createProject(name.trim(), userId);
    },
    [userId]
  );

  const handleDeleteProject = useCallback(
    async (projectId: string) => {
      setError(null);
      try {
        const projectTasks = tasks.filter((t) => t.projectId === projectId);
        await Promise.all(
          projectTasks.map((t) => updateTask(t.id, { projectId: undefined }))
        );
        await deleteProject(projectId);
        if (activeView === projectId) setActiveView(null);
      } catch (err) {
        showError(err);
        throw err;
      }
    },
    [tasks, activeView, showError]
  );

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setError(null);
    try {
      clearAccountSession();
    } catch (err) {
      showError(err);
    } finally {
      setIsSigningOut(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <p className="text-stone-500">Đang kiểm tra tài khoản...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream md:flex-row">
      <Sidebar
        projects={projects}
        activeView={activeView}
        onViewChange={(view) => {
          setActiveView(view);
          setError(null);
        }}
        onAddProject={handleAddProject}
        onDeleteProject={handleDeleteProject}
        taskCounts={taskCounts}
        onError={showError}
      />

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="border-b border-stone-200 bg-white/80 px-4 py-4 backdrop-blur-sm sm:px-6 sm:py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2 className="break-words text-xl font-semibold text-stone-800">
                {viewTitle}
              </h2>
              <p className="mt-0.5 text-sm text-stone-500">
                {filteredTasks.length} công việc
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              <p className="max-w-full truncate text-sm text-stone-500">
                {user.displayName}
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
              >
                {isSigningOut ? "Đang đăng xuất..." : "Đăng xuất"}
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-2xl space-y-6">
            <TaskForm onSubmit={handleAddTask} isSubmitting={isSubmitting} />

            {error && (
              <AlertBanner message={error} onDismiss={() => setError(null)} />
            )}

            <TaskFilters
              search={search}
              onSearchChange={setSearch}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
            />

            <TaskList
              tasks={filteredTasks}
              listState={listState}
              pendingActions={pendingActions}
              onToggle={handleToggle}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
