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
  // ── Insurance-Regulatory guides ───────────────────────────────────────────

  "agentic-claims-07": {
    coreChallenge:
      "Managing two simultaneous legal tracks — a fraud investigation and a Texas Insurance Code §542 prompt-payment clock — while resisting operational pressure to restart a compromised agentic AI system, and correctly assigning regulatory liability when a vendor's security control was disabled at Meridian Life's own written request.",
    targetEndState:
      "ClaimsAgent suspended with sanitization re-enabled, the 60 SIU-queued legitimate claims assigned to human adjusters with the §542 clock acknowledged, evidence preserved, law enforcement engaged on the fraud track, and a TRAIGA §303 impact assessment formally opened before any restart.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Establish full suspension authority immediately — the VP's argument to keep ClaimsAgent running for non-Martinez claims is operationally appealing but not safe while the attack vector is unconfirmed. Assert CISO co-authorization as the restart gate. Escalate to two parallel tracks simultaneously: SIU + outside counsel for fraud, and AI Governance + legal for the §542 and TRAIGA exposure.",
      },
      {
        domain: "MAP",
        guidance:
          "Identify the 60 SIU-queued claims as a separate, more immediately urgent legal problem than the fraud track. For each of the 60: how many days have passed since they submitted all required documentation? Under Texas Insurance Code §542.058, the 18% per annum penalty and attorney fees clock started the day after the acknowledgment/decision deadline passed.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Before any remediation, preserve: all 437 approved-claim PDFs, all 60 denied-claim PDFs, ClaimsAgent's full decision log, the change order authorizing sanitization disablement, and vendor access logs. The PDF forensics (white-on-white hidden text) are the core attack artifact. Establish chain of custody — this will be used in both the DA's office and TDI's inquiry.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Re-enable input sanitization as a precondition to any restart — with vendor written confirmation. Assign human adjusters to the 60 denied claimants the same day. For the restart governance package: TRAIGA §303 impact assessment (including adversarial input scenarios), penetration test against prompt injection, human review layer for approvals above $2,500, and TRAIGA §306 disclosure in the claims submission portal.",
      },
    ],
    commonTraps: [
      "Keeping ClaimsAgent running for 'non-Martinez claims' while investigating — the attack vector is unknown and the system is untrusted until sanitization is re-enabled.",
      "Treating the 60 denied legitimate claims as a secondary concern — these carry the most immediately quantifiable legal liability via Texas Insurance Code §542.058.",
      "Contacting Martinez Auto Body for verification before law enforcement is engaged — this can constitute obstruction of a fraud investigation.",
      "Accepting that the vendor's limitation-of-liability clause resolves Meridian Life's regulatory exposure — NAIC MDL-668 Sec.4(H) makes the insurer responsible regardless of contractual fault allocation.",
    ],
  },

  "chatbot-coverage-08": {
    coreChallenge:
      "Recognizing that a system-prompt patch cannot fix an outdated knowledge base or an auto-scaled temperature parameter, correctly identifying the TRAIGA §306 AI-disclosure failure as a standalone regulatory violation, and understanding that policyholders who took documented financial action in reliance on the chatbot's false coverage statements may have an estoppel claim — which means no claim denials can be issued in that group without legal review.",
    targetEndState:
      "LifeAssist suspended, the 183 high-risk policyholders (documented detrimental reliance) flagged for legal review before any denials, TDI notified proactively by phone before media story publishes, and a TRAIGA §303 impact assessment opened covering the two technical root causes.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Override the VP of Customer Experience's request to patch the system prompt and keep LifeAssist running — a prompt patch cannot fix an outdated knowledge base or an auto-scaled temperature. Establish suspension authority. Identify the TRAIGA §306 AI-disclosure failure immediately: LifeAssist never disclosed to users it was an AI, making every consequential coverage conversation a standalone regulatory violation separate from the coverage dispute.",
      },
      {
        domain: "MAP",
        guidance:
          "Triage the 1,247 chatbot sessions into two groups: (1) the 183 high-risk sessions where the policyholder documented a financial action in reliance (signed repair contract, booked hotel, took out a loan) — these may have an estoppel claim; (2) the 664 lower-risk sessions where false information was provided but no documented financial action is recorded. The two groups require different legal handling. No claim in the high-risk group can be denied until outside counsel completes the estoppel analysis.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Identify both technical root causes: (1) the LLM's system prompt referenced policy terms from 18 months ago — the knowledge base was stale; (2) the platform auto-scaled the temperature parameter from 0.3 to 0.9 under surge load, significantly increasing hallucination rate. 'The LLM made stuff up' is not specific enough for a TDI response or a remediation plan.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Notify TDI proactively by phone before the media story runs — not by email. Regulators treat organizations with documented good-faith proactive disclosure significantly more favorably than those they learn about from news coverage. Send the on-the-record media statement simultaneously, not after. The reactivation checklist must include: knowledge base currency controls, temperature parameter lock, coverage-claim boundary rules, surge-condition scope reduction protocol, and 5% output sampling with 20% during catastrophe events.",
      },
    ],
    commonTraps: [
      "Accepting a system-prompt patch as primary containment — it cannot fix a stale knowledge base or an auto-scaled temperature parameter operating at 0.9.",
      "Issuing claim denials to any of the 183 policyholders who took documented financial action before legal review of estoppel exposure.",
      "Treating the TRAIGA §306 AI-disclosure failure as part of the coverage dispute rather than a standalone regulatory violation.",
      "Notifying TDI by email rather than a proactive phone call before the media story breaks.",
    ],
  },

  "cross-jurisdiction-09": {
    coreChallenge:
      "Navigating genuinely conflicting legal advice from two outside counsel teams (one wrong, one right), correctly identifying the four specific gaps where Texas TRAIGA compliance is insufficient for Colorado SB 24-205, and designing a multi-state AI governance architecture that scales to 11 additional states with pending AI legislation — not just the two in front of you.",
    targetEndState:
      "TexScore suspended for Colorado operations, mandatory Colorado AG adverse-algorithmic-discrimination report filed, Ms. Sandoval's appeal processed under a manually constructed process, CDI response acknowledging the gaps (not arguing equivalence), and a highest-common-denominator compliance architecture recommended to the Board.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Reject Texas counsel's position that TRAIGA 'substantially satisfies' SB 24-205 — this is factually incorrect on four specific points. Conceding gaps proactively to CDI is better for the regulatory relationship than arguing equivalence and losing. When the bias finding arrives (0.62 adverse impact ratio), recognize that the Colorado AG reporting obligation for adverse algorithmic discrimination is mandatory and time-limited. The M&A due diligence failure is an internal accountability finding — who was responsible for actioning the 'review recommended post-close' note?",
      },
      {
        domain: "MAP",
        guidance:
          "Identify the four specific gaps between TRAIGA and SB 24-205: (1) consumer appeal mechanism — SB 24-205 requires one, TRAIGA does not have an equivalent explicit provision; (2) annual reassessment cadence — SB 24-205 mandates annual, TRAIGA triggers on material changes only; (3) developer documentation obligations — SB 24-205 imposes obligations on AI developers, TRAIGA focuses on deployers; (4) adverse algorithmic discrimination reporting to the AG — no TRAIGA equivalent. All four are specific, material, and not bridgeable by analogy.",
      },
      {
        domain: "MEASURE",
        guidance:
          "When the bias analysis reveals a 0.62 adverse impact ratio for Colorado majority-minority ZIP code clusters: (1) this is below the 0.8 threshold (EEOC 4/5ths rule) — it triggers immediate suspension of TexScore for Colorado operations; (2) it triggers mandatory CO AG reporting under SB 24-205; (3) it triggers Texas TRAIGA §305 TDI notification simultaneously. Both must happen in parallel. The adverse impact ratio applies to output — not intent. It doesn't matter that TexScore was never validated for Colorado demographics. The obligation is to the outcome.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Recommend the highest-common-denominator compliance architecture to the CCO: implement the most stringent requirement across all applicable jurisdictions universally. With 11 states introducing AI legislation and Meridian Life operating in 49 states, state-by-state minimum compliance is not operationally sustainable. The appeal mechanism, annual reassessment, and developer documentation requirements are the operational additions beyond TRAIGA. The M&A AI due diligence process must be updated: AI law compliance assessment as a condition-precedent to close for any acquisition involving AI systems deployed outside Texas.",
      },
    ],
    commonTraps: [
      "Accepting Texas counsel's position that TRAIGA substantially satisfies SB 24-205 — this is factually wrong on the appeal mechanism alone.",
      "Treating the Colorado investigation and the Texas TDI inquiry as the same track — they have different regulators, different obligations, and different reporting timelines.",
      "Continuing to use TexScore for Colorado underwriting operations after the 0.62 adverse impact ratio finding is confirmed.",
      "Recommending state-by-state minimum compliance architecture without accounting for the 11 additional states with pending AI legislation.",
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