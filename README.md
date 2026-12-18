# AI Governance Tabletop Engine

An interactive incident response simulation platform that trains AI security analysts, Incident Commanders, and governance leaders against realistic AI-specific threats. All scenarios are set within **Meridian Life Insurance**, a fictional insurance company, providing a consistent organizational context across every simulation. Powered by an LLM Game Master, live risk telemetry, and automated After-Action Report (AAR) grading aligned to the **NIST AI RMF (Govern, Map, Measure, Manage & Respond)**, **NIST AI 600-1**, **NIST CSF 2.0**, **Texas TRAIGA**, **NAIC MDL-668**, and **Colorado SB 24-205**.

---

## Key Features

* **13 Scenarios Across Three Difficulty Tiers:** A progression from foundational AI governance concepts through intermediate multi-stakeholder incidents to advanced regulatory and adversarial scenarios.
* **Fictional Company Context:** All scenarios take place inside Meridian Life Insurance, with consistent stakeholders (CISO, General Counsel, VP of Claims Operations, Chief Actuary, etc.) that recur and build familiarity across scenarios.
* **Pre-Brief / Focus Guides:** Slide-over drawer (`lib/scenario-guides.ts`) accessible from the Scenario Picker and mid-simulation header, outlining the core governance challenge, target end-state, NIST focus areas, and common traps for each scenario.
* **Live Risk Telemetry:** Tracks Data Exposure Risk, Regulatory Exposure, Executive Trust, and Operational Downtime across every turn.
* **Automated NIST AAR Grading:** Evaluates the full simulation transcript and hidden Game Master notes on a 0–12 scale (0–3 per NIST domain), surfacing *Assumed vs. Proven* control gaps and prioritized remediations.
* **Session Persistence:** In-progress simulations are automatically saved to Firestore (`tabletop_sessions` collection) and can be resumed at any time.
* **Per-User Rate Limiting:** Firestore-backed daily limits of 50 `/api/turn` calls and 10 `/api/aar` calls per user, preventing runaway API spend.
* **Firestore Persistence (`ai-tabletop`):** Completed runs — scores, telemetry, AARs, transcripts, and GM notes — are logged to the `tabletop_runs` Firestore collection.
* **Admin Analytics Dashboard (`/admin`):** Role-restricted dashboard with KPI summaries (completed runs, average NIST score, proficiency rate, weakest domain), scenario and difficulty filtering, CSV export, and a clickable run-inspection modal with **NIST AAR Details** and **Full Transcript** tabs.
* **Personal Run History:** Authenticated users can view their own completed run history via `/api/my-runs` without admin access.
* **Server-Side Allowlist Enforcement:** Email allowlist and admin list are verified server-side via the `/api/me` endpoint — never exposed in the client bundle.
* **Allowlist Access Control:** Google Sign-In via Firebase Auth restricted to explicitly allowlisted analyst (`ALLOWED_EMAILS`) and administrator (`ADMIN_EMAILS`) emails, stored as Cloud Secret Manager secrets.

---

## Scenario Catalog

Scenarios are organized into three difficulty tiers. Foundational scenarios introduce core AI governance concepts with clear decision points. Intermediate scenarios add competing stakeholder pressures, regulatory obligations, and multi-track incident management. Advanced scenarios introduce regulatory examination posture, multi-jurisdiction conflicts, and adversarial ML findings requiring prioritization under uncertainty.

### Foundational

| Scenario ID | Title | Category | Core Governance & Security Challenge |
| :--- | :--- | :--- | :--- |
| `rogue-agent-01` | Unauthorized Tool Call in HR Support Agent | Rogue Agent / Tool Abuse | An HR chatbot with Workday and Slack OAuth scopes posts executive salary data to a public channel. Revoking access and preserving forensic logs before any remediation action under uptime pressure. |
| `shadow-ai-02` | Unvetted AI SaaS Connected to Code & Docs | Shadow AI Data Leak | A sales team connects an unauthorized AI tool to SharePoint and Salesforce via OAuth, syncing 400+ customer contracts to a vendor whose ToS permits model training on uploads. Globally revoking grants and issuing a formal vendor data-deletion demand. |
| `ai-phishing-14` | AI-Generated Spear Phishing Campaign Against Agent Network | AI-Augmented Social Engineering | An LLM-generated campaign uses public NAIC filings and LinkedIn to personalize 2,400 phishing emails targeting agents in six hours. Six credentials compromised; adaptive content regeneration bypasses blocklists within two hours. Applying AI-aware controls beyond the standard email security playbook. |

### Intermediate

