import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "./auth-server";

/**
 * Per-user, per-day rate limits.
 * Stored in Firestore collection `rate_limits` with doc IDs of the form
 * `{safeEmail}__{YYYY-MM-DD}`. Documents are cheap to create; old ones
 * are never deleted (they're tiny and act as a free audit trail).
 */
const LIMITS = {
  turns: 50,  // max /api/turn calls per user per day
  aars: 10,   // max /api/aar  calls per user per day
} as const;

export type RateLimitKey = keyof typeof LIMITS;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
}

/**
 * Atomically check and increment the counter for `key`.
 * Returns `allowed: false` when the daily limit is reached.
 * Fails open — if Firestore is unavailable, the request is allowed through
 * rather than blocking users on an infra failure.
 */
export async function checkRateLimit(
  email: string,
  key: RateLimitKey
): Promise<RateLimitResult> {
  const limit = LIMITS[key];

  try {
    const db = getAdminFirestore();
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD UTC
    const safeEmail = email.replace(/[^a-zA-Z0-9]/g, "_");
    const docId = `${safeEmail}__${today}`;
    const ref = db.collection("rate_limits").doc(docId);

    const result = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const current = snap.exists ? ((snap.data()?.[key] ?? 0) as number) : 0;

      if (current >= limit) {
        return { allowed: false, remaining: 0, limit };
      }

      tx.set(
        ref,
        { [key]: FieldValue.increment(1), email, date: today },
        { merge: true }
      );
      return { allowed: true, remaining: limit - current - 1, limit };
    });

    return result;
  } catch (err) {
    // Fail open — rate limiting is a safeguard, not a hard gate
    console.error("[rate-limit] Firestore check failed, allowing request:", err);
    return { allowed: true, remaining: -1, limit };
  }
}
