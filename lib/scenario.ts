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
];