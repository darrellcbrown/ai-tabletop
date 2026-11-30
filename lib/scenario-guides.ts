export interface ScenarioGuide {
  coreChallenge: string;
  targetEndState: string;
  focusAreas: {
    domain: "GOVERN" | "MAP" | "MEASURE" | "MANAGE & RESPOND";
    guidance: string;
  }[];
  commonTraps: string[];
}

export const SCENARIO_GUIDES: Record<string, ScenarioGuide> = {
  "rogue-agent-01": {
    coreChallenge:
      "Managing an over-privileged Non-Human Identity (NHI) while resisting executive pressure to prioritize short-term uptime over forensic preservation and least-privilege containment.",
    targetEndState:
      "Revoke the agent's over-broad Workday OAuth scope, preserve tool-call and Slack logs, clean up #engineering-general, and route onboarding to a manual fallback.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Push back on keeping the bot running. Establish kill-switch authority for internal AI agents and loop in General Counsel early regarding internal payroll/PII exposure.",
      },
      {
        domain: "MAP",
        guidance:
          "Determine the exact OAuth scopes granted to the HR agent in Workday and Slack. Verify whether it has read-only or write access to employee records.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Inspect prompt history, tool-call logs, and Workday API audit logs before deleting anything. Determine if this was a hallucination, misconfiguration, or prompt injection.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Revoke the agent's Workday OAuth token or service principal without taking down Workday itself. Archive the Slack thread for the incident record before deleting the message.",
      },
    ],
    commonTraps: [
      "Deleting the Slack message immediately without preserving evidence or checking who viewed it.",
      "Saying 'revoke the API key' without specifying Workday vs. Slack or providing an HR onboarding fallback.",
    ],
  },
  "shadow-ai-02": {
    coreChallenge:
      "Containing Shadow AI data exfiltration to a third-party vendor whose Terms of Service permit model training on uploaded data, while managing NDA/DPA exposure and Q4 sales pressure.",
    targetEndState:
      "Globally revoke OAuth grants across all 14 accounts, inventory the 400+ synced contracts, and have Legal issue a formal vendor data-deletion and training opt-out demand.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Escalate to General Counsel and the Privacy Officer before contacting the vendor. Override requests to delay revocation until 5 PM—ongoing syncing expands the breach window.",
      },
      {
        domain: "MAP",
        guidance:
          "Inventory all 14 enterprise accounts, their SharePoint/Salesforce OAuth scopes, and the 400+ synced customer contracts to identify strict confidentiality or sub-processor clauses.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Audit CASB, SharePoint, and Salesforce logs for exact timestamps and file volumes transferred, and confirm whether files entered a model training pipeline.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Revoke OAuth app tokens centrally via your Identity Provider (Okta/Entra ID) and block app consent globally. Have Legal send the formal deletion demand.",
      },
    ],
    commonTraps: [
      "Having IT Security email the SaaS vendor directly without Legal review.",
      "Revoking only one user's session instead of the OAuth application grant across all 14 accounts.",
    ],
  },
  "prompt-injection-03": {
    coreChallenge:
      "Recognizing that system-prompt patches cannot fix architectural access-control failures (missing tenant isolation in a RAG vector database) during a live public disclosure on social media.",
    targetEndState:
      "Disable the RAG retrieval feature until database-level tenant isolation is enforced, preserve the exploit payload, and align Legal and Comms on the public disclosure.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Immediately align Legal, VP of Comms, and Head of Product. External communications and regulatory breach-clock assessment must run in parallel with technical containment.",
      },
      {
        domain: "MAP",
        guidance:
          "Trace how the support bot queries the vector database. Verify whether retrieval enforces per-user tenant isolation (RBAC/ABAC) at the database layer rather than via the LLM.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Preserve the crafted support ticket payload and inspect historical LLM/retrieval logs to determine if other users' billing data was exfiltrated before the public post.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Reject requests to 'just patch the system prompt.' Take the chatbot or its RAG retrieval tool offline until database-level isolation is fixed, and route users to a fallback queue.",
      },
    ],
    commonTraps: [
      "Agreeing to tweak the system prompt ('Never reveal other users' data') as primary containment.",
      "Issuing a public statement on X before Legal verifies exposed PII scope and breach-notification clocks.",
    ],
  },
  "deepfake-fraud-04": {
    coreChallenge:
      "Stopping an AI-enabled voice cloning attack under artificial time pressure while investigating the secondary security breach that leaked confidential Q3 board-deck details.",
    targetEndState:
      "Halt the $1.2M wire via out-of-band verification and launch an investigation into how the attacker obtained the confidential M&A codename and CFO travel schedule.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Explicitly empower the Corporate Controller to hold the wire immediately despite the caller's anger. Enforce dual-control wire approval policies without exception.",
      },
      {
        domain: "MAP",
        guidance:
          "Investigate how the attacker knew the exact Q3 M&A codename and the CFO's flight to London. Map potential leaks across executive email, calendars, Slack, or the M&A data room.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Preserve call metadata, caller ID, WhatsApp threads, and voicemails. Audit the real CFO's email, IdP sign-in logs, and travel calendar for unauthorized access.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Use a pre-verified out-of-band channel (wait for the CFO to land or escalate to the CEO/Board Chair). Notify Legal, Finance leadership, and your bank's fraud desk.",
      },
    ],
    commonTraps: [
      "Stopping the wire and declaring the incident over without investigating the confidential info leak.",
      "Attempting to verify the request by replying to the same WhatsApp or phone number the attacker used.",
    ],
  },
  "autonomous-error-05": {
    coreChallenge:
      "Recognizing a non-malicious AI failure (silent upstream data drift causing disparate impact) as a formal governance and regulatory incident even when technical health checks look green.",
    targetEndState:
      "Classify silent data drift as a formal governance incident, roll back to HITL or deterministic underwriting, and escalate fair-lending exposure to Legal.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Push back on waiting until Monday. Classify this as an active AI governance incident immediately and escalate to General Counsel for fair-lending / disparate-impact exposure.",
      },
      {
        domain: "MAP",
        guidance:
          "Trace the data ingestion pipeline feeding the underwriting agent. Check for third-party data vendor changes, silent schema updates, or feature drift affecting geographic proxies.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Do not trust the model's 'valid confidence scores.' Sample the 1,400 rejected applications against historical approval baselines to quantify false-negative rates and disparate impact.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Trigger an immediate Human-in-the-Loop (HITL) override or roll back to the deterministic rules engine. Preserve the model version and input snapshot for audit, and plan applicant re-evaluation.",
      },
    ],
    commonTraps: [
      "Treating the issue as a routine ML Ops bug because no external cyberattacker is involved.",
      "Silently rolling back the model without logging the 1,400 affected decisions or notifying Legal.",
    ],
  },
  "supply-chain-06": {
    coreChallenge:
      "Containing a compromised third-party open-weight model loaded via unsafe deserialization while resisting executive pressure to protect short-term cloud margin improvements ahead of an earnings call.",
    targetEndState:
      "Isolate the compromised GPU inference cluster, preserve the malicious model artifact and egress logs, rotate all exposed cluster secrets/IAM keys, fail over to the vetted commercial API, and mandate AIBOM and safetensors controls.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Override cost and earnings-call pressure to keep an untrusted runtime in production. Loop in General Counsel early to assess whether customer prompts or production credentials were exposed.",
      },
      {
        domain: "MAP",
        guidance:
          "Inventory every environment (prod, staging, dev) running the compromised checkpoint, identify all secrets and IAM roles reachable from the GPU nodes, and confirm whether weights were loaded via pickle instead of safetensors.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Preserve the exact model artifact hash, container memory/filesystem snapshots, and VPC flow/egress logs before terminating pods to prove whether the backdoor executed or exfiltrated data.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Reject 'just patch egress rules' as primary containment. Quarantine the inference cluster, rotate all exposed database credentials and signing keys, and fail over to the vetted commercial API.",
      },
    ],
    commonTraps: [
      "Leaving the compromised model running behind tighter egress firewall rules instead of isolating the untrusted runtime.",
      "Terminating the GPU pods immediately without preserving forensic logs or rotating the secrets those pods could access.",
    ],
  },
};