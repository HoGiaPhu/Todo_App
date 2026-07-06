"use client";

import { useEffect, useState } from "react";
import {
  getAccountSession,
  subscribeAccountSession,
  type AccountSession,
} from "@/services/accountService";

export function useAuthUser() {
  const [user, setUser] = useState<AccountSession | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const syncSession = () => {
      setUser(getAccountSession());
      setIsAuthLoading(false);
    };

    syncSession();
    return subscribeAccountSession(syncSession);
  }, []);

  return { user, isAuthLoading };
}
