import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function ensureAdminApp() {
  if (!getApps().length) {
    initializeApp();
  }
}

export function getAdminFirestore() {
  ensureAdminApp();
  return getFirestore("ai-tabletop");
}

export interface VerifiedUser {
  email: string;
  isAdmin: boolean;
}

export async function getVerifiedUser(req: Request): Promise<VerifiedUser | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.split("Bearer ")[1];
  try {
    ensureAdminApp();
    const decoded = await getAuth().verifyIdToken(token);
    const email = decoded.email?.toLowerCase();
    if (!email) return null;

    const allowed = (process.env.ALLOWED_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (!allowed.includes(email)) return null;

    const admins = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    return { email, isAdmin: admins.includes(email) };
  } catch {
    return null;
  }
}

export async function verifyAuthorizedUser(req: Request): Promise<boolean> {
  const user = await getVerifiedUser(req);
  return user !== null;
}