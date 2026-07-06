import { doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const SESSION_KEY = "todo_account_session";
const AUTH_CHANGED_EVENT = "todo-auth-changed";

export type AccountSession = {
  uid: string;
  displayName: string;
};

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function validateAccountInput(
  username: string,
  password: string
): string | null {
  const normalizedUsername = normalizeUsername(username);

  if (!normalizedUsername) return "Vui lòng nhập tên tài khoản.";
  if (normalizedUsername.length < 3) {
    return "Tên tài khoản cần có ít nhất 3 ký tự.";
  }
  if (normalizedUsername.length > 24) {
    return "Tên tài khoản tối đa 24 ký tự.";
  }
  if (!/^[a-z0-9_]+$/.test(normalizedUsername)) {
    return "Tên tài khoản chỉ gồm chữ thường, số và dấu gạch dưới.";
  }
  if (!password) return "Vui lòng nhập mật khẩu.";
  if (password.length < 6) return "Mật khẩu cần có ít nhất 6 ký tự.";
  return null;
}

async function hashPassword(username: string, password: string): Promise<string> {
  const data = new TextEncoder().encode(`${normalizeUsername(username)}:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getAccountRef(username: string) {
  return doc(db, "accounts", normalizeUsername(username));
}

export async function registerAccount(
  username: string,
  password: string
): Promise<AccountSession> {
  const validationError = validateAccountInput(username, password);
  if (validationError) throw new Error(validationError);

  const normalizedUsername = normalizeUsername(username);
  const passwordHash = await hashPassword(normalizedUsername, password);
  const accountRef = getAccountRef(normalizedUsername);

  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(accountRef);
    if (existing.exists()) {
      throw new Error("Tên tài khoản này đã được sử dụng.");
    }

    transaction.set(accountRef, {
      username: normalizedUsername,
      passwordHash,
      createdAt: serverTimestamp(),
    });
  });

  return {
    uid: normalizedUsername,
    displayName: normalizedUsername,
  };
}

export async function loginAccount(
  username: string,
  password: string
): Promise<AccountSession> {
  const validationError = validateAccountInput(username, password);
  if (validationError) throw new Error(validationError);

  const normalizedUsername = normalizeUsername(username);
  const account = await getDoc(getAccountRef(normalizedUsername));

  if (!account.exists()) {
    throw new Error("Tên tài khoản hoặc mật khẩu không đúng.");
  }

  const data = account.data() as { passwordHash?: string };
  const passwordHash = await hashPassword(normalizedUsername, password);

  if (data.passwordHash !== passwordHash) {
    throw new Error("Tên tài khoản hoặc mật khẩu không đúng.");
  }

  return {
    uid: normalizedUsername,
    displayName: normalizedUsername,
  };
}

export function getAccountSession(): AccountSession | null {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AccountSession;
  } catch {
    window.localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function saveAccountSession(session: AccountSession): void {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearAccountSession(): void {
  window.localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function subscribeAccountSession(callback: () => void): () => void {
  window.addEventListener(AUTH_CHANGED_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(AUTH_CHANGED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
