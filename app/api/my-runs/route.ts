import { NextResponse } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { getAdminFirestore, getVerifiedUser } from "@/lib/auth-server";

export async function GET(req: Request) {
  try {
    const user = await getVerifiedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getAdminFirestore();
    const snapshot = await db
      .collection("tabletop_runs")
      .where("analystEmail", "==", user.email)
      .get();

    const runs = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        const ts = data.completedAt as Timestamp | undefined;
        return {
          id: doc.id,
          scenarioId: data.scenarioId ?? "",
          scenarioTitle: data.scenarioTitle ?? "",
          completedAt: ts ? ts.toDate().toISOString() : null,
          totalScore: data.totalScore ?? 0,
          scores: data.scores ?? { govern: 0, map: 0, measure: 0, manage: 0 },
          turnCount: data.turnCount ?? 0,
          aar: data.aar ?? null,
        };
      })
      .sort((a, b) => {
        const timeA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
        const timeB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
        return timeB - timeA;
      })
      .slice(0, 20);

    return NextResponse.json({ runs });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load your runs";
    console.error("/api/my-runs error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}