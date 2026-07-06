import { Timestamp } from "firebase/firestore";

export const COLLECTIONS = {
  users: "users",
  projects: "projects",
  tasks: "tasks",
} as const;

export function toTimestamp(date: Date): Timestamp {
  if (isNaN(date.getTime())) {
    throw new Error("toTimestamp: date is invalid");
  }
  return Timestamp.fromDate(date);
}

export function fromTimestamp(value: Timestamp | undefined | null): Date {
  return value?.toDate() ?? new Date();
}

export function toOptionalTimestamp(
  date: Date | null | undefined
): Timestamp | null {
  // Guard against Invalid Date (e.g. new Date("0000-00-00") from some browsers)
  if (!date || isNaN(date.getTime())) return null;
  return Timestamp.fromDate(date);
}
