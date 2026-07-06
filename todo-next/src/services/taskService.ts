import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  COLLECTIONS,
  fromTimestamp,
  toOptionalTimestamp,
  toTimestamp,
} from "@/lib/firestore";
import type { Task } from "@/types";

function mapTask(id: string, data: Record<string, unknown>): Task {
  return {
    id,
    title: data.title as string,
    description: data.description as string | undefined,
    completed: data.completed as boolean,
    priority: data.priority as Task["priority"],
    dueDate: data.dueDate
      ? fromTimestamp(data.dueDate as Parameters<typeof fromTimestamp>[0])
      : null,
    projectId: data.projectId as string | undefined,
    userId: data.userId as string,
    createdAt: fromTimestamp(
      data.createdAt as Parameters<typeof fromTimestamp>[0]
    ),
  };
}

export type CreateTaskInput = {
  title: string;
  description?: string;
  priority?: Task["priority"];
  dueDate?: Date | null;
  projectId?: string;
  userId: string;
};

export type UpdateTaskInput = Partial<
  Pick<
    Task,
    "title" | "description" | "completed" | "priority" | "dueDate" | "projectId"
  >
>;

export async function createTask(input: CreateTaskInput): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTIONS.tasks), {
    title: input.title.trim(),
    description: input.description?.trim() || "",
    completed: false,
    priority: input.priority ?? 4,
    dueDate: toOptionalTimestamp(input.dueDate),
    projectId: input.projectId ?? null,
    userId: input.userId,
    createdAt: toTimestamp(new Date()),
  });

  return docRef.id;
}

export async function updateTask(
  taskId: string,
  input: UpdateTaskInput
): Promise<void> {
  const payload: Record<string, unknown> = {};

  if (input.title !== undefined) payload.title = input.title.trim();
  if (input.description !== undefined)
    payload.description = input.description.trim();
  if (input.completed !== undefined) payload.completed = input.completed;
  if (input.priority !== undefined) payload.priority = input.priority;
  if (input.dueDate !== undefined)
    payload.dueDate = toOptionalTimestamp(input.dueDate);
  if ("projectId" in input)
    payload.projectId = input.projectId ?? null;

  await updateDoc(doc(db, COLLECTIONS.tasks, taskId), payload);
}

export async function deleteTask(taskId: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.tasks, taskId));
}

export function subscribeTasks(
  userId: string,
  callback: (tasks: Task[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, COLLECTIONS.tasks),
    where("userId", "==", userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const tasks = snapshot.docs
        .map((d) => mapTask(d.id, d.data()))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      callback(tasks);
    },
    (error) => onError?.(error)
  );
}
