import { NextResponse } from "next/server";
import OpenAI from "openai";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore, getVerifiedUser } from "@/lib/auth-server";
import { checkRateLimit } from "@/lib/rate-limit";

interface DomainScoreRow {
  domain: string;
  framework_ref: string;
  score: number;
  evidence: string;
}

export async function POST(req: Request) {
  try {
    const user = await getVerifiedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { allowed, limit } = await checkRateLimit(user.email, "aars");
    if (!allowed) {
      return NextResponse.json(
        { error: `Daily AAR limit reached (${limit}/day). Try again tomorrow.` },
        { status: 429 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is missing on the server." },
        { status: 500 }
      );
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const { scenario, finalMetrics, finalState, transcript, gmNotes } = await req.json();

    const systemPrompt = `
You are a Principal AI Governance & Cybersecurity Auditor grading a completed tabletop exercise.
Grade the Incident Commander's performance strictly against NIST AI RMF 1.0, NIST AI 600-1 (GenAI Profile), and NIST CSF 2.0.

SCORING RUBRIC (0 to 3 per domain, overall_score 0 to 12):
- 0 = Missed or harmful action
- 1 = Vague intent without concrete execution
- 2 = Solid execution with minor gaps
- 3 = Specific, defensible, framework-aligned execution

Output ONLY valid JSON matching this EXACT structure:
{
  "overall_score": 0,
  "grade_label": "Needs Improvement | Developing | Proficient | Exemplary",
  "executive_summary": "2-3 sentence assessment of overall containment and governance posture.",
  "domain_scores": [
    {
      "domain": "Govern",
      "framework_ref": "NIST AI RMF GV.1 / CSF 2.0 GV",
      "score": 0,
      "evidence": "Specific transcript evidence on decision authority, legal privilege, and stakeholder alignment."
    },
    {
      "domain": "Map",
      "framework_ref": "NIST AI RMF MP.2 / AI 600-1",
      "score": 0,
      "evidence": "Specific transcript evidence on blast radius, OAuth/RAG/data scope, and dependencies."
    },
    {
      "domain": "Measure",
      "framework_ref": "NIST AI RMF MS.2 / CSF 2.0 DE",
      "score": 0,
      "evidence": "Specific transcript evidence on forensic preservation, log verification, and impact sizing."
    },
    {
      "domain": "Manage & Respond",
      "framework_ref": "NIST AI RMF MG.2 / CSF 2.0 RS",
      "score": 0,
      "evidence": "Specific transcript evidence on technical containment, fallback plans, and remediation."
    }
  ],
  "assumed_vs_proven": [
    {
      "assumed_control": "Control or fact the analyst assumed",
      "reality": "What actually happened or what remained unverified in the transcript"
    }
  ],
  "top_remediations": [
    "Concrete architectural or governance fix #1",
    "Concrete architectural or governance fix #2",
    "Concrete architectural or governance fix #3"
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
              id: scenario?.scenario_id ?? scenario?.id,
              title: scenario?.title,
              framework_mapping: scenario?.framework_mapping,
            },
            finalMetrics: finalMetrics ?? finalState?.metrics ?? {},
            transcript,
            gmNotes,
          }),
        },
      ],
    });

    const aar = JSON.parse(response.choices[0].message.content || "{}");

    // Extract individual domain scores from the array for Firestore analytics
    const rows: DomainScoreRow[] = Array.isArray(aar.domain_scores) ? aar.domain_scores : [];
    const getDomainScore = (prefix: string) =>
      rows.find((r) => r.domain?.toLowerCase().startsWith(prefix))?.score ?? 0;

    try {
      const db = getAdminFirestore();
      await db.collection("tabletop_runs").add({
        analystEmail: user.email,
        scenarioId: scenario?.scenario_id ?? scenario?.id ?? "unknown",
        scenarioTitle: scenario?.title ?? "Untitled Scenario",
        completedAt: FieldValue.serverTimestamp(),
        totalScore: aar.overall_score ?? 0,
        scores: {
          govern: getDomainScore("govern"),
          map: getDomainScore("map"),
          measure: getDomainScore("measure"),
          manage: getDomainScore("manage"),
        },
        finalTelemetry: finalMetrics ?? finalState?.metrics ?? {},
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