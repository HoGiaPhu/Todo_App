import "server-only";

import { readFileSync } from "fs";
import { join } from "path";
import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import type { ServiceAccount } from "firebase-admin/app";

function createAdminApp() {
  if (getApps().length > 0) {
    return getApp();
  }

  const serviceAccountPath = join(process.cwd(), "serviceAccountKey.json");
  const serviceAccount = JSON.parse(
    readFileSync(serviceAccountPath, "utf8")
  ) as ServiceAccount;

  return initializeApp({
    credential: cert(serviceAccount),
  });
}

const app = createAdminApp();

export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
