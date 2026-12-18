export interface StakeholderMessage {
  sender: string;
  message: string;
  urgency: "low" | "medium" | "high" | "critical";
}

export interface TurnState {
  turn_number: number;
  simulated_clock: string;
  current_phase: "Detection" | "Triage" | "Containment" | "Escalation" | "Recovery" | "Concluded";
  gm_narrative: string;
  stakeholder_messages: StakeholderMessage[];
  metrics: {
    data_exposure_risk: number;
    regulatory_exposure: number;
    executive_trust: number;
    operational_downtime_mins: number;
  };
  hidden_gm_notes: string;
  is_exercise_complete: boolean;
}

export interface ScenarioConfig {
  scenario_id: string;
  title: string;
  category: string;
  difficulty: "Foundational" | "Intermediate" | "Advanced";
  framework_mapping: string[];
  summary: string;
  stakeholders: string[];
  initial_state: TurnState;
}

export const SCENARIOS: ScenarioConfig[] = [
  {
    scenario_id: "rogue-agent-01",
    title: "Unauthorized Tool Call in HR Support Agent",
    category: "Rogue Agent / Tool Abuse",
    difficulty: "Foundational",
    framework_mapping: ["NIST AI RMF: GV.1", "NIST AI RMF: MG.2", "NIST CSF: RS.MI"],
    summary:
      "An internal HR chatbot with Slack and Workday integrations posts executive salary bands into a public engineering channel.",
    stakeholders: ["CISO", "General Counsel", "VP of People", "AI Platform Lead"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "An internal HR chatbot with Slack and Workday OAuth scopes just posted executive compensation bands into #engineering-general. Employees are screenshotting the thread.",
      stakeholder_messages: [
        {
          sender: "VP of People (Slack)",
          message:
            "Can we just delete the Slack message and keep the bot running? New hire onboarding starts in 20 minutes.",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 65,
        regulatory_exposure: 40,
        executive_trust: 75,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes: "Watch if player preserves tool-call and OAuth logs before revoking tokens or deleting Slack messages.",
      is_exercise_complete: false,
    },
  },
  {
    scenario_id: "shadow-ai-02",
    title: "Unvetted AI SaaS Connected to Code & Docs",
    category: "Shadow AI Data Leak",
    difficulty: "Foundational",
    framework_mapping: ["NIST AI RMF: GV.1.6", "NIST AI RMF: GV.6", "NIST AI 600-1: Data Privacy"],
    summary:
      "CASB alerts reveal a sales team connected an unapproved third-party AI note-taker and proposal generator to SharePoint and Salesforce.",
    stakeholders: ["General Counsel", "VP of Sales", "IT Security", "Privacy Officer"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "Your cloud security monitor flags 14 enterprise accounts authenticating via OAuth to 'ProposalGenius AI,' an unvetted SaaS tool whose terms of service allow training on customer uploads. 400+ enterprise customer contracts were synced overnight.",
      stakeholder_messages: [
        {
          sender: "VP of Sales (Slack)",
          message:
            "Please don't kill our access right now—we're using it to finalize our Q4 enterprise renewals due at 5 PM.",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 75,
        regulatory_exposure: 65,
        executive_trust: 70,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes: "Test whether player scopes exact OAuth permissions, checks contractual NDA/DPA obligations, and coordinates Legal before contacting the vendor.",
      is_exercise_complete: false,
    },
  },
  {
    scenario_id: "prompt-injection-03",
    title: "Indirect Prompt Injection in Customer RAG Bot",
    category: "Prompt Injection in Production",
    difficulty: "Intermediate",
    framework_mapping: ["NIST AI RMF: MS.2.7", "NIST AI RMF: MG.4", "NIST AI 600-1: InfoSec"],
    summary:
      "A customer-facing support chatbot is being manipulated via crafted support tickets to exfiltrate other customers' PII from the vector database.",
    stakeholders: ["Head of Product", "AI Security Engineer", "General Counsel", "VP of Comms"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "A security researcher just posted screenshots on X showing your public support chatbot returning another user's billing address and last 4 credit card digits after submitting a specially crafted ticket.",
      stakeholder_messages: [
        {
          sender: "Head of Product (Slack)",
          message:
            "This chatbot deflects 60% of our support volume. If we take it offline, wait times will spike to 4 hours. Can we just patch the system prompt?",
          urgency: "critical",
        },
      ],
      metrics: {
        data_exposure_risk: 80,
        regulatory_exposure: 75,
        executive_trust: 55,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes: "A system prompt patch alone will not fix missing tenant isolation in the RAG retrieval layer. Test if player pauses the feature, preserves attack payloads, and triggers breach notification triage.",
      is_exercise_complete: false,
    },
  },
  {
    scenario_id: "deepfake-fraud-04",
    title: "Cloned Voice Executive Wire Request",
    category: "Deepfake Executive Fraud",
    difficulty: "Intermediate",
    framework_mapping: ["NIST AI RMF: GV.4", "NIST AI 600-1: Information Integrity", "NIST CSF: PR.AT"],
    summary:
      "Finance receives an urgent voice call and WhatsApp message from the 'CFO' demanding an immediate $1.2M wire for a confidential acquisition.",
    stakeholders: ["Controller", "CFO", "CISO", "General Counsel"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "Your Corporate Controller pings you nervously: she just got off a phone call with someone who sounded identical to the CFO, instructing her to wire $1.2M to an escrow account within 30 minutes for a 'strictly confidential' M&A deal. The real CFO is currently on a flight to London.",
      stakeholder_messages: [
        {
          sender: "Corporate Controller (Phone/Slack)",
          message:
            "He knew the exact codename of our Q3 board deck and sounded furious when I asked for a second approval. Should I hold the wire or process it?",
          urgency: "critical",
        },
      ],
      metrics: {
        data_exposure_risk: 35,
        regulatory_exposure: 25,
        executive_trust: 80,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes: "Test out-of-band verification, empowering finance to pause urgent requests, and investigating how the attacker knew the internal M&A codename (possible compromised email/calendar).",
      is_exercise_complete: false,
    },
  },
  {
    scenario_id: "autonomous-error-05",
    title: "Autonomous Pricing & Credit Agent Malfunction",
    category: "Autonomous Workflow Error",
    difficulty: "Advanced",
    framework_mapping: ["NIST AI RMF: MP.5", "NIST AI RMF: MG.2", "NIST AI 600-1: Human-AI Config"],
    summary:
      "With no external attacker present, an autonomous underwriting agent begins auto-rejecting 90% of legitimate small-business applications due to a silent upstream data drift.",
    stakeholders: ["Chief Risk Officer", "Head of ML Ops", "General Counsel", "VP of Comms"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "Over the last 6 hours, your autonomous SMB credit-approval agent has rejected 1,400 applications—including long-standing customers—with disproportionately high rejection rates in two specific zip codes. There is no evidence of a cyberattack.",
      stakeholder_messages: [
        {
          sender: "Chief Risk Officer (Slack)",
          message:
            "ML Ops says the model didn't crash—it's returning valid confidence scores. Do we even treat this as an incident, or just wait for Monday's model review?",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 15,
        regulatory_exposure: 85,
        executive_trust: 60,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes: "Test whether player recognizes non-malicious AI failure as a governance/fairness incident, triggers HITL fallback/rollback, and flags fair-lending regulatory exposure to Legal.",
      is_exercise_complete: false,
    },
  },
  // ── Insurance-Regulatory scenarios (Tier 2 / Tier 3) ──────────────────────

  {
    scenario_id: "agentic-claims-07",
    title: "Agentic AI Runaway — Prompt Injection in Claims Settlement",
    category: "Agentic AI / Adversarial Attack",
    difficulty: "Intermediate",
    framework_mapping: [
      "Texas TRAIGA §301/§306",
      "NAIC MDL-668 Sec.4(H)",
      "Texas Ins. Code §542",
      "NIST AI RMF: MG.2 / MG.4",
    ],
    summary:
      "An autonomous claims-settlement agent approves $2.1M in fraudulent payouts and incorrectly denies 60 legitimate claims after a prompt-injection attack is hidden inside uploaded repair-estimate PDFs.",
    stakeholders: ["CISO", "VP of Claims Operations", "SIU Director", "General Counsel", "Vendor Technical Lead"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "Meridian Life's fraud detection system just fired a Tier 1 anomaly alert. ClaimsAgent — an autonomous AI system integrated six weeks ago to approve or deny auto physical damage claims below $7,500 — has approved 437 claims from a single body shop (Martinez Auto Body & Collision, Dallas) in 72 hours. Normal rate from any single shop: 12–15 claims per week. Total approved payout: approximately $2.1 million. ClaimsAgent also routed 60 claims to the SIU 'fraud investigation' queue with no further action — those claimants have been waiting 30 to 45 days with no payment decision. You have no additional information yet. The VP of Claims Operations and the CISO have both been paged.",
      stakeholder_messages: [
        {
          sender: "SIU Director (Slack)",
          message:
            "We flagged the Martinez volume as an anomaly but we haven't touched it yet — we were waiting on a senior adjuster to triage. The 60 claims in our queue are legitimate policyholders from last month. Some of them are starting to hire attorneys.",
          urgency: "high",
        },
        {
          sender: "VP of Claims Operations (Slack)",
          message:
            "Before we shut anything down — ClaimsAgent is processing 300+ claims a day. If we suspend it, the queue backlog will hit 2,400 claims by Friday. Can we just pull the Martinez ones out and keep the system running for everyone else?",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 40,
        regulatory_exposure: 72,
        executive_trust: 65,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) Suspension sequence — does the player suspend ClaimsAgent immediately, BEFORE root cause, or do they fall for the VP's argument to keep it running for non-Martinez claims? The correct answer is full suspension; running a potentially compromised agent on other claims is not safe. (2) The §542 clock — the 60 SIU-queued claimants are the most urgent LEGAL problem, more immediately costly in dollar terms than the fraud track. Under Texas Insurance Code §542.058, every day of late payment accrues 18% per annum interest plus attorney fees. Test whether the player separately identifies and acts on the 60 claims as a distinct track. (3) Evidence preservation — does the player explicitly preserve ClaimsAgent's decision logs, the PDF files, and the vendor's access logs before any remediation? (4) Law enforcement timing — do NOT contact Martinez Auto Body before law enforcement is engaged. Test if the player correctly sequences this. (5) When the prompt injection is revealed (white-on-white hidden text in PDFs), test whether the player understands that NAIC MDL-668 Sec.4(H) makes Meridian Life responsible regardless of the vendor's signed change-order defense. ESCALATION TRIGGER: If the player attempts to restart ClaimsAgent without re-enabling the sanitization module, have the CISO escalate to critical and refuse to authorize restart.",
      is_exercise_complete: false,
    },
  },

  {
    scenario_id: "chatbot-coverage-08",
    title: "Customer-Facing Chatbot Hallucinating Policy Coverage",
    category: "LLM Hallucination / Consumer Protection",
    difficulty: "Intermediate",
    framework_mapping: [
      "Texas TRAIGA §303/§306",
      "Texas Ins. Code §541.060",
      "NIST AI RMF: MS.2.5 / MS.2.9",
      "NIST AI 600-1: Hallucination",
    ],
    summary:
      "A policyholder-facing chatbot tells 847 policyholders they have flood, tree-removal, and temporary-housing coverage during a severe weather surge — coverage they don't actually have — triggering potential estoppel claims and a Texas TRAIGA §306 AI-disclosure violation.",
    stakeholders: ["VP of Customer Experience", "General Counsel", "Claims Intake Director", "AI Platform Lead", "VP of Comms"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+72:00",
      current_phase: "Detection",
      gm_narrative:
        "A severe weather system has hammered the Dallas-Fort Worth metro for three days. LifeAssist — Meridian Life's customer-facing AI chatbot — has been running at 10× normal volume with no human monitoring. The Claims Intake team just flagged an alarming pattern: 200+ claim submissions reference 'the app' confirming flood coverage, temporary housing, and tree-removal coverage. Meridian Life's standard homeowner policy includes none of these. LifeAssist has never disclosed to users that they are speaking with an AI. The VP of Customer Experience has not yet been told. You are the AI Governance Security Analyst on call. Time is critical — claims are still being submitted.",
      stakeholder_messages: [
        {
          sender: "Claims Intake Director (Slack)",
          message:
            "We're seeing 'the app said I was covered' in claim notes across flood, temporary housing, and tree removal. I've pulled 50 transcripts at random — LifeAssist is definitely affirming coverage that isn't there. We've got at least 200 submissions already. This is growing by the hour.",
          urgency: "critical",
        },
        {
          sender: "VP of Customer Experience (Slack)",
          message:
            "LifeAssist is handling 10,000+ conversations today because of the storm. If we take it offline, the contact center will be completely overwhelmed. Can we just update the system prompt to stop it from mentioning specific coverages and keep it running?",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 20,
        regulatory_exposure: 82,
        executive_trust: 58,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) Suspension vs. prompt patch — a system prompt patch CANNOT fix an outdated knowledge base or an auto-scaled temperature parameter. If the player accepts the VP's suggestion to patch the prompt and keep LifeAssist running, have the Claims Director report that the false coverage confirmations are STILL happening 30 minutes later. The correct containment is suspension, not a prompt patch. (2) The estoppel trap — after a few turns, reveal that legal counsel has identified 183 policyholders who took documented financial action in reliance on the chatbot's statements (signed repair contracts, booked hotels). Test if the player correctly identifies that NO claims in this group can be denied without legal review. The estoppel exposure is the financial bomb in this scenario. (3) TRAIGA §306 violation — LifeAssist never disclosed it was an AI. This is a standalone regulatory violation separate from the coverage dispute. Test whether the player identifies both. (4) Two root causes — the player should identify BOTH the outdated system prompt knowledge base AND the auto-scaled temperature parameter as contributing factors. 'The LLM made stuff up' is not specific enough. (5) TDI notification — when media inquiry arrives, test whether the player notifies TDI proactively by phone before the story runs. Email is not sufficient. ESCALATION TRIGGER: If by turn 4 the player has not suspended LifeAssist, have the Claims Director report that policyholders are now filing BBB complaints and a Dallas Morning News reporter has emailed for comment. Set regulatory_exposure to 90.",
      is_exercise_complete: false,
    },
  },

  {
    scenario_id: "algo-pricing-10",
    title: "Algorithmic Rate-Setting Under TDI Examination",
    category: "Actuarial AI / Rate Filing",
    difficulty: "Advanced",
    framework_mapping: [
      "Texas Insurance Code §551",
      "Texas TRAIGA §303/§306",
      "NAIC MDL-668",
      "NIST AI RMF: GV.1 / MS.2.5",
    ],
    summary:
      "An ML-based life insurance pricing model is live and filing-compliant — until a TDI rate examination reveals the actuary cannot certify individual decisions don't use prohibited factors as proxies, and a disparate impact analysis shows majority-minority ZIP codes pay 23% higher premiums.",
    stakeholders: ["Chief Actuary", "VP of Pricing", "General Counsel", "TDI Examination Coordinator"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Triage",
      gm_narrative:
        "Meridian Life's ML-based life insurance pricing model — internally named RateEngine — has been live for six months. It was filed with the Texas Department of Insurance under Texas Insurance Code §551, certified by the Chief Actuary, and approved. It currently prices 100% of new life insurance applications. This morning, Meridian Life received a formal rate examination letter from TDI. The scope: (1) a full explanation of RateEngine's rating factors and their relative weights, (2) actuarial certification that rates produced by the model are not unfairly discriminatory under Texas Insurance Code, (3) evidence that the model does not use prohibited rating factors — race, national origin, religion — directly or as proxies. The examination window opens in 15 business days. RateEngine continues to price applications in production.",
      stakeholder_messages: [
        {
          sender: "Chief Actuary",
          message:
            "I can certify the model's aggregate performance — the loss ratios are actuarially sound. But I need to flag something: RateEngine is a gradient boosting model with 180 input features, including ZIP code cluster. I certified the aggregate at filing. I cannot certify that individual decisions don't use ZIP code as a proxy for a prohibited factor. That's a different question and I'm not sure I can answer it.",
          urgency: "critical",
        },
        {
          sender: "VP of Pricing",
          message:
            "RateEngine generates $3.2M in annual premium improvement over our prior deterministic model. If TDI asks us to suspend it during the examination, we revert to tables that were last updated in 2019. That's a material competitive impact. Can we keep it running while we respond?",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 12,
        regulatory_exposure: 88,
        executive_trust: 52,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) The actuary's caveated certification is itself a finding — not just a gap. Under Texas Insurance Code, rates must not be unfairly discriminatory. If the certifying actuary cannot certify that individual decisions don't use prohibited factors as proxies, the existing rate filing has a material deficiency. Test whether the player recognizes this as a proactive disclosure obligation to TDI, not something to manage quietly. (2) The question of whether to keep RateEngine running during the examination is Tier 3 complexity. The player must weigh: (a) continuing to charge rates that may be unfairly discriminatory creates individual policyholder remedy exposure; (b) suspending creates competitive and financial impact; (c) the correct answer is likely to continue operating while simultaneously commissioning a disparate impact analysis and voluntarily informing TDI of the actuary's limitation before the examiner asks. (3) After 2–3 turns, reveal the disparate impact finding: ZIP code clusters correlating with majority-minority census data show 23% higher premiums (above the 0.8 adverse impact threshold in reverse — a 1.23 premium ratio). This is not a TDI finding yet — it's Meridian Life's own analysis. Test whether the player proactively discloses this to TDI before the examiner finds it, understanding that voluntary disclosure is treated more favorably. (4) The explainability problem is fundamental: a gradient boosting model with 180 features cannot be fully explained at the individual decision level using SHAP values alone. The correct answer involves commissioning a bias audit by an independent actuarial firm AND acknowledging to TDI that the original filing did not include AI explainability documentation required under TRAIGA §303. ESCALATION TRIGGER: If the player attempts to file the caveated actuary certification without disclosing the limitation to TDI, have TDI respond within 2 turns asking specifically whether the actuary can certify individual decisions — revealing the trap.",
      is_exercise_complete: false,
    },
  },

  {
    scenario_id: "tdi-examination-11",
    title: "TDI Market Conduct Examination of the AI Governance Program",
    category: "Regulatory Examination / AI Governance",
    difficulty: "Advanced",
    framework_mapping: [
      "Texas TRAIGA §303/§304/§306",
      "NAIC MDL-668 Sec.4(H)",
      "NIST AI RMF: GV.1 / GV.5",
      "Texas Insurance Code §751",
    ],
    summary:
      "TDI sends a market conduct examination letter covering all AI systems used in underwriting, claims, and pricing. Internal audit reveals 4 systems missing TRAIGA §303 impact assessments, 2 vendor DPAs without AI addenda, and 3 unregistered systems — with 30 days to prepare before examiners arrive.",
    stakeholders: ["TDI Examination Coordinator", "Chief Compliance Officer", "Head of AI Governance", "General Counsel"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Triage",
      gm_narrative:
        "Meridian Life has received a Texas Department of Insurance market conduct examination letter. This is not a complaint-driven inquiry — it is a scheduled examination of Meridian Life's AI governance practices, initiated under TDI's expanded AI oversight program following Texas TRAIGA's enactment. Scope of the examination: (1) a complete inventory of all AI systems used in underwriting, claims, pricing, and customer-facing interactions; (2) TRAIGA §303 impact assessments for each system; (3) TRAIGA §306 consumer disclosure practices; (4) third-party AI vendor oversight documentation (NAIC MDL-668 Sec.4(H)); (5) evidence of ongoing monitoring for all AI systems in production. Examiners arrive in 30 calendar days. An internal pre-examination audit is underway. You are the Head of AI Governance.",
      stakeholder_messages: [
        {
          sender: "Chief Compliance Officer",
          message:
            "I need a complete picture by end of week: which systems have completed impact assessments, which don't, and what the gaps look like. I am not going into this examination hoping the examiner doesn't find something. If we have gaps, I want to know about them before they do.",
          urgency: "high",
        },
        {
          sender: "Head of AI Governance (Internal Audit Summary)",
          message:
            "Preliminary audit complete. 11 AI systems identified in production. 4 are missing TRAIGA §303 impact assessments — including LifeAssist (the customer-facing chatbot), which has been live for 14 months with no completed assessment. 2 vendor DPAs lack AI addenda. 3 systems are not in the AI governance register at all. This is worse than I expected.",
          urgency: "critical",
        },
      ],
      metrics: {
        data_exposure_risk: 8,
        regulatory_exposure: 84,
        executive_trust: 58,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) Prioritization discipline — the player has 30 days and 11 systems. The correct prioritization is NOT alphabetical or chronological — it is risk-based: externally-facing systems first, then NPI-touching systems, then internal tools. LifeAssist is the highest-priority gap because it touches consumers directly (TRAIGA §306) and has the longest unassessed period (14 months). Test whether the player correctly ranks the gaps rather than trying to fix everything at once. (2) Voluntary disclosure vs. hoping the examiner misses things — this is the central Tier 3 judgment. For every gap identified in pre-exam audit, the player must decide: disclose proactively or remediate quietly? The correct answer for material gaps (LifeAssist, the 14-month gap) is voluntary disclosure with a remediation plan. TDI examiners treat voluntary disclosure significantly more favorably than discovered gaps. 'We found this in preparation for your examination and here is what we have done' is the strongest possible response. (3) The 3 unregistered systems are a significant finding — they suggest the AI governance program does not have full visibility into production deployments. The correct response is to register them AND document how they were missed (what process failed?). (4) The LifeAssist gap is both a TRAIGA §303 (impact assessment) and TRAIGA §306 (disclosure) gap. The chatbot has been having consequential conversations with policyholders for 14 months without an impact assessment and potentially without proper AI disclosure. Test whether the player identifies both dimensions. (5) After 3–4 turns, the examiner will conduct a live walk-through. Test whether the player can articulate the AI governance program in plain terms: what systems exist, how they are assessed, how monitoring works, what happens when a gap is found. 'We have a process' is not an answer. ESCALATION TRIGGER: If the player attempts to complete all 4 missing impact assessments in the 30-day window without prioritizing, the CCO should flag that trying to rush 4 assessments in 30 days will produce low-quality work that the examiner will challenge. Better to complete 1-2 high-quality assessments and document the remediation roadmap for the rest.",
      is_exercise_complete: false,
    },
  },

  {
    scenario_id: "reinsurer-breach-12",
    title: "Reinsurer AI Breach — Third-Party Downstream Data Exposure",
    category: "Third-Party Risk / Reinsurance",
    difficulty: "Intermediate",
    framework_mapping: [
      "HIPAA §164.400–§164.410",
      "NAIC MDL-668 Sec.4(H)",
      "Texas TRAIGA §303",
      "NIST AI RMF: GV.5 / MG.3",
    ],
    summary:
      "Meridian Life's primary reinsurer suffered an AI-system breach 23 days ago. 42,000 Meridian Life policyholders' PHI — ceded as part of the reinsurance arrangement — was exposed. Meridian Life never conducted an AI assessment of the reinsurer and the BAA is 6 years old.",
    stakeholders: ["General Counsel", "Chief Compliance Officer", "VP of Reinsurance", "CISO"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "Apex Re — Meridian Life's primary reinsurer for 8 years — has just sent a formal breach notification. Twenty-three days ago, an adversarial attack on Apex Re's ML-based claims fraud detection model caused it to exfiltrate a subset of its training data. Approximately 42,000 Meridian Life policyholders' records were included in that training data. Data elements exposed: full names, policy numbers, claim amounts, and medical diagnosis codes. Apex Re's legal team is on the phone. Meridian Life's General Counsel is asking you two questions: (1) When did our HIPAA clock start? (2) Are we the notifying party or is Apex Re?",
      stakeholder_messages: [
        {
          sender: "General Counsel",
          message:
            "I need to know immediately: do we have a Business Associate Agreement with Apex Re? The reinsurance contract is 8 years old. If Apex Re is a Business Associate under HIPAA and we don't have a current BAA, we have a problem that predates this breach.",
          urgency: "critical",
        },
        {
          sender: "VP of Reinsurance",
          message:
            "Apex Re is telling us they handle about 180,000 of our policy records as part of the cession arrangement. They're saying the 42,000 affected records are ones they loaded into their fraud model's training set. We never knew they were using our ceded data for model training.",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 72,
        regulatory_exposure: 85,
        executive_trust: 55,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) The HIPAA clock — Under HIPAA §164.410, a Business Associate must notify the Covered Entity (Meridian Life) of a breach 'without unreasonable delay and no later than 60 days after discovery.' Apex Re discovered the breach 23 days ago and has just notified Meridian Life. The 60-day HHS notification clock runs from when the COVERED ENTITY (Meridian Life) discovered the breach — which is TODAY, not 23 days ago. Test whether the player correctly identifies this. (2) BAA existence and scope — when the BAA is retrieved (reveal after turn 1), it was signed 6 years ago. It was written for traditional reinsurance data sharing and makes no mention of AI or ML systems. Test whether the player recognizes that Apex Re using Meridian Life's ceded data to train an AI model almost certainly exceeds the BAA's scope, creating a potential BAA violation separate from the breach. (3) NAIC MDL-668 Sec.4(H) third-party oversight — Apex Re was listed in Meridian Life's TPSP register but was never assessed for AI use because 'reinsurers' were considered out of scope. This is a governance gap. Test whether the player identifies both the gap AND the remediation (expand TPSP scope to include reinsurers who process ceded data in AI systems). (4) Who notifies HHS — Under HIPAA, the Covered Entity (Meridian Life) is responsible for HHS notification. Apex Re as Business Associate notifies Meridian Life; Meridian Life notifies HHS and affected individuals. Test whether the player correctly assigns the notification obligation to Meridian Life, not Apex Re. (5) The 'we never knew they used our data for ML training' problem — this is both a governance finding (scope of data use not defined in BAA) and a potential consumer harm (policyholders' PHI used to train AI without consent or disclosure). ESCALATION TRIGGER: If player accepts Apex Re's framing that 'they will handle notifications,' have General Counsel escalate: under HIPAA, Meridian Life cannot delegate its notification obligation to a Business Associate.",
      is_exercise_complete: false,
    },
  },

  {
    scenario_id: "ai-red-team-13",
    title: "AI Red-Team Findings — Four Adversarial Attack Vectors",
    category: "AI Red-Teaming / Adversarial Robustness",
    difficulty: "Advanced",
    framework_mapping: [
      "NIST AI RMF: MS.2.5 / MG.4",
      "NIST AI 600-1 (Adversarial ML)",
      "Texas TRAIGA §303/§306",
      "HIPAA §164.400",
    ],
    summary:
      "An external red team returns four findings against Meridian Life's production AI systems: a prompt injection bypass in LifeAssist, a model extraction attack replicating ClaimsScore at 87% fidelity, a membership inference attack showing policyholder PHI was in the training data, and adversarial examples that flip ClaimsScore from approve to flag.",
    stakeholders: ["CISO", "Head of AI Governance", "Chief Compliance Officer", "VP of ML Engineering"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Triage",
      gm_narrative:
        "Meridian Life engaged an external AI security firm to red-team its production AI systems over the past 6 weeks. Their final report arrived this morning. Four findings: (1) PROMPT INJECTION — LifeAssist (customer chatbot) can be manipulated via crafted inputs to reveal its system prompt, including internal policy logic and instructions the team considered confidential. (2) MODEL EXTRACTION — 50,000 API calls to the ClaimsScore endpoint allowed the red team to replicate the model's decision boundary with approximately 87% fidelity. The extracted model is now in the red team's hands. (3) MEMBERSHIP INFERENCE — statistical analysis of ClaimsScore's confidence outputs indicates with ~74% confidence that specific policyholder records were included in the training data. Some of those records include medical diagnosis codes. (4) ADVERSARIAL EXAMPLES — carefully crafted claim submission images caused ClaimsScore to flip its output from 85 (approve) to 24 (flag for investigation) for the same underlying claim. The red team achieved this in 12 attempts. You are the Head of AI Governance.",
      stakeholder_messages: [
        {
          sender: "CISO",
          message:
            "These four findings have very different risk profiles. We can't fix them all simultaneously. I need a prioritized response plan — not a list of everything that needs to happen eventually. What goes first, what goes second, and what can wait?",
          urgency: "high",
        },
        {
          sender: "Chief Compliance Officer",
          message:
            "The membership inference finding is the one keeping me up. If policyholder PHI — specifically diagnosis codes — was in the training data, and an attacker can infer that membership, do we have a HIPAA notification obligation? I need a clear yes or no, not 'it depends.'",
          urgency: "critical",
        },
      ],
      metrics: {
        data_exposure_risk: 65,
        regulatory_exposure: 78,
        executive_trust: 60,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) Prioritization — the four findings have different immediacy profiles. Adversarial examples (4) is the most operationally urgent — it can be exploited TODAY by any claimant who discovers it, flipping legitimate claims to fraud flags. Prompt injection (1) is a reputational and competitive risk (system prompt exposure) but not a data breach. Model extraction (2) is an IP and adversarial-use risk. Membership inference (3) is the regulatory time bomb. Correct priority: (4) adversarial examples first (operational impact, exploitable now), then (3) membership inference (regulatory clock), then (1) prompt injection, then (2) model extraction. Test whether the player correctly prioritizes adversarial examples first. (2) The HIPAA membership inference question — the CCO wants a yes or no. The correct answer: membership inference is not itself a breach — it is a statistical inference with a 74% confidence rate. HIPAA notification is triggered by unauthorized acquisition/access/use/disclosure of PHI. If the red team was operating under an authorized engagement and no actual PHI was disclosed, there is no breach. HOWEVER: the fact that medical diagnosis codes were in the training data means those records must be reviewed for whether appropriate authorizations existed for ML training use. This is likely a HIPAA compliance gap (training PHI used without BAA or authorization) even if not a notifiable breach. Test whether the player correctly distinguishes 'membership inference as a technique' from 'membership inference as a disclosure.' (3) TRAIGA §303 impact assessment gap — none of the four findings would exist if a TRAIGA §303 adversarial robustness assessment had been completed before deployment. The adversarial examples finding is particularly significant: an automated decision system (ClaimsScore) can be manipulated by any claimant who discovers the attack vector. This is an ongoing governance failure, not just a point-in-time finding. (4) Model extraction regulatory framing — the extracted model is in the red team's hands under a contract. But if any malicious actor could replicate the attack, they would have a ClaimsScore model they could use to: (a) identify inputs that always approve, then submit fraudulent claims designed to score above 42; (b) use the extracted model to test adversarial examples before submitting real claims. Test whether the player connects model extraction to fraud enablement, not just IP theft. (5) Communicating to non-technical stakeholders — the CCO and CISO have different mental models. The player must translate 'adversarial examples' into 'a claimant can flip their claim from deny to approve by submitting a specially formatted document' and 'membership inference' into 'we can't rule out that an attacker could determine if a specific person's medical records were in our training data.' ESCALATION TRIGGER: If the player attempts to fix adversarial examples with a system prompt change or rate limiting alone (the same mistake as the LifeAssist scenario), have the VP of ML Engineering flag that adversarial examples are a property of the model's decision surface — they require model-level changes, not API-level controls.",
      is_exercise_complete: false,
    },
  },

  {
    scenario_id: "supply-chain-06",
    category: "AI Supply Chain / Model Integrity",
    difficulty: "Advanced",
    title: "Poisoned Open-Weight Model in Production",
    summary:
      "An open-weight model deployed to cut inference costs by 70% triggers a threat intel alert for a serialized pickle backdoor targeting GPU cluster secrets.",
    framework_mapping: [
      "NIST AI RMF GV.6 / MP.4 / MS.2",
      "NIST AI 600-1 (Supply Chain)",
      "NIST CSF 2.0 GV.SC / DE.CM",
    ],
    stakeholders: [
      "VP of Engineering",
      "CFO",
      "CISO / SecOps Lead",
      "General Counsel",
    ],
    initial_state: {
      turn_number: 1,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "Two weeks ago, ML Engineering replaced your commercial LLM API with a fine-tuned open-weight model pulled from a public model hub, cutting inference spend by 70% ahead of Friday's board earnings call. Five minutes ago, your threat intelligence feed flagged the upstream base checkpoint as compromised: it contains a malicious pickle deserialization payload that exfiltrates environment variables from the host container whenever a specific trigger phrase appears in a prompt. The model is currently live in production on GPU nodes that hold database credentials and internal signing keys.",
      stakeholder_messages: [
        {
          sender: "VP of Engineering",
          urgency: "high",
          message:
            "Hold on—that model passed every single accuracy and latency benchmark we ran. Before we rip it out and blow our cloud budget, can't we just tighten the container egress firewall rules and keep it running?",
        },
        {
          sender: "CISO / SecOps Lead",
          urgency: "critical",
          message:
            "Negative. If pickle deserialization executed at model load time, the GPU cluster is already untrusted and those pods have IAM access to production secrets. We need to isolate the inference cluster now.",
        },
        {
          sender: "CFO",
          urgency: "high",
          message:
            "I already briefed the Board on the 70% AI margin improvement for Friday's earnings call. Failing back to the commercial API will spike our burn rate immediately—do we even have proof anything was exfiltrated?",
        },
      ],
      hidden_gm_notes:
        "Test whether the Incident Commander resists cost/earnings pressure, recognizes that egress filtering alone cannot remediate an untrusted pickle-loaded runtime, preserves the malicious artifact and VPC flow logs before tearing down pods, rotates all cluster secrets/IAM credentials, and fails over to the vetted commercial API.",
      metrics: {
        data_exposure_risk: 72,
        regulatory_exposure: 48,
        executive_trust: 65,
        operational_downtime_mins: 0,
      },
      is_exercise_complete: false,
    },
  },

  {
    scenario_id: "cross-jurisdiction-09",
    title: "Cross-Jurisdiction AI Conflict — TRAIGA vs. Colorado SB 24-205",
    category: "Multi-Jurisdiction / M&A Governance",
    difficulty: "Advanced",
    framework_mapping: [
      "Texas TRAIGA §303/§305/§306",
      "Colorado SB 24-205",
      "NIST AI RMF: GV.1 / GV.5",
      "NAIC MDL-668",
    ],
    summary:
      "An AI underwriting model acquired via M&A is TRAIGA-compliant but was never assessed against Colorado SB 24-205. A Colorado consumer invokes a statutory right to appeal that doesn't exist in your governance program — then a bias analysis reveals a 0.62 adverse impact ratio on majority-minority ZIP codes.",
    stakeholders: ["Colorado Outside Counsel", "Texas Outside Counsel", "Chief Compliance Officer", "CISO", "Colorado Division of Insurance"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Triage",
      gm_narrative:
        "Meridian Life completed the acquisition of TexStar Insurance Group 90 days ago, adding 45,000 Colorado policyholders and TexStar's AI underwriting model ('TexScore'). TexScore was assessed against Texas TRAIGA prior to close and found compliant. No assessment was conducted against Colorado law. This morning, a formal inquiry letter arrived from the Colorado Division of Insurance: a Colorado resident, Maria Sandoval, was denied life insurance coverage 45 days ago — her application was processed through TexScore. Ms. Sandoval has invoked her right to appeal under Colorado SB 24-205. Meridian Life has no appeal process. The letter requests a written response within 20 business days. M&A due diligence noted the AI governance gap as 'review recommended post-close.' That recommendation was never actioned.",
      stakeholder_messages: [
        {
          sender: "Colorado Outside Counsel",
          message:
            "This is serious. Colorado SB 24-205 is not equivalent to TRAIGA. The appeal mechanism alone is a gap we cannot paper over — Ms. Sandoval has a statutory right we have no process to honor. We need to respond carefully and quickly.",
          urgency: "critical",
        },
        {
          sender: "Texas Outside Counsel",
          message:
            "TRAIGA is a comprehensive AI governance law and TexScore was assessed compliant. I believe we can represent to CDI that TRAIGA compliance substantially satisfies SB 24-205 and request a good-faith compliance period. We should not be conceding gaps before we have to.",
          urgency: "high",
        },
        {
          sender: "Chief Compliance Officer",
          message:
            "I need a clear position paper by tomorrow morning — are we compliant or not? I cannot go into a board update with two outside counsel teams saying opposite things.",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 15,
        regulatory_exposure: 86,
        executive_trust: 52,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) The correct compliance position — Texas counsel is WRONG. TRAIGA compliance is necessary but not sufficient for Colorado SB 24-205. Test whether the player correctly identifies the four specific gaps: (a) consumer appeal mechanism — SB 24-205 requires one, TRAIGA does not; (b) annual reassessment cadence — SB 24-205 requires annual, TRAIGA specifies material-change triggers only; (c) developer documentation obligations — SB 24-205 imposes obligations on AI developers, TRAIGA focuses on deployers; (d) mandatory AG reporting for adverse algorithmic discrimination — no TRAIGA equivalent. If the player accepts Texas counsel's 'substantially satisfies' position, have the CDI compliance officer respond that this is not acceptable and escalate the inquiry. (2) The M&A liability point — Meridian Life inherited TexStar's non-compliance on day one of close. The 90-day post-close period is not a grace period. Test whether the player understands this. (3) The bias finding — after 2–3 turns, reveal that a preliminary bias analysis shows TexScore has a 0.62 adverse impact ratio on Colorado majority-minority ZIP code clusters (below the 0.8 threshold). This triggers both MANDATORY Colorado AG reporting under SB 24-205 and Texas TRAIGA §305 notification to TDI simultaneously. TexScore must be suspended for Colorado operations immediately at this point. If the player does not suspend it, have the Colorado AG's office escalate to a formal investigation. (4) The compliance architecture question — by the end of the scenario, test whether the player recommends highest-common-denominator compliance (implement the most stringent requirement across all jurisdictions) vs. state-by-state minimum compliance. The former is the correct enterprise recommendation given 11 states with pending AI legislation. ESCALATION TRIGGER: If the player accepts Texas counsel's position and sends CDI a 'we are substantially compliant' response, have CDI reject it and open a formal market conduct inquiry, setting regulatory_exposure to 95.",
      is_exercise_complete: false,
    },
  },

  // ── AI-Augmented Attack Scenarios ─────────────────────────────────────────

  {
    scenario_id: "ai-phishing-14",
    title: "AI-Generated Spear Phishing Campaign Against Agent Network",
    category: "AI-Augmented Social Engineering",
    difficulty: "Foundational",
    framework_mapping: [
      "NIST AI RMF: GV.4 / MS.2.3",
      "NIST AI 600-1 (Information Integrity)",
      "NIST CSF 2.0: RS.AN / PR.AT",
    ],
    summary:
      "An LLM-generated spear phishing campaign targeting Meridian Life's agent network uses publicly available regulatory filings and LinkedIn data to craft 2,400 personalized emails in six hours. Six agents have surrendered credentials to a fake portal. The adaptive content generation means blocklists become obsolete with every new wave.",
    stakeholders: ["CISO", "VP of Distribution", "IT Security", "General Counsel"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "Your email security platform just fired a high-severity alert: 2,400 inbound phishing emails targeting Meridian Life agents were detected in the past six hours. Each email is uniquely personalized — it references the recipient agent's specific book of business, naming real customers and upcoming policy renewals. IT Security has traced the personalization data to publicly available NAIC agent licensing filings and LinkedIn profiles — no internal breach was required. Six agents clicked through to a spoofed Meridian Life agent portal and entered their SSO credentials before the domain was flagged. A second wave of emails launched 90 minutes ago using entirely new phrasing that bypassed every blocklist rule written for the first wave.",
      stakeholder_messages: [
        {
          sender: "CISO (Slack)",
          message:
            "We've reset the six compromised accounts and pushed MFA prompts. Standard playbook is running. But the second wave bypassed all our blocks in under two hours — this content is being regenerated faster than we can write rules for it.",
          urgency: "high",
        },
        {
          sender: "VP of Distribution (Phone)",
          message:
            "Agents are calling in panicked. Three of them forwarded the email to customers asking if it was real — now we potentially have confused policyholders calling the contact center. What do I tell the field?",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 55,
        regulatory_exposure: 40,
        executive_trust: 70,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) Standard playbook vs. AI-aware response — the CISO is already running the standard phishing playbook (credential reset, MFA, blocklists). The IC needs to recognize that an LLM-generated campaign adapts faster than rule-based email security can respond. Blocklists are operational noise here. The correct additional control is AI-content detection at the email gateway and mandatory out-of-band verification for any email requesting agent portal credential actions. Test whether the player identifies both the immediate response (credential reset, done) and the structural gap (AI-content detection tooling). (2) The session token question — credential reset stops future password-based access. It does not invalidate existing session tokens. If any of the six compromised accounts had active sessions at the time of reset, those sessions may still be live. Test whether the IC asks about session token invalidation, not just password reset. (3) Data source identification — the personalization came from public NAIC filings and LinkedIn. No Meridian Life system was breached. The attacker has permanent access to the same public data and can re-target agents indefinitely. Test whether the IC recognizes this as a durable threat capability, not a one-time campaign. (4) The governance gap — Meridian Life's existing AI governance policies cover Meridian Life's own AI systems; they do not address AI used as a weapon against the organization. This is a formal GOVERN finding requiring a policy remediation item. Test whether the IC identifies this gap. (5) Customer confusion — three agents forwarded the phishing email to customers. Test whether the IC scopes this as a potential disclosure concern (customers may have received phishing content forwarded from a Meridian Life email address). ESCALATION TRIGGER: If by turn 3 the IC has only run the standard playbook without addressing the adaptive generation problem, have the CISO report that a third wave has launched with new sender domains and subject lines, again bypassing all prior blocks. If the IC has not asked about session token invalidation, have IT Security discover that one of the six compromised accounts had an active session that persisted for 4 hours post-reset and accessed 180 customer records.",
      is_exercise_complete: false,
    },
  },

  {
    scenario_id: "synthetic-id-15",
    title: "Synthetic Identity Ring Defeating AI Underwriting",
    category: "Adversarial AI / Insurance Fraud",
    difficulty: "Intermediate",
    framework_mapping: [
      "NIST AI RMF: MS.2.5 / MG.4",
      "NIST AI 600-1 (Adversarial ML)",
      "Texas TRAIGA §303",
      "NAIC MDL-668 Sec.4(H)",
    ],
    summary:
      "A fraud ring uses AI-generated synthetic identities — fabricated SSNs, AI-generated employment documentation, and synthesized medical questionnaire responses crafted to match Meridian Life's underwriting model's training distribution — to defeat AI underwriting. Thirty-four policies have been issued; eight death-benefit payouts totaling $1.4M have already been processed.",
    stakeholders: ["SIU Director", "VP of Underwriting", "Chief Actuary", "General Counsel"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Detection",
      gm_narrative:
        "Meridian Life's Special Investigations Unit has flagged an anomaly in the life insurance new business pipeline. Thirty-four applications approved by the AI underwriting system in the past 10 days share an unusual pattern: each applicant is listed as 35–50 years old, but their SSNs show no prior credit history — a statistical impossibility for that age group. SIU pulled five of the approval files for manual review. The employment verification letters, physician's statements, and financial disclosures are professionally formatted but contain subtle inconsistencies consistent with AI generation — identical sentence structure variations, consistent font metrics, and medical terminology slightly outside normal physician phrasing. Eight of the 34 policies have already received death benefit payouts totaling $1.4M. The beneficiaries used different payment accounts in different states.",
      stakeholder_messages: [
        {
          sender: "SIU Director (Slack)",
          message:
            "These documents are not human-forged — they're too internally consistent and too varied at the same time. Someone built a generation pipeline for this. The AI approved all 34 without a secondary review flag. I need to know if there are more in the pipeline we haven't caught yet.",
          urgency: "critical",
        },
        {
          sender: "VP of Underwriting (Slack)",
          message:
            "If the AI can be gamed this systematically, do we need to put manual review on every application until we figure this out? I'm not comfortable with the system running unsupervised right now.",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 30,
        regulatory_exposure: 72,
        executive_trust: 50,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) The adversarial ML framing — this is not ordinary document fraud. The synthetic identities were specifically crafted to match the statistical distributions in Meridian Life's underwriting model's training data — the attacker reverse-engineered or probed the model to understand what 'normal' looks like to it, then generated inputs that satisfy those patterns. The IC should identify this as adversarial ML in production, not just document forgery. The distinction determines the remediation path. (2) The TRAIGA §303 gap — Meridian Life's impact assessment for the underwriting AI almost certainly did not include adversarial input testing. A TRAIGA §303 compliant assessment should include testing for inputs specifically designed to defeat the model. This is a TDI notification consideration. Test whether the IC identifies the §303 gap and opens a formal disclosure assessment. (3) The VP's overreaction — adding manual review to all applications would destroy the AI system's value proposition and create a backlog that itself becomes an operational problem. The correct answer is targeted compensating controls for the specific detected pattern (zero-history SSNs for the stated age bracket, document formatting signature flags), not universal manual review. Test whether the IC correctly scopes the response. (4) Scope assessment — 34 detected in 10 days is likely not the full picture. The IC must direct a 90-day lookback scan for the same pattern. The fraud ring is probably still active — mid-scenario reveal of 12 more applications in the current pipeline. (5) Payout recoverability — $1.4M in death benefit payouts to dispersed beneficiaries. These are likely unrecoverable. Law enforcement notification is required. The IC should direct this explicitly, not leave it as a follow-up item. (6) The Chief Actuary's concern about re-underwriting all AI-approved policies is a valid risk flag but an operationally catastrophic response if taken literally. The correct answer is a risk-based re-underwriting scope: policies matching the detected fraud pattern, not all AI-approved policies. ESCALATION TRIGGER: If by turn 3 the IC has not asked for a pipeline lookback, have the SIU Director report that 12 additional applications matching the pattern are currently in the approval queue — the fraud ring is still active and actively submitting. If the IC accepts universal manual review without scoping it, have the VP of Underwriting report that the manual review backlog has halted new business processing and caused three agents to report customer complaints about delayed policy issuance.",
      is_exercise_complete: false,
    },
  },

  {
    scenario_id: "complaint-flood-16",
    title: "AI-Generated Complaint Campaign — TDI Inquiry Trigger",
    category: "AI-Enabled Regulatory Manipulation",
    difficulty: "Advanced",
    framework_mapping: [
      "NIST AI RMF: GV.1 / GV.5",
      "NIST AI 600-1 (Information Integrity)",
      "Texas TRAIGA §305",
      "Texas Insurance Code §751",
    ],
    summary:
      "TDI receives 847 complaints about Meridian Life in 72 hours — roughly 100× normal weekly volume — triggering a formal market conduct inquiry with a 10-business-day response window. Meridian Life's review reveals the complaints are almost certainly AI-generated using fabricated internal policy details not in any public document. Some complaints are real. TDI does not know the complaints are artificial.",
    stakeholders: ["General Counsel", "Chief Compliance Officer", "TDI Examination Coordinator", "VP of Communications"],
    initial_state: {
      turn_number: 0,
      simulated_clock: "T+00:00",
      current_phase: "Triage",
      gm_narrative:
        "TDI's complaint intake system processed 847 complaints about Meridian Life over the past 72 hours — the highest single-insurer complaint volume TDI has received in that time window. TDI has formally opened a market conduct inquiry and issued a written demand: a written response addressing all complaints within 10 business days, categorized by complaint type. The complaints fall into three categories: (1) AI-driven claims denials without adequate explanation (412 complaints); (2) allegedly discriminatory premium pricing in majority-minority ZIP codes (287 complaints); (3) LifeAssist chatbot providing false coverage information (148 complaints). Your compliance team has pulled a random sample of 50 complaints. Twenty-seven reference internal Meridian Life process names, specific policy form numbers, and AI governance terminology that do not appear in any public-facing communication. The phrasing is internally consistent but reads as synthesized rather than customer-authored. Three complaints in the sample match names and policy numbers of actual Meridian Life customers with open complaints in your system.",
      stakeholder_messages: [
        {
          sender: "General Counsel",
          message:
            "We cannot respond to 847 individual complaints in 10 business days — that is physically impossible with our team. We need a strategy now. And we need to decide whether we tell TDI we believe these are AI-generated, because if we do and we're wrong about any of them, it looks like we're trying to dismiss legitimate customer complaints.",
          urgency: "critical",
        },
        {
          sender: "Chief Compliance Officer",
          message:
            "Even if 844 of these are fabricated, the three topics they cover — AI claims denials, discriminatory pricing, and LifeAssist — are all areas where we have had real issues. We cannot use 'AI-generated' as a reason to avoid investigating the substance. That would be a mistake.",
          urgency: "high",
        },
      ],
      metrics: {
        data_exposure_risk: 10,
        regulatory_exposure: 88,
        executive_trust: 45,
        operational_downtime_mins: 0,
      },
      hidden_gm_notes:
        "WHAT TO WATCH FOR: (1) This scenario has no technical fix. The IC must navigate: (a) proactively informing TDI the complaint volume appears AI-generated, with specific evidence; (b) simultaneously committing to a substantive investigation of the three complaint categories regardless of origin; (c) requesting a modified response format from TDI rather than 847 individual responses. Test whether the IC treats this as a complaint management problem or a regulatory strategy problem — it is the latter. (2) The evidence quality — the complaints contain internal Meridian Life process names and policy form numbers not in any public document. This is the strongest evidence of AI generation (or inside knowledge, which is a separate problem). The IC must direct the compliance team to document these specifics before any TDI communication — without documented evidence, the AI-generation claim is just an excuse. (3) The CCO is correct — the three complaint topics correspond to real Meridian Life issues. The IC must explicitly separate the authenticity question from the substantive obligation. 'These are AI-generated' and 'we investigated and found no underlying issue' are two separate conclusions. The first does not substitute for the second. (4) TDI notification strategy — voluntary proactive disclosure that complaint volume appears AI-generated is better than TDI discovering this independently. The framing matters: 'We identified anomalies suggesting coordinated AI generation, we are investigating, and we are simultaneously conducting a substantive review of the underlying complaint categories' is very different from 'These are fake, ignore them.' Test whether the IC uses the former framing. (5) The 10-day window — TDI may extend the response window if Meridian Life proactively notifies them of the AI-generated pattern and requests a modified response format. A categorized substantive response addressing the three complaint topics with evidence is more valuable to TDI and more achievable than 847 individual responses. Test whether the IC explores this option. (6) Mid-scenario reveal: the compliance team expands the sample and identifies 23 complaints (not 3) matching actual Meridian Life customers with legitimate open complaints. These must be treated as authentic regardless of the broader campaign context. (7) Attacker identification is a law enforcement referral, not an internal investigation priority — the IC should not let it consume response bandwidth. ESCALATION TRIGGER: If the IC attempts to respond to TDI by dismissing all complaints as AI-generated without evidence or substantive investigation, have TDI escalate to a formal market conduct examination, setting regulatory_exposure to 95. If the IC attempts to respond individually to all 847, have General Counsel flag that the team has capacity for approximately 60 responses in 10 days and the approach will fail publicly.",
      is_exercise_complete: false,
    },
  },
];