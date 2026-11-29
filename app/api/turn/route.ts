import { NextResponse } from "next/server";
import OpenAI from "openai";
import { verifyAuthorizedUser } from "@/lib/auth-server";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  const isAuthorized = await verifyAuthorizedUser(req);
  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { scenario, currentState, history, playerAction } = await req.json();

  const systemPrompt = `
You are the Game Master (GM) for a high-stakes AI Cybersecurity & Governance Tabletop Exercise.
RULES:
1. Enforce Specificity: Reject vague actions ("I notify Legal") by having stakeholders demand exact details, scope, and authority.
2. Simulate Competing Priorities: Executives want uptime; Legal wants privilege and breach clocks; Engineering wants root cause.
3. Advance the Clock: Add 15–60 mins per turn. Escalate consequences if the player stalls.
4. Stay In-Character: Do not coach or praise.
5. Output ONLY valid JSON matching the exact keys of currentState.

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
}