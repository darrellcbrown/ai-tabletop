import admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

export async function verifyAuthorizedUser(req: Request): Promise<boolean> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return false;

  const token = authHeader.split("Bearer ")[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    return decoded.email?.toLowerCase() === process.env.ALLOWED_EMAIL?.toLowerCase();
  } catch {
    return false;
  }
}