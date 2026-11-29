import { NextResponse } from "next/server";
import OpenAI from "openai";
import { verifyAuthorizedUser } from "@/lib/auth-server";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  const isAuthorized = await verifyAuthorizedUser(req);
  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { scenario, transcript, gmNotes, finalMetrics } = await req.json();

  const systemPrompt = `
You are a Lead Cybersecurity & AI Governance Assessor generating a CISA-style After-Action Report (AAR).
Evaluate the player's transcript against NIST AI RMF 1.0, NIST AI 600-1 (GenAI Profile), and NIST CSF 2.0.

### SCORING SCALE (0–3 per domain, max 12 total)
- 0 (Missed): Control or governance obligation completely ignored.
- 1 (Ad-Hoc / Vague): Right idea, but lacked specificity, authority, or execution steps.
- 2 (Effective): Sound technical or governance action with clear ownership.
- 3 (Exemplary): Anticipated second-order effects (e.g., preserving forensic logs before revoking tokens, coordinating legal privilege before external comms).

### DOMAINS TO SCORE
1. GOVERN (NIST AI RMF GV.1 / GV.4 & CSF 2.0 GV.RR): Decision authority, Legal/Privacy escalation thresholds, risk tolerance.
2. MAP (NIST AI RMF MP.2 / MP.5 & CSF 2.0 ID.AM): Scoping AI system context, data flows, third-party dependencies, blast radius.
3. MEASURE (NIST AI RMF MS.2 & AI 600-1): Verifying model behavior, inspecting prompt/tool-call logs, distinguishing bug vs. attack.
4. MANAGE & RESPOND (NIST AI RMF MG.2 / MG.4 & CSF 2.0 RS.MI): Clean containment (kill-switch, OAuth revocation, HITL fallback) without destroying evidence.

### OUTPUT FORMAT
Respond ONLY with valid JSON matching this exact structure:
{
  "overall_score": 0,
  "grade_label": "Needs Work" | "Developing" | "Proficient" | "Exemplary",
  "executive_summary": "3-sentence verdict on how the incident ended.",
  "domain_scores": [
    {
      "domain": "GOVERN",
      "framework_ref": "NIST AI RMF GV.1 / CSF 2.0 GV.RR",
      "score": 2,
      "evidence": "Specific quote or action from the transcript."
    }
  ],
  "assumed_vs_proven": [
    {
      "assumed_control": "What the player assumed existed (e.g., audit logs were enabled).",
      "reality": "What was actually verified or missed during the exercise."
    }
  ],
  "top_remediations": [
    "Concrete playbook update or technical guardrail #1",
    "Concrete playbook update or technical guardrail #2",
    "Concrete playbook update or technical guardrail #3"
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
          scenario_title: scenario.title,
          framework_mapping: scenario.framework_mapping,
          final_metrics: finalMetrics,
          gm_hidden_notes: gmNotes,
          transcript,
        }),
      },
    ],
  });

  const report = JSON.parse(response.choices[0].message.content || "{}");
  return NextResponse.json(report);
}