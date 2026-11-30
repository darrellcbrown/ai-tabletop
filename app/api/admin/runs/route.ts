import { NextResponse } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { getAdminFirestore, getVerifiedUser } from "@/lib/auth-server";

export async function GET(req: Request) {
  try {
    const user = await getVerifiedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!user.isAdmin) {
      return NextResponse.json(
        { error: "Forbidden: Admin access required" },
        { status: 403 }
      );
    }

    const db = getAdminFirestore();
    const snapshot = await db
      .collection("tabletop_runs")
      .orderBy("completedAt", "desc")
      .limit(200)
      .get();

    const runs = snapshot.docs.map((doc) => {
      const data = doc.data();
      const ts = data.completedAt as Timestamp | undefined;
      return {
        id: doc.id,
        analystEmail: data.analystEmail ?? "",
        scenarioId: data.scenarioId ?? "",
        scenarioTitle: data.scenarioTitle ?? "",
        completedAt: ts ? ts.toDate().toISOString() : null,
        totalScore: data.totalScore ?? 0,
        scores: data.scores ?? { govern: 0, map: 0, measure: 0, manage: 0 },
        finalTelemetry: data.finalTelemetry ?? {},
        turnCount: data.turnCount ?? 0,
        aar: data.aar ?? null,
        transcript: Array.isArray(data.transcript) ? data.transcript : [],
        gmNotes: Array.isArray(data.gmNotes) ? data.gmNotes : [],
      };
    });

    return NextResponse.json({ runs });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load runs";
    console.error("/api/admin/runs error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}