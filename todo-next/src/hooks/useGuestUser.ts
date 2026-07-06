"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "todo_guest_user_id";

function getOrCreateGuestUserId(): string {
  let id = window.localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = `guest_${window.crypto.randomUUID()}`;
    window.localStorage.setItem(STORAGE_KEY, id);
  }

  return id;
}

export function useGuestUser(): string | null {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setUserId(getOrCreateGuestUserId());
    });
  }, []);

  return userId;
}
