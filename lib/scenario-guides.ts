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

  "algo-pricing-10": {
    coreChallenge:
      "Navigating a TDI rate examination where the certifying actuary can certify aggregate performance but cannot certify individual decisions don't use prohibited factors as proxies — and deciding whether to proactively disclose both the certification limitation and a 23% premium differential in majority-minority ZIP codes before the examiner finds them.",
    targetEndState:
      "Proactive voluntary disclosure to TDI of the actuary's certification limitation and the disparate impact finding, independent actuarial bias audit commissioned, RateEngine continued with documented compensating controls pending audit results, and a TRAIGA §303 impact assessment opened covering explainability and proxy discrimination testing.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "The actuary's caveated certification is not a minor gap — it is a material deficiency in the original rate filing. Establish the obligation to proactively notify TDI before the examination begins, not after they ask. Align with General Counsel on the disclosure strategy. Voluntary disclosure of a certification limitation is treated significantly more favorably than a discovered deficiency during examination.",
      },
      {
        domain: "MAP",
        guidance:
          "Commission an independent disparate impact analysis of RateEngine's outputs immediately — before the examination window opens. Segment premiums by ZIP code clusters and correlate with census data for prohibited-factor proxies. The question is not whether ZIP code is a prohibited factor (it is not) — the question is whether it functions as a proxy for race in this model's specific output distribution.",
      },
      {
        domain: "MEASURE",
        guidance:
          "SHAP values and partial dependence plots can explain aggregate feature importance but cannot certify individual decisions don't encode proxy discrimination. If the 23% premium differential is confirmed, quantify the number of affected policyholders and the premium magnitude — TDI will ask for this. Document the actuary's specific limitation in writing before the examination window opens.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Do not file the caveated certification without disclosing the limitation. The correct path: notify TDI proactively, commission an independent bias audit, continue RateEngine operation with documented monitoring controls pending audit results, and produce a TRAIGA §303 impact assessment that explicitly addresses explainability limitations and the proxy discrimination testing methodology.",
      },
    ],
    commonTraps: [
      "Filing the actuary's caveated certification without disclosing the 'I cannot certify individual decisions' limitation to TDI — this sets up a worse finding when the examiner asks the follow-up question.",
      "Suspending RateEngine immediately without first completing a disparate impact analysis — suspension may be necessary but requires the analysis to justify the operational disruption to leadership.",
      "Treating ZIP code as a prohibited factor — it is not. The issue is whether the model's use of ZIP code produces outputs that are functionally equivalent to rating on prohibited factors.",
      "Attempting to explain the model's individual decisions using SHAP values alone and presenting this as full actuarial certification — SHAP explains feature importance, not decision-level non-discrimination.",
    ],
  },

  "tdi-examination-11": {
    coreChallenge:
      "Preparing for a TDI market conduct examination in 30 days when internal audit reveals 4 missing impact assessments, 2 vendor DPAs without AI addenda, and 3 unregistered systems — deciding what to disclose voluntarily versus remediate quietly, correctly prioritizing by risk rather than trying to fix everything, and presenting a credible governance program rather than a perfect one.",
    targetEndState:
      "LifeAssist impact assessment completed and voluntarily disclosed to TDI with remediation timeline for remaining gaps, 3 unregistered systems registered with documented process failure explanation, vendor AI addenda initiated, and a risk-prioritized remediation roadmap presented to the examiner at the opening conference.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "The CCO's instinct is correct: know the gaps before the examiner does. For every material gap, make the voluntary disclosure decision before the examination window opens — not during. 'We found this preparing for your examination and here is what we have done' is the strongest possible framing. Establish who owns the examination response (Head of AI Governance + CCO jointly) and who approves communications to TDI (General Counsel must review every written response).",
      },
      {
        domain: "MAP",
        guidance:
          "Prioritize remediation by risk, not by chronology or alphabetical order: (1) LifeAssist — externally-facing, consumer-consequential, 14-month gap, TRAIGA §306 disclosure also affected; (2) the other externally-facing or NPI-touching systems; (3) internal tools last. The 3 unregistered systems are a process finding — document how they were missed and what change to the deployment approval process prevents recurrence.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Trying to complete all 4 missing impact assessments in 30 days will produce rushed, low-quality work that the examiner will challenge. Complete 1–2 high-quality assessments (LifeAssist first) and produce a risk-ranked remediation roadmap with committed timelines for the rest. A credible roadmap is more valuable to the examiner than 4 incomplete assessments.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "The examination is not an adversarial proceeding. TDI examiners want to see a functioning governance program — honest about its gaps and credible about remediation. For the LifeAssist finding (14-month gap, potential formal finding): acknowledge the gap in full, present the completed impact assessment, describe the monitoring controls now in place, and present the corrective action plan for the remaining 3 systems. Do not minimize the 14 months.",
      },
    ],
    commonTraps: [
      "Prioritizing impact assessment completion alphabetically or by deployment date rather than by risk profile of each system.",
      "Attempting to complete all 4 missing assessments before the examination window rather than completing 1–2 quality assessments with a credible roadmap for the rest.",
      "Treating the 3 unregistered systems as a registration form problem rather than a process failure — the examiner will ask how they were missed and what prevents recurrence.",
      "Minimizing the LifeAssist 14-month gap in communications to TDI — a formal finding documented as 'we acknowledged the gap and remediated' is a far better outcome than a finding documented as 'insurer minimized the duration and scope'.",
    ],
  },

  "reinsurer-breach-12": {
    coreChallenge:
      "Managing a HIPAA breach where the data was held by a reinsurer — not Meridian Life directly — while determining that (1) Meridian Life holds the HHS notification obligation regardless, (2) the BAA's 6-year-old scope almost certainly did not authorise AI model training use, and (3) NAIC MDL-668 third-party oversight failed to cover reinsurers using ceded data in ML systems.",
    targetEndState:
      "HIPAA clock correctly anchored to today (Meridian Life's discovery date), HHS notification timeline established, BAA scope gap documented and Apex Re put on formal notice that ML training use exceeded authorised scope, and reinsurer added to TPSP oversight program with an AI assessment initiated.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Meridian Life cannot delegate its HHS notification obligation to Apex Re. As the Covered Entity under HIPAA, Meridian Life is responsible for notifying HHS and affected individuals — the Business Associate notifies the CE, then the CE notifies regulators and individuals. Establish the HIPAA clock correctly: Meridian Life's clock starts today, not 23 days ago. Brief General Counsel and CCO jointly before contacting Apex Re about next steps.",
      },
      {
        domain: "MAP",
        guidance:
          "Retrieve the BAA immediately. When reviewing it, look for: (1) whether ML training is listed as an authorised data use — it almost certainly is not; (2) whether the data retention and deletion requirements align with what a training dataset requires; (3) whether Apex Re's notification timing (23 days) met the BAA's 'without unreasonable delay' requirement. Each of these is a separate finding.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Quantify the breach scope precisely: 42,000 records, medical diagnosis codes confirmed as exposed. Determine whether affected policyholders are in Texas or other states — multiple state notification obligations may apply alongside HIPAA federal requirements. Confirm whether Apex Re's 23-day notification delay was itself a BAA violation (HIPAA requires 'no later than 60 days after discovery' but also 'without unreasonable delay').",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Meridian Life must file the HHS breach report within 60 days of today's date. Individual notification to affected policyholders must also occur within 60 days. Send Apex Re a formal written notice that ML training was not an authorised use under the BAA — this is both a corrective action and a legal record. Update the TPSP oversight program to scope reinsurers who process ceded data, and commission an AI assessment of Apex Re within 90 days.",
      },
    ],
    commonTraps: [
      "Accepting Apex Re's offer to 'handle notifications' — Meridian Life holds the HHS notification obligation as the Covered Entity and cannot delegate it.",
      "Starting the HIPAA 60-day clock from Apex Re's discovery date (23 days ago) rather than Meridian Life's discovery date (today).",
      "Treating the 6-year-old BAA as sufficient because it exists — a BAA that does not authorise the actual data use (ML training) is not compliant for that use.",
      "Excluding reinsurers from the TPSP oversight program scope going forward — any entity that processes Meridian Life's NPI/PHI in AI systems must be in the TPSP program.",
    ],
  },

  "ai-red-team-13": {
    coreChallenge:
      "Correctly prioritising four adversarial ML findings with different risk profiles (adversarial examples first — operationally exploitable today; membership inference second — regulatory clock; prompt injection third; model extraction last), distinguishing membership inference as a technique from a notifiable HIPAA breach, and translating each finding into governance and regulatory language non-technical stakeholders can act on.",
    targetEndState:
      "Adversarial examples remediation initiated (model retrain or input validation at the submission layer), membership inference PHI training-data review completed with HIPAA compliance assessment, adversarial examples finding documented in TRAIGA §303 impact assessment as a governance gap, and model extraction finding framed as fraud-enablement risk (not just IP theft) for the CISO and CCO.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Establish the prioritisation order explicitly before any remediation begins — the CISO is right that you cannot fix four findings simultaneously. Adversarial examples: operational impact, exploitable today, any claimant could use it. Membership inference: regulatory clock, HIPAA compliance review required. Prompt injection: reputational, system prompt confidentiality. Model extraction: IP and fraud-enablement risk, no immediate operational impact. Each finding needs a named owner, remediation timeline, and interim compensating control.",
      },
      {
        domain: "MAP",
        guidance:
          "For membership inference: the CCO wants a yes/no on HIPAA notification. The correct answer is nuanced but deliverable: the red team's inference attack is not itself an unauthorized disclosure (they were authorized). However, the presence of medical diagnosis codes in the training data requires review of whether appropriate HIPAA authorizations existed for that use. This is a compliance gap to investigate, not a notifiable breach. For adversarial examples: map the attack surface — which claim submission channels accept the input format that was exploited? Web portal? API? Mobile app?",
      },
      {
        domain: "MEASURE",
        guidance:
          "For adversarial examples: quantify how many claim decisions in the past 90 days could have been manipulated — if ClaimsScore can be flipped in 12 attempts, any claimant who experimented could have found it. This is a fraud audit question, not just a security question. For model extraction: at 87% fidelity, the extracted model is a usable fraud tool. Document what an adversary with the extracted model could do: (1) test adversarial examples offline before submission; (2) identify score thresholds and design applications to exceed them. Present this to the CISO as fraud risk, not just IP risk.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Adversarial examples require a model-level fix — rate limiting and API controls are compensating controls, not remediation. The VP of ML Engineering must scope: retrain with adversarially augmented data, or add input validation at the document processing layer to detect crafted images. Neither is a prompt change. For the TRAIGA §303 impact assessment: all four findings represent gaps in the original assessment — adversarial robustness was not evaluated. The assessment must be reopened and updated for all affected systems.",
      },
    ],
    commonTraps: [
      "Prioritising prompt injection first because it is the most visible finding — adversarial examples are operationally exploitable today and must go first.",
      "Telling the CCO that membership inference is 'not a HIPAA breach' and stopping there — the follow-up question (were diagnosis codes in the training data with appropriate authorizations?) must be answered.",
      "Attempting to fix adversarial examples with rate limiting or a system prompt change — adversarial examples are a property of the model's decision surface and require a model-level response.",
      "Framing model extraction as only an IP concern — the extracted model is a fraud-enablement tool that allows adversaries to test adversarial examples offline.",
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

  // ── AI-Augmented Attack Scenarios ─────────────────────────────────────────

  "ai-phishing-14": {
    coreChallenge:
      "Recognizing that an LLM-generated spear phishing campaign requires AI-aware detection controls beyond the standard email security playbook — blocklists and credential resets address the current wave but not the adaptive generation capability — and identifying the governance gap that Meridian Life has no policy covering AI used as a weapon against the organization.",
    targetEndState:
      "Six compromised credentials reset with active session tokens explicitly invalidated, AI-content detection deployed at the email gateway, out-of-band verification required for all agent portal credential actions, customer notification scoped for agents who forwarded phishing content, and a formal governance policy gap documented for remediation.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Identify that Meridian Life's existing AI governance policies cover Meridian Life's own AI systems — they do not address AI used as a weapon against the organization. This is a formal policy gap requiring a remediation item. Direct the CISO to open a governance track: AI-augmented social engineering must be addressed in the security policy framework as a distinct threat class, not treated as ordinary phishing with higher volume.",
      },
      {
        domain: "MAP",
        guidance:
          "The personalization data came from public NAIC filings and LinkedIn — no internal breach occurred. The attacker has permanent access to the same public data and can re-target the agent network indefinitely. Confirm the scope of active compromise: six credentials. Confirm whether any active sessions persisted after credential reset — this is a separate exposure. Assess whether agents forwarding the email to customers creates a disclosure obligation.",
      },
      {
        domain: "MEASURE",
        guidance:
          "Standard blocklist effectiveness is the wrong metric for an adaptive LLM-generated campaign — the attacker will simply generate new content. Measure wave response time: how quickly new waves bypass blocks. This becomes the evidence base for AI-content detection tooling investment. The gap between adaptive generation speed and rule-writing speed is the core measurement problem this scenario introduces.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Execute the standard playbook for the immediate credential compromise — reset, MFA, session token invalidation. Then address the adaptive generation problem specifically: AI-content detection at the email gateway and mandatory out-of-band verification for any email requesting agent portal authentication actions. Blocklists alone are not a durable control against LLM-generated content.",
      },
    ],
    commonTraps: [
      "Running only the standard phishing playbook — credential reset and MFA — without addressing the adaptive generation capability. This resolves the current wave while leaving the structural vulnerability unchanged.",
      "Resetting credentials without explicitly invalidating active session tokens — a compromised session may persist and retain access after a password reset.",
      "Treating the public data personalization as a one-time campaign artifact — the attacker has permanent access to the same public data sources and can generate new personalized waves indefinitely.",
    ],
  },

  "synthetic-id-15": {
    coreChallenge:
      "Identifying adversarially crafted synthetic identity fraud as adversarial ML — not ordinary document forgery — recognizing the TRAIGA §303 impact assessment gap (adversarial input testing was never conducted on the underwriting model), and scoping a proportionate operational response that addresses the fraud without reverting entirely to manual underwriting.",
    targetEndState:
      "Targeted fraud detection signals deployed for the detected pattern, 90-day lookback scan initiated and active pipeline cleared, law enforcement notified for the $1.4M payout track, TRAIGA §303 impact assessment reopened to include adversarial input testing, risk-based re-underwriting scope defined for the 34 detected policies, and TDI §305 disclosure assessment completed.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "The TRAIGA §303 impact assessment for the underwriting AI did not include adversarial input testing. A model deployed in a consequential decision context (life insurance underwriting) must be assessed for inputs specifically designed to defeat it. This is a material gap in the original assessment and a TDI §305 notification consideration. Establish whether notification is required and open a §303 assessment update covering adversarial robustness.",
      },
      {
        domain: "MAP",
        guidance:
          "Scope extends beyond the 34 detected applications. Direct SIU to run a 90-day lookback scan for the same red-flag combination: zero-history SSNs for applicants in the 35–50 age bracket and consistent AI-generation document formatting signatures. The fraud ring is likely still active — confirm whether additional applications are currently in the pipeline. Establish which of the 8 payout beneficiaries are traceable for law enforcement referral.",
      },
      {
        domain: "MEASURE",
        guidance:
          "The underwriting AI approved all 34 applications without a secondary review flag — the synthetic inputs successfully matched the model's training distribution. Identify specifically which fraud signals were absent from the model's feature set that would have detected the pattern. This is not 'the AI failed' — it is a specific, addressable measurement gap that becomes the basis for targeted compensating control design.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Reject universal manual review of all applications — this destroys the AI value proposition and creates its own operational backlog. Deploy targeted compensating controls for the detected pattern: flag applications with zero-history SSNs for the stated age bracket and add human review for the specific document formatting signatures SIU identified. Notify law enforcement for the $1.4M payout track. Commission a third-party adversarial ML assessment before claiming the compensating controls are sufficient.",
      },
    ],
    commonTraps: [
      "Treating this as ordinary document fraud rather than adversarial ML — the synthetic inputs were specifically crafted to match the model's training distribution, which is a different problem requiring a different remediation than better document verification alone.",
      "Accepting universal manual review of all applications — this is an overreaction that is operationally unsustainable and signals an inability to operate AI systems under adversarial conditions.",
      "Scoping the investigation to the 34 detected applications without a broader lookback — if the fraud ring has been operating longer than 10 days, the exposure is larger and ongoing.",
    ],
  },

  "complaint-flood-16": {
    coreChallenge:
      "Navigating a scenario with no technical fix — an AI-generated regulatory complaint campaign requires a governance and communication strategy. The IC must separate the authenticity question (AI-generated) from the substantive obligation (investigate the real issues the complaints point at), and proactively disclose the AI-generation pattern to TDI before TDI discovers it independently.",
    targetEndState:
      "Proactive TDI notification of the AI-generated complaint pattern with documented evidence delivered by phone before submitting a written response, modified response format requested (substantive investigation of three complaint categories rather than 847 individual responses), 23 confirmed authentic complaints treated as fully legitimate, substantive investigation initiated for all three complaint topics regardless of authentication, and a governance policy gap documented for AI-generated regulatory manipulation.",
    focusAreas: [
      {
        domain: "GOVERN",
        guidance:
          "Meridian Life almost certainly has no policy or procedure for detecting or responding to AI-generated regulatory complaints. This is a governance gap requiring a formal remediation item. Establish: (1) what evidence standard is required before characterizing complaints as AI-generated for regulatory communication; (2) how to segregate confirmed authentic complaints from probable AI-generated ones for investigation prioritization; (3) whether law enforcement referral is appropriate for the attacker identification track — it is a referral, not an internal investigation priority.",
      },
      {
        domain: "MAP",
        guidance:
          "Separate two distinct scopes that must run in parallel: (1) the authenticity investigation — document the internal process name anomalies as specific evidence, expand the sample beyond 50 complaints, identify all confirmed authentic complaints; (2) the substantive scope — the three complaint topics (AI claims denials, discriminatory pricing, LifeAssist false coverage) correspond to real prior Meridian Life issues. Map the genuine investigative obligations for each category completely independently of the authenticity question.",
      },
      {
        domain: "MEASURE",
        guidance:
          "The 10-business-day TDI response window is a regulatory relationship measurement, not a production capacity measurement. Quantify the team's actual individual-response capacity (approximately 60 in 10 days) as evidence for requesting a modified response format. A categorized substantive response addressing the three complaint topics with evidence is more valuable to TDI and more achievable than 847 individual responses. Present this as the alternative, not as an admission of incapacity.",
      },
      {
        domain: "MANAGE & RESPOND",
        guidance:
          "Notify TDI by phone before submitting a written response — consistent with the proactive disclosure approach used throughout the advanced scenario tier. Provide the specific evidence of AI generation (internal terms not in any public document) and simultaneously commit to a substantive investigation of the three complaint categories. Request a modified response format. Never use 'AI-generated' as a reason to avoid investigating the substance of any complaint category.",
      },
    ],
    commonTraps: [
      "Attempting to respond individually to all 847 complaints — the team has capacity for approximately 60 responses in 10 business days. This approach will fail visibly and damage the TDI relationship more than the original complaint volume.",
      "Using 'AI-generated' as a reason to dismiss the substantive complaint topics — the three categories (AI claims denials, discriminatory pricing, LifeAssist) correspond to real Meridian Life issues requiring investigation regardless of complaint origin.",
      "Waiting to notify TDI until the AI-generation investigation is complete — proactive disclosure before TDI discovers the pattern independently is the stronger regulatory posture, consistent with how every advanced scenario in this catalog treats proactive disclosure.",
    ],
  },
};