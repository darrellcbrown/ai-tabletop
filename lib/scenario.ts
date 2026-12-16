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
];