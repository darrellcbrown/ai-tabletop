# AI Governance Tabletop Engine

An interactive incident response simulation platform designed to train AI security analysts, Incident Commanders, and governance leaders against realistic AI-specific threats. Powered by an LLM Game Master, live risk telemetry, and automated After-Action Report (AAR) grading aligned to the **NIST AI RMF (Govern, Map, Measure, Manage & Respond)**, **NIST AI 600-1**, and **NIST CSF 2.0**.

---

## Key Features

* **6 High-Fidelity AI Incident Scenarios:** Interactive multi-turn simulations featuring competing executive, legal, engineering, and security stakeholder pressures.
* **Pre-Brief / Focus Guides:** Slide-over drawer (`lib/scenario-guides.ts`) accessible from both the Scenario Picker and mid-simulation header, outlining the core governance challenge, target end-state, NIST focus areas, and common traps.
* **Live Risk Telemetry:** Tracks Data Exposure Risk, Regulatory Exposure, Executive Trust, and Operational Downtime across every turn.
* **Automated NIST AAR Grading:** Evaluates the full simulation transcript and hidden Game Master notes on a 0–12 scale (0–3 per NIST domain), surfacing *Assumed vs. Proven* control gaps and prioritized remediations.
* **Firestore Persistence (`ai-tabletop`):** Automatically logs completed runs, scores, telemetry, AARs, transcripts, and GM notes to Cloud Firestore.
* **Admin Analytics Dashboard (`/admin`):** Role-restricted dashboard with KPI summaries (completed runs, average NIST score, proficiency rate, weakest domain), scenario filtering, CSV export, and a clickable run-inspection modal with **NIST AAR Details** and **Full Transcript** tabs.
* **Allowlist Access Control:** Google Sign-In via Firebase Auth restricted to explicitly allowlisted analyst (`ALLOWED_EMAILS`) and administrator (`ADMIN_EMAILS`) emails.

---

## Scenario Catalog

| Scenario ID | Title | Category | Core Governance & Security Challenge |
| :--- | :--- | :--- | :--- |
| `rogue-agent-01` | Over-Privileged HR Agent | Agent Permissions / NHI | Revoking over-broad Workday OAuth scopes and preserving Slack/tool-call forensics under uptime pressure. |
| `shadow-ai-02` | Unauthorized Shadow AI Sync | Shadow AI / Data Exfiltration | Globally revoking OAuth grants across 14 enterprise accounts and coordinating Legal vendor-deletion demands. |
| `prompt-injection-03` | RAG Tenant Isolation Failure | RAG Security / Prompt Injection | Disabling vulnerable RAG retrieval rather than relying on system-prompt patches during a live public disclosure. |
| `deepfake-fraud-04` | Executive Voice Cloning Wire Fraud | AI-Enabled Social Engineering | Halting a $1.2M wire via out-of-band verification while investigating the underlying leak of confidential M&A details. |
| `autonomous-error-05` | Silent Data Drift & Disparate Impact | Model Drift / AI Fairness | Classifying non-malicious upstream data drift as a formal governance/fair-lending incident and triggering HITL rollback. |
| `supply-chain-06` | Poisoned Open-Weight Model in Production | AI Supply Chain / Model Integrity | Isolating a GPU inference cluster running a pickle-backdoored checkpoint, rotating secrets, and failing over to a vetted API. |

---

## Architecture & Key Files

* **Framework:** Next.js (App Router) + Tailwind CSS
* **Authentication:** Firebase Authentication (Google Sign-In)
* **Database:** Cloud Firestore (named database ID: `ai-tabletop`, collection: `tabletop_runs`)
* **Hosting:** Firebase App Hosting

```text
├── app/
│   ├── page.tsx                  # Scenario Picker, Pre-Brief Drawer, & Active Simulation UI
│   ├── admin/page.tsx            # Admin Analytics Dashboard, CSV Export, & Run Inspection Modal
│   └── api/
│       ├── turn/route.ts         # Game Master turn simulation endpoint
│       ├── aar/route.ts          # NIST AAR grading & Firestore persistence endpoint
│       └── admin/runs/route.ts   # Admin-only Firestore analytics retrieval endpoint
├── components/
│   └── AarModal.tsx              # Analyst After-Action Report modal
└── lib/
    ├── auth-server.ts            # Firebase Admin SDK, allowlist/admin checks, & Firestore ("ai-tabletop")
    ├── firebase.ts               # Firebase client SDK initialization
    ├── scenario.ts               # All 6 scenario definitions & initial states
    ├── scenario-guides.ts        # Pre-Brief / Focus Guide content for all 6 scenarios
    └── aar.ts                    # AAR TypeScript interfaces