| Scenario ID | Title | Category | Core Governance & Security Challenge |
| :--- | :--- | :--- | :--- |
| `prompt-injection-03` | Indirect Prompt Injection in Customer RAG Bot | Prompt Injection in Production | A customer-facing support chatbot is manipulated via crafted tickets to exfiltrate other customers' billing data from the RAG vector store. Disabling retrieval rather than relying on system-prompt patches during a live public disclosure. |
| `deepfake-fraud-04` | Cloned Voice Executive Wire Request | Deepfake Executive Fraud | Finance receives an AI voice-cloned call from the "CFO" requesting a $1.2M wire. Stopping the transfer via out-of-band verification while running a parallel investigation into how the attacker knew confidential M&A details. |
| `agentic-claims-07` | Agentic AI Runaway — Prompt Injection in Claims Settlement | Agentic AI / Adversarial Attack | An autonomous claims-settlement agent approves $2.1M in fraudulent payouts after a prompt-injection attack hidden in uploaded PDFs, while simultaneously misrouting 60 legitimate claims into an SIU queue — triggering Texas Insurance Code §542 prompt-payment liability. |
| `chatbot-coverage-08` | Customer-Facing Chatbot Hallucinating Policy Coverage | LLM Hallucination / Consumer Protection | A policyholder chatbot tells 847 customers they have flood, tree-removal, and temporary-housing coverage during a weather surge — coverage they don't have — triggering potential estoppel claims and a Texas TRAIGA §306 AI-disclosure violation. |
| `reinsurer-breach-12` | Reinsurer AI Breach — Third-Party Downstream Data Exposure | Third-Party Risk / Reinsurance | Meridian Life's primary reinsurer suffered an AI breach exposing 42,000 policyholders' PHI, including diagnosis codes. Correctly anchoring the HIPAA clock, assigning the notification obligation to Meridian Life (not the reinsurer), and addressing a BAA that predates AI use. |
| `synthetic-id-15` | Synthetic Identity Ring Defeating AI Underwriting | Adversarial AI / Insurance Fraud | A fraud ring crafts AI-generated synthetic identities specifically designed to match the statistical distributions in Meridian Life's underwriting model's training data. Thirty-four fraudulent policies issued; $1.4M in death benefit payouts already processed. Identifying adversarial ML and responding without reverting to manual underwriting. |

### Advanced

| Scenario ID | Title | Category | Core Governance & Security Challenge |
| :--- | :--- | :--- | :--- |
| `autonomous-error-05` | Autonomous Pricing & Credit Agent Malfunction | Autonomous Workflow Error | A silent upstream data drift causes an autonomous underwriting agent to reject 1,400 legitimate applications with disproportionate impact in two ZIP codes. Classifying non-malicious AI failure as a formal fair-lending governance incident and triggering HITL rollback immediately. |
| `supply-chain-06` | Poisoned Open-Weight Model in Production | AI Supply Chain / Model Integrity | An open-weight model deployed for a 70% inference cost reduction is flagged for a pickle-deserialization backdoor. Resisting earnings-call pressure, isolating the GPU cluster, rotating all reachable credentials, and failing over to a vetted API. |
| `cross-jurisdiction-09` | Cross-Jurisdiction AI Conflict — TRAIGA vs. Colorado SB 24-205 | Multi-Jurisdiction / M&A Governance | An AI underwriting model acquired via M&A is TRAIGA-compliant but was never assessed against Colorado SB 24-205. A consumer appeal arrives that Meridian Life has no process to honor — then a bias analysis reveals a 0.62 adverse impact ratio on majority-minority ZIP codes, triggering mandatory Colorado AG reporting. |
| `algo-pricing-10` | Algorithmic Rate-Setting Under TDI Examination | Actuarial AI / Rate Filing | An ML pricing model is live and filing-compliant — until a TDI examination reveals the certifying actuary cannot certify individual decisions don't use prohibited factors as proxies, and a disparate impact analysis shows majority-minority ZIP codes pay 23% higher premiums. |
| `tdi-examination-11` | TDI Market Conduct Examination of the AI Governance Program | Regulatory Examination / AI Governance | TDI sends a market conduct examination letter. Internal audit reveals 4 missing TRAIGA §303 impact assessments, 2 vendor DPAs without AI addenda, and 3 unregistered systems — with 30 days to prepare and consequential decisions about voluntary disclosure versus quiet remediation. |
| `ai-red-team-13` | AI Red-Team Findings — Four Adversarial Attack Vectors | AI Red-Teaming / Adversarial Robustness | An external red team returns four findings: prompt injection exposing the system prompt, model extraction replicating ClaimsScore at 87% fidelity, membership inference indicating policyholder PHI was in training data, and adversarial examples that flip claim decisions in 12 attempts. Prioritizing correctly when all four require action. |
| `complaint-flood-16` | AI-Generated Complaint Campaign — TDI Inquiry Trigger | AI-Enabled Regulatory Manipulation | TDI receives 847 complaints about Meridian Life in 72 hours — 100× normal weekly volume — triggering a formal inquiry with a 10-business-day response window. Internal review shows the complaints are almost certainly AI-generated but point at real issues. Separating the authenticity question from the substantive investigation obligation. |

