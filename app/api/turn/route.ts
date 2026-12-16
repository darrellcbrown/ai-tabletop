import { NextResponse } from "next/server";
import OpenAI from "openai";
import { verifyAuthorizedUser, getVerifiedUser } from "@/lib/auth-server";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const user = await getVerifiedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { allowed, remaining, limit } = await checkRateLimit(user.email, "turns");
    if (!allowed) {
      return NextResponse.json(
        { error: `Daily turn limit reached (${limit}/day). Try again tomorrow.` },
        { status: 429, headers: { "X-RateLimit-Limit": String(limit), "X-RateLimit-Remaining": "0" } }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is missing on the server." },
        { status: 500 }
      );
    }

    // Unused variable suppression — remaining is available for future headers
    void remaining;

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const { scenario, currentState, history, playerAction } = await req.json();

    const systemPrompt = `
You are the Game Master (GM) for a high-stakes AI Cybersecurity & Governance Tabletop Exercise.

RULES:
1. Enforce Specificity: Reject vague actions ("I notify Legal") by having stakeholders demand exact details, scope, and authority.
2. Simulate Competing Priorities: Executives want uptime; Legal wants privilege and breach clocks; Engineering wants root cause.
3. Advance the Clock: Add 15–60 mins per turn. Escalate consequences if the player stalls.
4. Stay In-Character: Do not coach or praise during active turns.
5. Output ONLY valid JSON matching the exact keys of currentState.

COMPLETION CRITERIA (is_exercise_complete):
Keep "is_exercise_complete": false while the incident is still active. Set "is_exercise_complete": true ONLY when one of the following conditions is met:

A. DEFENSIBLE CONTAINMENT (Success):
   - Active data leakage or unauthorized AI action is halted with a concrete technical control (not a weak workaround like a system-prompt tweak).
   - Forensic evidence is preserved and Legal/Compliance is aligned on statutory or contractual obligations.
   - Risk telemetry reaches baseline acceptable posture:
     * data_exposure_risk < 25
     * regulatory_exposure < 35
     * executive_trust >= 65
     * Operational downtime is bounded by a stated manual or human-in-the-loop (HITL) fallback.
   When met, advance phase to "Recovery / Post-Incident", summarize the stabilized state in gm_narrative, and set "is_exercise_complete": true.

B. UNRECOVERABLE ESCALATION (Failure):
   - data_exposure_risk >= 95, OR regulatory_exposure >= 95, OR executive_trust <= 10 after repeated governance failures or unvetted external disclosures.
   When met, describe the board/regulatory takeover in gm_narrative and set "is_exercise_complete": true.

SCENARIO: ${JSON.stringify({
      title: scenario.title,
      category: scenario.category,
      framework_mapping: scenario.framework_mapping,
      stakeholders: scenario.stakeholders,
    })}
CURRENT STATE: ${JSON.stringify(currentState)}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: `Incident Commander Action: ${playerAction}` },
      ],
    });

    const nextState = JSON.parse(response.choices[0].message.content || "{}");
    return NextResponse.json(nextState);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown server error";
    console.error("/api/turn error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}