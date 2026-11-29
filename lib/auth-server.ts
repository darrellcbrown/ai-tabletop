import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

function getFirebaseAdminAuth() {
  if (!getApps().length) {
    initializeApp();
  }
  return getAuth();
}

export async function verifyAuthorizedUser(req: Request): Promise<boolean> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return false;

  const token = authHeader.split("Bearer ")[1];
  try {
    const decoded = await getFirebaseAdminAuth().verifyIdToken(token);
    const allowed = (process.env.ALLOWED_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    return !!decoded.email && allowed.includes(decoded.email.toLowerCase());
  } catch {
    return false;
  }
}