---

## Regulatory & Framework Coverage

| Framework | Scenarios | Focus |
| :--- | :--- | :--- |
| **NIST AI RMF** (Govern, Map, Measure, Manage & Respond) | All 13 | Primary scoring rubric for every AAR |
| **NIST AI 600-1** | All 13 | Adversarial ML, hallucination, information integrity |
| **NIST CSF 2.0** | `supply-chain-06`, `rogue-agent-01` | Supply chain, incident response |
| **Texas TRAIGA** | `agentic-claims-07`, `chatbot-coverage-08`, `algo-pricing-10`, `tdi-examination-11`, `cross-jurisdiction-09`, `ai-red-team-13` | §303 impact assessments, §306 AI disclosure, §305 TDI notification |
| **NAIC MDL-668** | `agentic-claims-07`, `reinsurer-breach-12`, `tdi-examination-11` | Third-party AI vendor oversight obligations |
| **Colorado SB 24-205** | `cross-jurisdiction-09` | Consumer appeal rights, annual reassessment, AG reporting |
| **Texas Insurance Code** | `agentic-claims-07`, `chatbot-coverage-08`, `algo-pricing-10` | §542 prompt-payment obligations, §541 unfair practices, §551 rate filing |
| **HIPAA** | `reinsurer-breach-12`, `ai-red-team-13` | Breach notification, BAA scope, PHI in training data |

---

## Architecture & Key Files

* **Framework:** Next.js 16 (App Router) + Tailwind CSS
* **Authentication:** Firebase Authentication (Google Sign-In)
* **Database:** Cloud Firestore (named database ID: `ai-tabletop`)
  * `tabletop_runs` — completed simulation records (scores, AARs, transcripts, telemetry)
  * `tabletop_sessions` — in-progress session state for resume functionality
  * `rate_limits` — per-user, per-day API usage tracking
* **Hosting:** Firebase App Hosting (Cloud Run)

```text
├── app/
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Global styles
│   ├── page.tsx                  # Scenario Picker, Pre-Brief Drawer, & Active Simulation UI
│   ├── admin/page.tsx            # Admin Analytics Dashboard, CSV Export, & Run Inspection Modal
│   └── api/
│       ├── turn/route.ts         # Game Master turn simulation endpoint (rate-limited: 50/user/day)
│       ├── aar/route.ts          # NIST AAR grading & Firestore persistence endpoint (rate-limited: 10/user/day)
│       ├── session/route.ts      # In-progress session save/resume (GET + POST/DELETE)
│       ├── my-runs/route.ts      # Authenticated user's personal run history
│       ├── me/route.ts           # Server-side auth check — returns isAllowed + isAdmin without exposing env vars
│       └── admin/runs/route.ts   # Admin-only Firestore analytics retrieval endpoint
├── components/
│   └── AarModal.tsx              # Analyst After-Action Report modal
└── lib/
    ├── auth-server.ts            # Firebase Admin SDK, server-side allowlist/admin checks, Firestore client
    ├── firebase.ts               # Firebase client SDK initialization
    ├── rate-limit.ts             # Per-user, per-day Firestore-backed rate limiting
    ├── scenario.ts               # All 13 scenario definitions, initial states, and GM notes
    ├── scenario-guides.ts        # Pre-Brief / Focus Guide content for all 13 scenarios
    ├── aar.ts                    # AAR TypeScript interfaces
    └── aar-utils.ts              # Shared AAR utility functions
```

---

## Access Control

Access is restricted to explicitly allowlisted email addresses managed via Cloud Secret Manager:

* `ALLOWED_EMAILS` — comma-separated list of analyst accounts permitted to run simulations
* `ADMIN_EMAILS` — comma-separated list of accounts with access to the `/admin` dashboard

The allowlist check runs entirely server-side via `/api/me`. Neither secret is exposed in the client bundle.

---

## Participant Documentation

Participant prep guides are located in `docs/`:

* `docs/incident-commander-guide.md` — Prep guide for participants sitting in the Incident Commander role. Covers the IC role, telemetry indicators, NIST AI RMF scoring, overarching IC principles, and scenario-by-scenario briefings with stakeholder pressures, core dilemmas, and traps to avoid.
