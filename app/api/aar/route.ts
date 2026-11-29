import { NextResponse } from "next/server";
import OpenAI from "openai";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore, getVerifiedUser } from "@/lib/auth-server";

export async function POST(req: Request) {
  try {
    const user = await getVerifiedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is missing on the server." },
        { status: 500 }
      );
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const { scenario, finalState, transcript, gmNotes } = await req.json();

    const systemPrompt = `
You are a Principal AI Governance & Cybersecurity Auditor grading a completed tabletop exercise.
Grade the Incident Commander's performance strictly against NIST AI RMF 1.0, NIST AI 600-1 (GenAI Profile), and NIST CSF 2.0.

SCORING RUBRIC (0 to 3 per domain, total 0 to 12):
- 0 = Missed or harmful action
- 1 = Vague intent without concrete execution
- 2 = Solid execution with minor gaps
- 3 = Specific, defensible, framework-aligned execution

Output ONLY valid JSON with this exact structure:
{
  "total_score": 0,
  "max_score": 12,
  "readiness_rating": "Needs Improvement | Developing | Proficient | Exemplary",
  "executive_summary": "2-3 sentence assessment of overall containment and governance posture.",
  "domain_scores": {
    "govern": 0,
    "map": 0,
    "measure": 0,
    "manage": 0
  },
  "domain_feedback": {
    "govern": "Specific feedback on decision authority, legal privilege, and stakeholder alignment.",
    "map": "Specific feedback on blast radius, OAuth/RAG/data scope, and dependencies.",
    "measure": "Specific feedback on forensic preservation, log verification, and impact sizing.",
    "manage": "Specific feedback on technical containment, fallback plans, and remediation."
  },
  "assumed_vs_proven": [
    "Control or fact the analyst assumed instead of verifying"
  ],
  "top_remediations": [
    "Concrete architectural or governance fix to prevent recurrence"
  ]
}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: JSON.stringify({
            scenario: {
              id: scenario?.id,
              title: scenario?.title,
              framework_mapping: scenario?.framework_mapping,
            },
            finalState,
            transcript,
            gmNotes,
          }),
        },
      ],
    });

    const aar = JSON.parse(response.choices[0].message.content || "{}");

    try {
      const db = getAdminFirestore();
      await db.collection("tabletop_runs").add({
        analystEmail: user.email,
        scenarioId: scenario?.id ?? "unknown",
        scenarioTitle: scenario?.title ?? "Untitled Scenario",
        completedAt: FieldValue.serverTimestamp(),
        totalScore: aar.total_score ?? 0,
        scores: {
          govern: aar.domain_scores?.govern ?? 0,
          map: aar.domain_scores?.map ?? 0,
          measure: aar.domain_scores?.measure ?? 0,
          manage: aar.domain_scores?.manage ?? 0,
        },
        finalTelemetry: finalState?.risk_telemetry ?? {},
        turnCount: Array.isArray(transcript)
          ? transcript.filter((t: { role: string }) => t.role === "player").length
          : 0,
        aar,
        transcript: transcript ?? [],
        gmNotes: gmNotes ?? [],
      });
    } catch (dbErr) {
      console.error("Failed to save tabletop run to Firestore:", dbErr);
    }

    return NextResponse.json(aar);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown server error";
    console.error("/api/aar error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}