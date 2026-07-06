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
import { COLLECTIONS, fromTimestamp, toTimestamp } from "@/lib/firestore";
import type { Project } from "@/types";

const DEFAULT_COLORS = ["#8b7355", "#6b7f5e", "#a08060", "#7a8f6e", "#9c8b7a"];

function mapProject(id: string, data: Record<string, unknown>): Project {
  return {
    id,
    name: data.name as string,
    userId: data.userId as string,
    color: data.color as string | undefined,
    createdAt: fromTimestamp(
      data.createdAt as Parameters<typeof fromTimestamp>[0]
    ),
  };
}

export async function createProject(
  name: string,
  userId: string,
  color?: string
): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTIONS.projects), {
    name: name.trim(),
    userId,
    color: color ?? DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)],
    createdAt: toTimestamp(new Date()),
  });

  return docRef.id;
}

export async function updateProject(
  projectId: string,
  input: { name?: string; color?: string }
): Promise<void> {
  const payload: Record<string, unknown> = {};
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.color !== undefined) payload.color = input.color;
  await updateDoc(doc(db, COLLECTIONS.projects, projectId), payload);
}

export async function deleteProject(projectId: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.projects, projectId));
}

export function subscribeProjects(
  userId: string,
  callback: (projects: Project[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, COLLECTIONS.projects),
    where("userId", "==", userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const projects = snapshot.docs
        .map((d) => mapProject(d.id, d.data()))
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      callback(projects);
    },
    (error) => onError?.(error)
  );
}
