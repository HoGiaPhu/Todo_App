"use client";

import { useState } from "react";
import { validateProjectName } from "@/lib/validation";
import type { Project } from "@/types";

interface SidebarProps {
  projects: Project[];
  activeView: string | null;
  onViewChange: (view: string | null) => void;
  onAddProject: (name: string) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onError?: (error: unknown) => void;
  taskCounts: { inbox: number; byProject: Record<string, number> };
}

export default function Sidebar({
  projects,
  activeView,
  onViewChange,
  onAddProject,
  onDeleteProject,
  onError,
  taskCounts,
}: SidebarProps) {
  const [isProjectsOpen, setIsProjectsOpen] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateProjectName(projectName);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onAddProject(projectName.trim());
      setProjectName("");
      setIsAdding(false);
      setIsProjectsOpen(true);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể tạo dự án";
      setError(message);
      onError?.(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProject = async (projectId: string, name: string) => {
    if (deletingId) return;
    if (!window.confirm(`Xoá dự án "${name}"? Công việc sẽ chuyển về Inbox.`)) {
      return;
    }

    setDeletingId(projectId);
    try {
      await onDeleteProject(projectId);
    } catch {
      // Error is already surfaced through TodoApp.
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-stone-200 bg-stone-50 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="border-b border-stone-200 p-4 sm:p-5">
        <h1 className="text-lg font-semibold text-stone-800">Todo List</h1>
        <p className="mt-0.5 text-xs text-stone-500">Quản lý công việc</p>
      </div>

      <nav className="max-h-72 flex-1 overflow-y-auto p-3 md:max-h-none">
        <button
          type="button"
          onClick={() => onViewChange(null)}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
            activeView === null
              ? "bg-earth-100 font-medium text-earth-800"
              : "text-stone-700 hover:bg-stone-100"
          }`}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span className="text-base" aria-hidden="true">
              📥
            </span>
            <span className="truncate">Inbox</span>
          </span>
          <span className="ml-2 shrink-0 text-xs text-stone-400">
            {taskCounts.inbox}
          </span>
        </button>

        <div className="mt-4">
          <div className="mb-2 flex items-center gap-1 px-1">
            <button
              type="button"
              onClick={() => setIsProjectsOpen((open) => !open)}
              className="flex min-w-0 flex-1 items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-medium uppercase tracking-wide text-stone-500 transition hover:bg-stone-100 hover:text-stone-700"
              aria-expanded={isProjectsOpen}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className={`inline-block text-stone-400 transition-transform ${
                    isProjectsOpen ? "rotate-90" : ""
                  }`}
                  aria-hidden="true"
                >
                  ▶
                </span>
                <span className="truncate">Dự án</span>
              </span>
              <span className="ml-2 shrink-0 rounded-full bg-stone-200 px-1.5 py-0.5 text-[10px] text-stone-600">
                {projects.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsProjectsOpen(true);
                setIsAdding((adding) => !adding);
              }}
              className="shrink-0 rounded-lg px-2 py-1.5 text-xs text-earth-600 transition hover:bg-earth-100 hover:text-earth-700"
            >
              {isAdding ? "Đóng" : "+ Thêm"}
            </button>
          </div>

          {isProjectsOpen && (
            <>
              {isAdding && (
                <form
                  onSubmit={handleAddProject}
                  className="mb-2 space-y-2 px-3"
                >
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => {
                      setProjectName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Tên dự án..."
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-earth-500 focus:outline-none"
                    disabled={isSubmitting}
                    autoFocus
                  />
                  {error && <p className="text-xs text-priority-1">{error}</p>}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-lg bg-earth-600 py-1.5 text-sm text-white hover:bg-earth-700 disabled:opacity-50"
                  >
                    Tạo dự án
                  </button>
                </form>
              )}

              <ul className="space-y-0.5">
                {projects.map((project) => (
                  <li
                    key={project.id}
                    className="group flex min-w-0 items-center"
                  >
                    <button
                      type="button"
                      onClick={() => onViewChange(project.id)}
                      className={`flex min-w-0 flex-1 items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                        activeView === project.id
                          ? "bg-earth-100 font-medium text-earth-800"
                          : "text-stone-700 hover:bg-stone-100"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: project.color ?? "#8b7355",
                          }}
                        />
                        <span className="truncate">{project.name}</span>
                      </span>
                      <span className="ml-2 shrink-0 text-xs text-stone-400">
                        {taskCounts.byProject[project.id] ?? 0}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteProject(project.id, project.name)
                      }
                      disabled={deletingId === project.id}
                      className="mr-1 rounded px-1.5 py-1 text-xs text-stone-400 opacity-100 transition hover:bg-red-50 hover:text-priority-1 disabled:opacity-50 md:opacity-0 md:group-hover:opacity-100"
                      aria-label={`Xoá ${project.name}`}
                    >
                      {deletingId === project.id ? "..." : "×"}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </nav>
    </aside>
  );
}
