import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore, getVerifiedUser } from "@/lib/auth-server";

/**
 * GET /api/session
 * Returns all active (incomplete) in-progress sessions for the authenticated user.
 * Response: { sessions: { [scenarioId]: { feed, state, gmNotes, savedAt } } }
 */
export async function GET(req: Request) {
  const user = await getVerifiedUser(req);
  if (!user) return NextResponse.json({ sessions: {} });

  try {
    const db = getAdminFirestore();
    const snap = await db
      .collection("tabletop_sessions")
      .where("userId", "==", user.email)
      .where("isComplete", "==", false)
      .get();

    const sessions: Record<string, object> = {};
    snap.forEach((doc) => {
      const data = doc.data();
      sessions[data.scenarioId] = {
        feed: data.feed ?? [],
        state: data.state ?? null,
        gmNotes: data.gmNotes ?? [],
        savedAt: data.savedAt?.toDate?.()?.toISOString() ?? null,
      };
    });

    return NextResponse.json({ sessions });
  } catch (err) {
    console.error("/api/session GET error:", err);
    return NextResponse.json({ sessions: {} });
  }
}

/**
 * POST /api/session
 * Saves an in-progress session, or marks an existing session complete.
 *
 * Body (save):     { scenarioId, feed, state, gmNotes }
 * Body (complete): { scenarioId, isComplete: true }
 */
export async function POST(req: Request) {
  const user = await getVerifiedUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { scenarioId, isComplete } = body;

  if (!scenarioId) {
    return NextResponse.json({ error: "scenarioId required" }, { status: 400 });
  }

  // Use email as part of the doc ID, sanitised to be a valid Firestore key
  const safeEmail = user.email.replace(/[^a-zA-Z0-9]/g, "_");
  const docId = `${safeEmail}__${scenarioId}`;

  try {
    const db = getAdminFirestore();
    const ref = db.collection("tabletop_sessions").doc(docId);

    if (isComplete) {
      await ref.set(
        { isComplete: true, completedAt: FieldValue.serverTimestamp() },
        { merge: true }
      );
    } else {
      const { feed, state, gmNotes } = body;
      await ref.set({
        userId: user.email,
        scenarioId,
        feed: feed ?? [],
        state: state ?? null,
        gmNotes: gmNotes ?? [],
        savedAt: FieldValue.serverTimestamp(),
        isComplete: false,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("/api/session POST error:", err);
    return NextResponse.json({ error: "Failed to save session" }, { status: 500 });
  }
}
