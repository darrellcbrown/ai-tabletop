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
    const allowed = (process.env.ALLOWED_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    return !!decoded.email && allowed.includes(decoded.email.toLowerCase());
  } catch {
    return false;
  }
}