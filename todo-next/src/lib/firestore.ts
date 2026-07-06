import { Timestamp } from "firebase/firestore";

export const COLLECTIONS = {
  users: "users",
  projects: "projects",
  tasks: "tasks",
} as const;

export function toTimestamp(date: Date): Timestamp {
  return Timestamp.fromDate(date);
}

export function fromTimestamp(value: Timestamp | undefined | null): Date {
  return value?.toDate() ?? new Date();
}

export function toOptionalTimestamp(
  date: Date | null | undefined
): Timestamp | null {
  if (!date) return null;
  return Timestamp.fromDate(date);
}
