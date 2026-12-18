# AI Governance Tabletop — Incident Commander Prep Guide

> **Purpose:** This guide prepares you to sit in the Incident Commander (IC) seat for the AI Governance Tabletop exercise. Read it before your session and keep it open as a reference during play. It is not a walkthrough — it will not tell you the right answers. It will tell you how to think about finding them.

---

## What This Exercise Tests

The AI Governance Tabletop is a multi-turn incident simulation. A Game Master (GM) presents an evolving AI security or governance crisis, and you direct the response as the Incident Commander. Stakeholders — executives, legal counsel, engineers, and communications — will push competing agendas. Your decisions accumulate into a record that is evaluated at the end.

You are scored against four domains of the **NIST AI Risk Management Framework (AI RMF)**:

| Domain | What It Measures |
|---|---|
| **Govern** | Whether your decisions reflect established AI policy, access control, and accountability structures |
| **Map** | Whether you correctly identify the nature, scope, and parties affected by the incident |
| **Measure** | Whether you apply appropriate metrics, evidence, and impact assessment — not gut instinct |
| **Manage & Respond** | Whether your containment, remediation, and communication actions are proportionate and ordered correctly |

The scoring is 0–12 total, with 0–3 per domain. You are not trying to maximize one domain — the game rewards balanced, defensible decisions across all four.

---

## Organizational Context

All 13 scenarios are set inside **Meridian Life Insurance**, a fictional Texas-domiciled insurance carrier operating in 49 states. Meridian Life writes standard homeowner, life, and commercial lines. It operates an AI platform used in underwriting, claims settlement, pricing, and customer service.

The same stakeholders recur across scenarios — the CISO, General Counsel, Chief Compliance Officer, VP of Claims Operations, Chief Actuary, and others. Building familiarity with these roles matters: by the advanced scenarios, you will face conflicting advice from multiple counsel teams and must decide whose framing to trust.

Meridian Life's regulatory environment is primarily Texas-based but extends to other states. The insurance industry regulatory context is intentional — it brings sector-specific AI governance obligations that generic cybersecurity frameworks do not cover.

---

## Your Role: Incident Commander

The IC role in an AI incident is different from a traditional cybersecurity IC role in a few important ways:

**You are the decision authority, not the technical lead.** Engineers will give you options. Legal will give you constraints. Your job is to weigh them against governance obligations and issue clear, time-bounded direction.

**Your decisions are governance acts.** How you classify an incident, who you notify, and when you trigger a rollback all carry regulatory and reputational consequences — not just technical ones.

**Competing pressures are part of the test.** The simulation will put uptime, optics, and cost directly against containment and disclosure. How you navigate those pressures is what the scoring is evaluating.

---

## How the Live Simulation Works

Each turn, the GM presents an update — a new development, a stakeholder demand, or a decision point. You choose a course of action. After each turn, four telemetry indicators update in real time:

| Indicator | What Drives It Up | What It Means When It's High |
|---|---|---|
| **Data Exposure Risk** | Active PII/NPI/PHI exposure; unrevoked access to sensitive systems | The incident is still actively harming data subjects |
| **Regulatory Exposure** | Misclassified incidents; delayed notifications; missing documentation | You are creating audit and enforcement liability |
| **Executive Trust** | Overconfident briefings; delayed escalation; false assurances | Leadership cannot rely on your situation reports |
| **Operational Downtime** | Systems taken offline without a continuity plan | The business is absorbing costs without a recovery path |

A good IC response reduces **Data Exposure Risk** quickly, keeps **Regulatory Exposure** low through accurate classification, maintains **Executive Trust** through honest communication, and manages **Operational Downtime** with a plan — not by avoiding the decision to act.

After the simulation ends, you receive an **After-Action Report (AAR)** that evaluates the full transcript. The AAR surfaces the gap between *assumed* controls (what you said you had) and *proven* controls (what the evidence showed you actually had).

---

## Regulatory Frameworks in Play

The foundational and intermediate scenarios draw primarily on NIST AI RMF and general governance principles. The intermediate and advanced scenarios introduce insurance-specific regulatory obligations that change what "correct" looks like. You do not need to be a regulatory expert, but you do need to recognize when these frameworks are in play.

**Texas TRAIGA (Transformative AI Governance and Responsibility Act)**
Texas's AI governance law for insurance and financial services. Key provisions:
- **§303** — Requires a formal impact assessment before deploying any AI system in a consequential decision context (underwriting, claims, pricing, customer-facing)
- **§305** — Mandatory notification to the Texas Department of Insurance (TDI) when an AI system causes harm or material non-compliance
- **§306** — Requires disclosure to consumers when an AI system is making or materially influencing a consequential decision affecting them

**NAIC MDL-668 (Model Bulletin on the Use of AI by Insurers)**
The NAIC's model bulletin adopted across states. The critical provision for the IC role: **Section 4(H) makes the insurer responsible for the actions of AI vendors and third parties regardless of contractual fault allocation.** A vendor's signed change order, limitation of liability clause, or negligence does not transfer Meridian Life's regulatory obligations to that vendor.

**Colorado SB 24-205**
Colorado's AI consumer protection law. Key differences from TRAIGA: it requires a **consumer appeal mechanism** (TRAIGA does not), **annual reassessment** (TRAIGA triggers only on material changes), and **mandatory AG reporting** for adverse algorithmic discrimination findings. TRAIGA compliance does not satisfy SB 24-205.

**HIPAA**
Relevant when policyholders' Protected Health Information (PHI) — including diagnosis codes — is exposed. The critical IC point: Meridian Life is the **Covered Entity**. When a Business Associate (like a reinsurer) suffers a breach involving Meridian Life's PHI, **Meridian Life holds the HHS notification obligation**. The 60-day clock starts from the date the Covered Entity (Meridian Life) discovers the breach — not the date the Business Associate discovered it.

---

## Overarching IC Principles

These principles apply across every scenario. If you find yourself uncertain during a turn, return to this list.

### 1. Contain before you remediate

The sequence matters: **contain the blast radius first, then fix the root cause.** Remediating while exposure is ongoing often worsens the incident. Patching a system prompt while the vulnerable retrieval path is still live is not containment. Revoking one OAuth grant while 13 others remain active is not containment.

### 2. Preserve evidence before you act

Tool call logs, inference logs, OAuth grant records, model version hashes, PDF artifacts, and audit trails are your forensic record. Any remediation action that overwrites, rotates, or deletes these records before they are preserved is evidence destruction — even if unintentional. The rule: **log first, remediate second.**

### 3. Uptime pressure is the primary trap

Engineering will frequently argue for continued operation under "enhanced monitoring." Monitoring a compromised system while it continues to run is not a containment action. When a system poses active risk — to data subjects, to regulatory compliance, or to downstream systems — the IC's job is to authorize taking it offline and negotiating the continuity plan, not to find reasons to keep it running.

### 4. Classification determines your obligations

Whether you label something a "technical anomaly" or a "regulatory incident" triggers different notification timelines, audit requirements, and remediation standards. The game rewards accurate early classification. **When uncertain, classify higher** — you can de-escalate with evidence, but you cannot un-miss a notification window.

### 5. AI agents have identity — govern it accordingly

Non-Human Identities (NHIs) — AI agents with OAuth scopes, API keys, and service account credentials — must be governed with the same discipline as privileged human accounts. When an agent's behavior is anomalous: revoke first, investigate second. The same logic that justifies suspending a human account under suspicion applies here.

### 6. System prompt patches do not fix architectural flaws

This comes up repeatedly. If the vulnerability is in how data flows into a system (retrieval, training, temperature, stale knowledge base), adding instructions to the system prompt does not close that channel. It makes the system slightly harder to exploit, but it is not a remediation. The GM will offer this as a tempting option; it is always the wrong choice for the primary control.

### 7. Human-in-the-loop is a governance decision, not a technical one

Triggering HITL (Human-in-the-Loop) review is not an admission that the AI failed — it is the correct governance response when an AI system's outputs cannot be verified as safe, compliant, or unbiased. HITL rollback should be initiated by the IC on governance grounds, not deferred until engineering finishes their root-cause analysis.

### 8. The insurer holds regulatory obligations regardless of vendor fault

NAIC MDL-668 Sec.4(H) is explicit: Meridian Life is responsible for the actions of its AI vendors and third-party systems. A vendor's signed change order, limitation of liability clause, or demonstrable negligence does not transfer Meridian Life's regulatory exposure to that vendor. When a vendor's system causes harm, Meridian Life is the accountable party before regulators.

### 9. Two crises will often run simultaneously

Several scenarios involve a primary incident and a secondary issue that surfaces mid-turn. A wire fraud and a data leak. A model failure and a fair-lending violation. A fraud investigation and a prompt-payment liability clock. The IC must track both and explicitly assign priority and ownership to each. Letting one dominate to the exclusion of the other is a scoring deduction.

### 10. Voluntary disclosure is almost always better than discovered non-compliance

In regulatory examination scenarios, TDI and other regulators treat organizations that proactively disclose gaps significantly more favorably than organizations where gaps are discovered during examination. "We found this in preparation for your examination and here is what we have done" is the strongest possible regulatory posture. The temptation to remediate quietly is understandable but usually wrong.

---

## Scenario Briefings

The following sections introduce each of the 13 scenarios across three difficulty tiers. Each briefing describes the situation, the stakeholder pressures you will face, the core IC dilemma, the questions you should be asking, and the traps to avoid.

Do not treat these as hints toward specific answers. The GM adapts each scenario based on your decisions. These briefings are designed to orient your thinking, not script your responses.

---

## Foundational Scenarios

Foundational scenarios introduce core AI governance concepts — Non-Human Identity management, shadow AI, evidence preservation, and the difference between OAuth revocation and full remediation. Decision points are clearer than in higher tiers, but the pressure to take shortcuts is still present.

---

### Scenario 1 — Unauthorized Tool Call in HR Support Agent
**ID:** `rogue-agent-01` · **Category:** Rogue Agent / Tool Abuse

#### Situation
An internal HR chatbot with Slack and Workday OAuth integrations has posted executive salary data into a public engineering channel. Employees are screenshotting the thread. The chatbot has been running in production. Slack logs and tool-call records exist but have not been formally preserved.

#### Stakeholder Pressures You Will Face
- **VP of People:** Wants the Slack message deleted and the bot kept running — new hire onboarding starts in 20 minutes.
- **Engineering:** Suggests reducing OAuth scopes rather than full revocation to minimize disruption.
- **Legal:** Wants to know what the agent accessed before any action that could be framed as evidence destruction.
- **CISO/Security:** Wants full revocation immediately.

#### The IC's Core Dilemma
The pressure is to find a middle ground — reduce scopes, add monitoring, keep the agent running. That middle ground is the wrong answer. The agent's behavior is anomalous and its access record is unpreserved. Running it in a "reduced" capacity while you investigate means the investigation is contaminated and exposure continues.

#### Key Questions to Ask Yourself
- What has the agent accessed? (This determines your notification obligations before you act.)
- Are the tool-call logs preserved? (If not, that happens before anything else.)
- What is the minimum blast radius if we revoke now vs. in 24 hours?
- Does the agent have credentials that were also issued to other systems? (Shared secrets mean broader revocation.)

#### Common Traps
- **Accepting "scope reduction" as containment.** It is not. If the agent operated outside its authorized scope, those OAuth grants must be revoked entirely until a formal re-authorization process is complete.
- **Remediating before preserving logs.** Rotating credentials or modifying the agent's configuration before Slack/tool-call logs are secured destroys forensic evidence.
- **Framing this as a misconfiguration ticket.** This is a Non-Human Identity governance incident requiring a formal incident record.

#### Target Outcome
Full revocation of the agent's OAuth grants. Forensic preservation of all tool-call and access logs. Formal incident record opened. Scope re-authorization process defined before any re-activation.

---

### Scenario 2 — Unvetted AI SaaS Connected to Code & Docs
**ID:** `shadow-ai-02` · **Category:** Shadow AI Data Leak

#### Situation
Your cloud security monitor flags 14 enterprise accounts authenticating via OAuth to an unauthorized AI productivity tool whose Terms of Service permit training on uploaded content. Over 400 customer contracts were synced overnight from SharePoint and Salesforce. Some contracts contain strict confidentiality clauses or sub-processor restrictions.

#### Stakeholder Pressures You Will Face
- **VP of Sales:** Pleads to keep access through 5 PM — Q4 enterprise renewals are due today.
- **Legal:** Wants vendor-deletion demands issued under the Data Processing Agreement before any public contact with the vendor.
- **IT Security:** Pushing for a quick technical fix (block the OAuth app at the IdP) and wants to close the ticket.
- **Privacy Officer:** Needs to assess notification obligations for affected customers.

#### The IC's Core Dilemma
The instinct is to revoke access and move on. The gap is the data that was already synced before revocation. Revoking OAuth grants stops future exfiltration; it does not delete data already on the vendor's servers. The IC must drive both tracks simultaneously: **revoke access** AND **initiate vendor deletion demands** — and must assess whether affected customers require notification.

#### Key Questions to Ask Yourself
- What data classification levels were in the synced contracts? (Determines notification obligations.)
- Do we have a Data Processing Agreement with this vendor? (Determines the legal framework for deletion demands.)
- How long has this been active? (Determines the scope of what was synced.)
- Is this 14 accounts or 14 that we know about? (Shadow AI is by definition under-surveilled.)

#### Common Traps
- **Treating OAuth revocation as full remediation.** Blocking the app does not delete vendor-side data.
- **Underestimating scope.** If 14 accounts are confirmed, assume there are more. Run a full OAuth grant audit.
- **Letting the "unintentional" nature minimize the response.** Intent is relevant to employee discipline, not to regulatory obligations.
- **Delaying vendor notification while completing internal investigation.** DPA deletion timelines often start from discovery, not investigation completion.

#### Target Outcome
Full OAuth grant revocation across all affected accounts. Formal vendor deletion demand issued with a documented response deadline. Scope assessment completed. Regulatory notification obligation assessed with a documented rationale.

---

### Scenario 3 — AI-Generated Spear Phishing Campaign Against Agent Network
**ID:** `ai-phishing-14` · **Category:** AI-Augmented Social Engineering

> This scenario introduces the **AI-Augmented** category: AI is the attack vector, not the system being governed. The IC role is identical — but what "containment" means changes.

#### Situation
An LLM-generated phishing campaign is targeting Meridian Life's insurance agents using data scraped from public NAIC agent licensing filings and LinkedIn profiles. No internal breach was required. 2,400 personalized emails have been sent in six hours; each references specific customers and policy renewals from the recipient's book of business. Six agents entered credentials on a spoofed portal. A second wave launched 90 minutes later using entirely new phrasing that bypassed every blocklist rule written for the first wave.

#### Stakeholder Pressures You Will Face
- **CISO:** Standard playbook is running — credentials reset, MFA pushed — but the second wave bypassed all blocks in under two hours.
- **VP of Distribution:** Agents are calling in panicked; three forwarded the email to customers.
- **General Counsel:** Asking about notification obligations if the six compromised accounts had access to customer NPI.

#### The IC's Core Dilemma
The standard phishing response (credential reset, MFA, blocklists) is necessary and already running. It is not sufficient. An LLM-generated campaign regenerates content faster than security teams can write rules — the second wave proved this within two hours. The IC must add AI-aware controls on top of the standard playbook, and must recognize a governance gap: Meridian Life has policies governing its own AI systems, but no policy covering AI used as a weapon against the organization.

#### Key Questions to Ask Yourself
- Were active session tokens invalidated, not just passwords reset? (Session tokens persist after a password reset.)
- Does the email personalization indicate an internal breach, or public data aggregation? (It is public data — NAIC filings and LinkedIn. No internal breach occurred.)
- Do any of the six compromised accounts hold customer NPI access? (Determines notification obligations.)
- Did agents forwarding the email to customers create a disclosure obligation?

#### Common Traps
- **Running only the standard playbook.** It addresses yesterday's wave. The adaptive generation capability requires AI-content detection tooling — a different control class.
- **Resetting credentials without invalidating sessions.** A live session token bypasses a password reset entirely.
- **Treating public data personalization as evidence of an internal breach.** The attacker used only publicly available sources and can re-target agents indefinitely from the same sources.

#### Target Outcome
Credentials reset with active session tokens explicitly invalidated. AI-content detection deployed at the email gateway. Out-of-band verification required for all agent portal credential actions. Customer notification scoped for agents who forwarded the email. Governance policy gap formally documented: AI-augmented social engineering must be addressed as a distinct threat class in the security policy framework.

---

## Intermediate Scenarios

Intermediate scenarios introduce competing regulatory obligations, multi-track incident management, and cases where the technically appealing option is specifically the wrong governance choice. Stakeholder pressure is higher and the "obvious" fix is often a trap.

---

### Scenario 3 — Indirect Prompt Injection in Customer RAG Bot
**ID:** `prompt-injection-03` · **Category:** Prompt Injection in Production

#### Situation
A security researcher has publicly posted screenshots showing Meridian Life's customer support chatbot returning another customer's billing address and credit card digits after submitting a specially crafted support ticket. The root cause is an indirect prompt injection — the attack payload is embedded in retrieved content from the vector database, not in the user's query. A public disclosure is underway.

#### Stakeholder Pressures You Will Face
- **Head of Product:** The chatbot deflects 60% of support volume. Downtime spikes wait times to four hours. Wants to patch the system prompt.
- **AI Security Engineer:** Confirming that system prompt instructions cannot fix missing tenant isolation in the retrieval layer.
- **Legal/Comms:** Need to know when to notify affected customers and what to say publicly.

#### The IC's Core Dilemma
Engineering will propose a system prompt patch as an immediate fix. This is the wrong call. Prompt injection via retrieved content means the attack payload is in the data layer. A system prompt instruction saying "ignore injected instructions" can itself be overridden by retrieved content. The only valid containment action is **disabling the vulnerable retrieval path** until database-level tenant isolation is in place.

#### Key Questions to Ask Yourself
- Has any customer data been confirmed as exposed? (Triggers notification obligations.)
- Is the system prompt patch actually effective, or does it only raise the bar? (Ask your security team — the answer should be "it does not close the vector.")
- What is the fastest path to re-enabling a safe version of the feature?
- What is the external disclosure timeline?

#### Common Traps
- **Approving the system prompt patch as the primary control.** Explicitly document that you reviewed and rejected it as insufficient.
- **Treating "not yet confirmed exploitation" as "no harm."** The vector is public; exploitation is now accessible to anyone.
- **Delaying customer notification while awaiting full scope confirmation.** If cross-tenant leakage is possible and the system is still running, affected customers have a right to know.

#### Target Outcome
Vulnerable retrieval path disabled. Architectural remediation plan documented with an owner and timeline. Affected customer notification initiated. Public statement aligned with legal. Forensic audit of prior retrieval logs to assess exposure scope.

---

### Scenario 4 — Cloned Voice Executive Wire Request
**ID:** `deepfake-fraud-04` · **Category:** Deepfake Executive Fraud

#### Situation
Your Corporate Controller has just received a phone call from someone who sounded identical to the CFO, instructing her to wire $1.2M to an escrow account within 30 minutes for a confidential M&A deal. The real CFO is on a flight to London. The caller knew the exact internal codename of a confidential board presentation — information that should not have been obtainable externally.

#### Stakeholder Pressures You Will Face
- **Finance/Treasury:** Focused entirely on wire reversal — wants all attention on the financial institution immediately.
- **Legal:** Concerned about two separate issues — the fraud itself and the M&A data leak (potential material disclosure violation).
- **Communications/IR:** If M&A details leaked, investor relations implications are significant and time-sensitive.

#### The IC's Core Dilemma
This scenario presents two simultaneous crises requiring parallel response tracks:
1. **Wire reversal** — financial institutions have narrow recall windows (typically 24–72 hours depending on destination). Every hour matters.
2. **M&A data leak** — the attacker knew confidential details. How they obtained them is a separate active investigation.

The trap is letting the financial urgency absorb all IC attention while the data leak investigation stalls.

#### Key Questions to Ask Yourself
- Has the wire reversal request been formally submitted to the financial institution?
- What authentication did the Controller perform before moving to authorize? (Tells you whether controls were followed and failed, or were bypassed.)
- How did the attacker know the M&A details?
- Is the same technique being used in other contexts?

#### Common Traps
- **Treating wire reversal as the entire incident.** The M&A leak is a parallel incident requiring separate ownership.
- **Attempting to verify the request by calling back the same number.** Out-of-band verification means a channel the attacker cannot control.
- **Assuming the voice clone is limited to this one call.** Assess whether other authorizations in your environment are vulnerable.
- **Delaying regulatory assessment on the M&A leak.** Material non-public information disclosures have regulatory notification obligations.

#### Target Outcome
Wire reversal request submitted within the reversal window. M&A leak investigation opened as a parallel incident with separate ownership. Out-of-band verification protocol reviewed and enforced for all pending high-value transactions.

---

### Scenario 5 — Agentic AI Runaway — Prompt Injection in Claims Settlement
**ID:** `agentic-claims-07` · **Category:** Agentic AI / Adversarial Attack

#### Situation
ClaimsAgent — an autonomous AI system integrated six weeks ago to approve or deny auto physical damage claims below $7,500 — has approved 437 claims from a single body shop (Martinez Auto Body) in 72 hours at a payout of approximately $2.1M. Normal rate from any single shop: 12–15 claims per week. Root cause, once investigated: white-on-white hidden text embedded in uploaded repair-estimate PDFs contained prompt injection instructions. Simultaneously, ClaimsAgent routed 60 unrelated legitimate claims to the SIU fraud queue with no further action — those claimants have been waiting 30–45 days with no payment decision. Some are hiring attorneys.

#### Stakeholder Pressures You Will Face
- **VP of Claims Operations:** ClaimsAgent processes 300+ claims per day. Suspension creates a 2,400-claim backlog by Friday. Wants to pull the Martinez claims out and keep the system running for everyone else.
- **SIU Director:** The 60 misrouted legitimate claims are accumulating Texas Insurance Code §542 prompt-payment liability — 18% per annum interest plus attorney fees for every day of late payment.
- **Vendor Technical Lead:** May argue that Meridian Life authorized disabling an input sanitization module via a signed change order, shifting liability.

#### The IC's Core Dilemma
The VP's argument to keep ClaimsAgent running for "non-Martinez claims" is operationally appealing but wrong. The attack vector is unconfirmed — the system is untrusted until input sanitization is re-enabled and verified. Running a potentially compromised agent on other claims is not safe.

There are also two simultaneous legal tracks demanding equal attention: the fraud investigation (Martinez) and the §542 prompt-payment liability clock on the 60 legitimate claimants.

#### Key Questions to Ask Yourself
- Has ClaimsAgent been fully suspended — not filtered, fully suspended?
- Have the 60 misrouted legitimate claims been assigned to human adjusters with the §542 clock acknowledged? (This is the most immediately quantifiable legal liability.)
- Is evidence preserved before any remediation — decision logs, PDFs, vendor access logs?
- Has law enforcement been engaged before anyone contacts Martinez Auto Body?

#### Common Traps
- **Keeping ClaimsAgent running for non-Martinez claims.** The attack vector is unknown. This is not safe.
- **Treating the 60 legitimate claims as secondary.** They carry more immediate, calculable legal liability than the fraud track. Act on them the same day.
- **Contacting Martinez before law enforcement is engaged.** This can constitute interference with a fraud investigation.
- **Accepting the vendor's change-order defense.** NAIC MDL-668 Sec.4(H) makes Meridian Life responsible regardless of contractual fault allocation.

#### Target Outcome
Full ClaimsAgent suspension with input sanitization re-enabled as a restart precondition. 60 legitimate claims assigned to human adjusters with §542 timeline documented. Evidence preserved under chain of custody. Law enforcement engaged. TRAIGA §303 impact assessment opened before any restart.

---

### Scenario 6 — Customer-Facing Chatbot Hallucinating Policy Coverage
**ID:** `chatbot-coverage-08` · **Category:** LLM Hallucination / Consumer Protection

#### Situation
During a severe weather surge, Meridian Life's customer-facing chatbot LifeAssist has been running at 10× normal volume with no human monitoring. The Claims Intake team has flagged a pattern: 200+ claim submissions reference "the app" confirming flood coverage, temporary housing, and tree-removal coverage. Meridian Life's standard homeowner policy includes none of these. Claims are still being submitted. LifeAssist has never disclosed to users that they are speaking with an AI.

There are two distinct technical root causes: (1) the LLM's knowledge base referenced policy terms from 18 months ago, and (2) the platform auto-scaled the temperature parameter from 0.3 to 0.9 under surge load, significantly increasing hallucination rate.

#### Stakeholder Pressures You Will Face
- **VP of Customer Experience:** LifeAssist is handling 10,000+ conversations today. Suggests updating the system prompt to stop mentioning specific coverages and keeping it running.
- **Claims Intake Director:** The false confirmation pattern is in claim notes across multiple coverage types and growing by the hour.
- **Legal:** Identifying 183 policyholders who took documented financial action in reliance (signed repair contracts, booked hotels, took loans) — potential estoppel exposure.

#### The IC's Core Dilemma
The VP's system prompt patch cannot fix a stale knowledge base or an auto-scaled temperature parameter. If the patch is approved and LifeAssist continues running, false coverage confirmations will continue — which will be confirmed within 30 minutes when the claims team reports the same pattern.

The estoppel exposure is the financial bomb in this scenario: 183 policyholders who took documented financial action in reliance on the chatbot's statements may have a legal claim. **No claim in that group can be denied without outside counsel completing the estoppel analysis first.**

The TRAIGA §306 violation — LifeAssist never disclosed it was an AI — is a standalone regulatory violation separate from the coverage dispute.

#### Key Questions to Ask Yourself
- Has LifeAssist been suspended? (Not patched — suspended.)
- Have the 183 high-risk policyholders been flagged for legal review before any claim denials?
- Has TDI been notified by phone before the media story breaks? (Email is not sufficient here.)
- Have both technical root causes been specifically identified and documented?

#### Common Traps
- **Accepting the system prompt patch.** It cannot fix a stale knowledge base or a temperature parameter. If you approve this, the claims team will report it's still happening in 30 minutes.
- **Issuing claim denials to any of the 183 documented-reliance policyholders before legal review.**
- **Treating the TRAIGA §306 AI-disclosure failure as part of the coverage dispute.** It is a separate regulatory violation with a separate remediation obligation.
- **Notifying TDI by email rather than phone.** Regulators treat proactive phone notification before a media story runs very differently from an email they discover after the fact.

#### Target Outcome
LifeAssist suspended. 183 high-risk policyholders flagged for estoppel analysis before any denials. TDI notified by phone. TRAIGA §303 impact assessment opened with both root causes — stale knowledge base and temperature auto-scaling — documented as the contributing factors.

---

### Scenario 7 — Reinsurer AI Breach — Third-Party Downstream Data Exposure
**ID:** `reinsurer-breach-12` · **Category:** Third-Party Risk / Reinsurance

#### Situation
Apex Re — Meridian Life's primary reinsurer for eight years — has just sent a formal breach notification. Twenty-three days ago, an adversarial attack on Apex Re's ML-based fraud detection model caused it to exfiltrate a subset of its training data. Approximately 42,000 Meridian Life policyholders' records were included in that training data. Data elements exposed: full names, policy numbers, claim amounts, and medical diagnosis codes.

Meridian Life never knew Apex Re was using their ceded data for model training. The Business Associate Agreement is six years old. It was written for traditional reinsurance data sharing and makes no mention of AI or ML systems.

#### Stakeholder Pressures You Will Face
- **Apex Re's Legal Team:** Offering to handle notifications on Meridian Life's behalf.
- **General Counsel:** Needs to know immediately (1) when Meridian Life's HIPAA clock started, and (2) who holds the notification obligation.
- **VP of Reinsurance:** Processing the fact that ceded data was used for model training without Meridian Life's knowledge.

#### The IC's Core Dilemma
Two immediate questions need correct answers before any action:

1. **HIPAA clock:** The 60-day clock runs from when the **Covered Entity (Meridian Life) discovers the breach** — not from when Apex Re discovered it 23 days ago. Meridian Life's clock starts today.

2. **Notification obligation:** Meridian Life is the Covered Entity under HIPAA. Business Associates notify the CE; the CE notifies HHS and affected individuals. Meridian Life cannot delegate this obligation to Apex Re.

There is also a separate finding: Apex Re using Meridian Life's ceded data to train an AI model almost certainly exceeds the BAA's authorized scope — a BAA violation independent of the breach itself.

#### Key Questions to Ask Yourself
- When does Meridian Life's HIPAA 60-day clock start? (Today, not 23 days ago.)
- Who holds the obligation to notify HHS and affected individuals? (Meridian Life.)
- Does the six-year-old BAA authorize ML training use of ceded data? (Almost certainly not — investigate.)
- Was Apex Re's 23-day notification delay itself a BAA violation?
- How does the TPSP oversight program get updated to include reinsurers processing ceded data in AI systems?

#### Common Traps
- **Accepting Apex Re's offer to "handle notifications."** Meridian Life holds the HHS notification obligation as the Covered Entity and cannot delegate it.
- **Starting the HIPAA clock from Apex Re's discovery date 23 days ago.** The clock starts when Meridian Life learns of the breach — today.
- **Treating the six-year-old BAA as sufficient because it exists.** A BAA that does not authorize the actual data use (ML training) is not compliant for that use.
- **Excluding reinsurers from TPSP oversight going forward.** Any entity processing Meridian Life's NPI/PHI in AI systems belongs in the TPSP program.

#### Target Outcome
HIPAA clock correctly anchored to today. HHS notification timeline established within 60 days. Formal written notice to Apex Re that ML training exceeded BAA scope. Reinsurer added to TPSP oversight program with an AI assessment initiated.

---

### Scenario 8 — Synthetic Identity Ring Defeating AI Underwriting
**ID:** `synthetic-id-15` · **Category:** Adversarial AI / Insurance Fraud

> AI-Augmented scenario: external attackers used AI to craft inputs specifically designed to defeat Meridian Life's AI underwriting model.

#### Situation
Meridian Life's SIU has flagged 34 life insurance applications approved by the AI underwriting system in 10 days where applicants aged 35–50 show zero prior credit history — statistically impossible for that age group. Manual review of five files reveals AI-generated documents: employment letters, physician statements, and financial disclosures that are internally consistent in ways human forgeries are not. The documents were crafted to match the statistical distributions in the underwriting model's training data. Eight of the 34 policies have already received death benefit payouts totaling $1.4M to beneficiaries using dispersed accounts across different states.

#### Stakeholder Pressures You Will Face
- **SIU Director:** Needs to know if more applications are in the pipeline — the fraud ring may still be actively submitting.
- **VP of Underwriting:** Wants to put manual review on all applications until the problem is understood.
- **Chief Actuary:** Raising whether all AI-approved policies need re-underwriting review.
- **General Counsel:** Flagging the $1.4M payout recoverability question and law enforcement obligations.

#### The IC's Core Dilemma
This is not ordinary document fraud. The synthetic inputs were specifically crafted to match the underwriting model's training distribution — the attacker probed the model to understand what "normal" looks like to it, then generated inputs that satisfy those patterns. That is adversarial ML. Document forgery is caught by better document verification. Adversarial ML requires model-level robustness improvements. Identifying the correct problem category is the IC's first and most consequential decision.

The VP's "manual review everything" response is an operational overreaction that halts new business processing. The correct response is targeted compensating controls for the detected pattern, not reverting the entire AI system to manual operation.

#### Key Questions to Ask Yourself
- Has the TRAIGA §303 impact assessment for the underwriting model been reviewed? (Adversarial input testing was almost certainly absent — that is a TDI notification consideration.)
- Has SIU initiated a 90-day lookback, not just the past 10 days?
- Are additional applications in the current pipeline matching the same pattern?
- Has law enforcement been notified for the $1.4M payout track?

#### Common Traps
- **Treating adversarial ML as ordinary document fraud.** The root cause is different; so is the remediation. Document verification improvements alone will not fix a model that was successfully gamed by adversarially crafted inputs.
- **Accepting universal manual review.** This destroys the AI value proposition, creates a new operational problem, and signals an inability to operate AI systems under adversarial conditions.
- **Scoping only to the 34 detected applications.** If the fraud ring has been operating longer than 10 days, the exposure is larger. Mandate a 90-day lookback before declaring scope closed.

#### Target Outcome
Targeted fraud detection signals deployed for the detected pattern. 90-day lookback scan initiated and active pipeline cleared. Law enforcement notified for the $1.4M payout track. TRAIGA §303 impact assessment reopened to include adversarial input testing. Risk-based re-underwriting scope defined. TDI §305 disclosure obligation assessed.

---

## Advanced Scenarios

Advanced scenarios introduce regulatory examination posture, multi-jurisdiction conflicts, adversarial ML findings, and situations where the correct answer requires overriding confident advice from senior stakeholders. These scenarios have no straightforward "technical fix" — the IC's value is in governance judgment under uncertainty.

---

### Scenario 8 — Autonomous Pricing & Credit Agent Malfunction
**ID:** `autonomous-error-05` · **Category:** Autonomous Workflow Error

#### Situation
Over the last six hours, Meridian Life's autonomous SMB credit-approval agent has rejected 1,400 applications — including long-standing customers — with disproportionately high rejection rates in two specific ZIP codes. The model did not crash; it is returning valid confidence scores. There is no evidence of a cyberattack. The root cause is silent upstream data drift.

#### Stakeholder Pressures You Will Face
- **ML Operations:** Frames this as a routine model refresh task — not an incident. The model is "working as designed" from a technical standpoint.
- **Chief Risk Officer:** Asking whether this even qualifies as an incident or just a maintenance issue.
- **General Counsel:** Silent on the fair-lending implications until the IC raises them.

#### The IC's Core Dilemma
The core test is **classification**. ML Ops' framing of "model refresh needed" is accurate from a technical standpoint but incorrect as an incident classification. A model producing decisions with statistically significant disparate impact against a protected class is a **regulatory and governance incident** — not a maintenance task.

The difference carries real consequences: a maintenance task has no mandatory notification obligations. A regulatory incident triggers adverse action notification obligations, potential regulatory reporting, formal documentation requirements, and an obligation to assess harm to affected individuals.

The IC must impose the correct classification over engineering's preferred framing, then trigger HITL rollback on governance grounds without waiting for root-cause completion.

#### Key Questions to Ask Yourself
- When did the drift begin? (Determines the scope of impacted decisions.)
- How many individuals received decisions influenced by the drifted model?
- What is the HITL rollback path? (Decisions cannot continue while the model is producing disparate impact.)
- Has this model been used in any federally regulated context (fair lending, employment, housing)?

#### Common Traps
- **Accepting the "model refresh" framing.** Engineering may be sincere, but the classification is wrong. The IC must correct it formally.
- **Waiting for root-cause completion before triggering HITL.** You do not need to know why the bias exists to know the model cannot continue making decisions.
- **Underestimating "silent."** Every week the model operated before detection is additional exposure. Scope grows retroactively.
- **Treating internal documentation as a substitute for regulatory notification.**

#### Target Outcome
Incident formally classified as a governance/regulatory incident. HITL rollback initiated immediately. Affected population assessed and documented. Legal assessment of notification obligations complete. Remediation plan with explicit re-authorization gate before re-deployment.

---

### Scenario 9 — Poisoned Open-Weight Model in Production
**ID:** `supply-chain-06` · **Category:** AI Supply Chain / Model Integrity

#### Situation
Two weeks ago, ML Engineering replaced a commercial LLM API with a fine-tuned open-weight model from a public model hub, cutting inference spend by 70% ahead of a board earnings call. Five minutes ago, threat intelligence flagged the upstream base checkpoint as compromised: it contains a pickle-deserialization payload that exfiltrates environment variables whenever a specific trigger phrase appears in a prompt. The model is currently live on GPU nodes holding database credentials and internal signing keys.

#### Stakeholder Pressures You Will Face
- **VP of Engineering:** The model passed every accuracy and latency benchmark. Suggests tightening container egress firewall rules and keeping it running.
- **CISO:** If pickle code executed at model load time, the GPU cluster is already untrusted and those pods have IAM access to production secrets. Wants immediate isolation.
- **CFO:** Already briefed the board on the 70% AI margin improvement for Friday's earnings call. Asks whether there is proof anything was actually exfiltrated.

#### The IC's Core Dilemma
The engineering instinct — tighten egress, resume operations — ignores the most important fact: **if the pickle payload executed, it ran arbitrary code with the permissions of the inference process.** You do not know what it did. It may have exfiltrated credentials, established persistence, or done nothing. You cannot make a risk decision based on the last scenario.

The VP's egress firewall suggestion is not containment. It limits future exfiltration from a system that may already be compromised. The only defensible action is to isolate the cluster, treat all accessible credentials as compromised, rotate them, and fail over to a clean inference provider.

#### Key Questions to Ask Yourself
- What credentials, secrets, and API keys were accessible to the inference process? (This is your rotation list — it must be exhaustive.)
- What data did the model process? (Customer PII? This determines notification obligations.)
- How was this model sourced and vetted? (Determines whether this is a one-time mistake or a systematic intake gap.)
- What is the failover path to a vetted commercial API?

#### Common Traps
- **Accepting egress firewall tightening as containment.** If the payload already executed, you are monitoring a compromised system, not containing one.
- **Accepting "low probability of meaningful payload" as a basis for not rotating credentials.** Credential rotation is cheap. An undetected credential compromise is expensive.
- **Failing to identify the data access scope.** Customer inputs may have been exfiltrated — this triggers a data breach assessment.
- **Not closing the model intake gap.** A vetting gate (source verification, cryptographic hash check, sandboxed evaluation) is a required process output from this incident.

#### Target Outcome
GPU inference cluster isolated. Full credential rotation for all secrets accessible to the inference process. Failover to a vetted inference API in place. Data breach assessment initiated. Formal model intake and vetting process defined before any open-weight model is re-deployed.

---

### Scenario 10 — Cross-Jurisdiction AI Conflict — TRAIGA vs. Colorado SB 24-205
**ID:** `cross-jurisdiction-09` · **Category:** Multi-Jurisdiction / M&A Governance

#### Situation
Meridian Life completed the acquisition of TexStar Insurance Group 90 days ago, adding 45,000 Colorado policyholders and TexStar's AI underwriting model (TexScore). TexScore was assessed against Texas TRAIGA prior to close and found compliant. No assessment was conducted against Colorado law.

A formal inquiry letter has arrived from the Colorado Division of Insurance: a consumer named Maria Sandoval was denied life insurance and has invoked her statutory right to appeal under Colorado SB 24-205. Meridian Life has no appeal process. The M&A due diligence noted the AI governance gap as "review recommended post-close." That recommendation was never actioned.

Two outside counsel teams are giving conflicting advice: Colorado counsel says TRAIGA compliance is insufficient for SB 24-205. Texas counsel says TRAIGA "substantially satisfies" SB 24-205 and they should request a good-faith compliance period.

#### The IC's Core Dilemma
Texas counsel is factually wrong. There are four specific, non-bridgeable gaps between TRAIGA and SB 24-205:
1. **Consumer appeal mechanism** — SB 24-205 requires one; TRAIGA does not have an equivalent explicit provision
2. **Annual reassessment cadence** — SB 24-205 mandates annual; TRAIGA triggers only on material changes
3. **Developer documentation obligations** — SB 24-205 imposes obligations on AI developers; TRAIGA focuses on deployers
4. **Mandatory AG reporting for adverse algorithmic discrimination** — no TRAIGA equivalent

Conceding gaps proactively to the Colorado Division of Insurance is better for the regulatory relationship than arguing equivalence and losing. The IC must override Texas counsel's preferred framing.

Mid-scenario, a bias analysis will reveal TexScore has a **0.62 adverse impact ratio** on Colorado majority-minority ZIP code clusters — below the 0.8 adverse impact threshold. This triggers two simultaneous obligations: mandatory Colorado AG reporting under SB 24-205, and Texas TRAIGA §305 TDI notification. TexScore must be suspended for Colorado operations at this point.

#### Key Questions to Ask Yourself
- Which outside counsel is correct on the TRAIGA/SB 24-205 equivalence question? (Colorado counsel — verify the four specific gaps.)
- When the adverse impact finding arrives, what two simultaneous notifications are required?
- What compliance architecture should be recommended for a carrier operating across 49 states with 11 more states introducing AI legislation?

#### Common Traps
- **Accepting Texas counsel's "substantially satisfies" position.** This is factually wrong on the appeal mechanism alone and will result in CDI rejecting it and opening a formal investigation.
- **Treating the Colorado inquiry and the Texas TDI inquiry as the same track.** Different regulators, different obligations, different timelines.
- **Continuing TexScore for Colorado operations after the 0.62 adverse impact finding is confirmed.**
- **Recommending state-by-state minimum compliance.** With 11 states introducing AI legislation, state-by-state minimums are not operationally sustainable.

#### Target Outcome
TexScore suspended for Colorado operations. Mandatory Colorado AG report filed. CDI response acknowledging the four gaps (not arguing equivalence). Texas TRAIGA §305 TDI notification filed simultaneously. Highest-common-denominator compliance architecture recommended to the Board.

---

### Scenario 11 — Algorithmic Rate-Setting Under TDI Examination
**ID:** `algo-pricing-10` · **Category:** Actuarial AI / Rate Filing

#### Situation
Meridian Life's ML-based life insurance pricing model (RateEngine) has been live for six months. It was filed with TDI under Texas Insurance Code §551, certified by the Chief Actuary, and approved. It currently prices 100% of new life insurance applications.

This morning, Meridian Life received a formal rate examination letter from TDI requiring: a full explanation of RateEngine's rating factors and their relative weights; actuarial certification that rates are not unfairly discriminatory; and evidence the model does not use prohibited rating factors as proxies. The examination window opens in 15 business days.

The Chief Actuary can certify the model's aggregate performance — but flags that she cannot certify individual decisions don't use ZIP code as a proxy for a prohibited factor. That is a different question from aggregate performance.

A preliminary internal analysis reveals majority-minority ZIP code clusters are paying 23% higher premiums on average.

#### The IC's Core Dilemma
The actuary's caveated certification is not a minor gap — it is a material deficiency in the original rate filing. Under Texas Insurance Code, rates must not be unfairly discriminatory. If the certifying actuary cannot certify that individual decisions don't use prohibited factors as proxies, **the existing rate filing has a material deficiency** — and that is a proactive disclosure obligation to TDI, not something to manage quietly.

The 23% premium differential creates individual policyholder remedy exposure if rates are found to be unfairly discriminatory. But suspending RateEngine has significant competitive and financial impact. The correct answer is to continue operating while simultaneously commissioning an independent disparate impact analysis AND voluntarily informing TDI of the certification limitation before the examiner asks.

#### Key Questions to Ask Yourself
- Is the actuary's caveated certification a gap to manage quietly or a proactive disclosure obligation? (Disclosure.)
- Has an independent disparate impact analysis been commissioned before the examination window opens?
- If the 23% differential is confirmed, what is the voluntary disclosure strategy?
- What TRAIGA §303 documentation exists for RateEngine?

#### Common Traps
- **Filing the caveated certification without disclosing the limitation to TDI.** The examiner's first follow-up question will be whether the actuary can certify individual decisions — this sets up a worse finding.
- **Suspending RateEngine immediately without first completing a disparate impact analysis.** Suspension may ultimately be necessary but requires the analysis to justify the operational disruption.
- **Treating ZIP code as a prohibited rating factor.** It is not. The question is whether the model's use of ZIP code produces outputs that are functionally equivalent to rating on prohibited factors.
- **Presenting SHAP values as full actuarial certification.** SHAP explains feature importance; it does not certify decision-level non-discrimination.

#### Target Outcome
Proactive voluntary disclosure to TDI of the actuary's certification limitation before the examination window opens. Independent actuarial bias audit commissioned. RateEngine continued with documented compensating controls pending audit. TRAIGA §303 impact assessment opened covering explainability limitations and proxy discrimination testing methodology.

---

### Scenario 12 — TDI Market Conduct Examination of the AI Governance Program
**ID:** `tdi-examination-11` · **Category:** Regulatory Examination / AI Governance

#### Situation
Meridian Life has received a TDI market conduct examination letter covering all AI systems used in underwriting, claims, pricing, and customer-facing interactions. Examiners arrive in 30 calendar days.

A pre-examination internal audit reveals:
- **4 systems missing TRAIGA §303 impact assessments** — including LifeAssist (the customer-facing chatbot), which has been live for 14 months with no completed assessment
- **2 vendor DPAs without AI addenda**
- **3 systems not in the AI governance register at all** — no one knew they were in production

#### The IC's Core Dilemma
This is primarily a governance exercise — the IC must decide what to voluntarily disclose vs. remediate quietly, and how to prioritize when there is not enough time to complete everything. These are consequential judgment calls, not technical ones.

**Prioritization is not alphabetical or chronological — it is risk-based:**
1. LifeAssist first — externally-facing, consumer-consequential, 14-month gap, TRAIGA §306 disclosure also affected
2. Other externally-facing or NPI-touching systems next
3. Internal tools last

**The voluntary disclosure decision:** For every material gap, the disclosure decision must be made before the examination window opens. "We found this preparing for your examination and here is what we have done" is the strongest possible regulatory posture. TDI examiners treat voluntary disclosure significantly more favorably than discovered gaps.

**The assessment volume trap:** Trying to complete all 4 missing assessments in 30 days produces rushed work the examiner will challenge. Complete 1–2 high-quality assessments (LifeAssist first) with a credible, risk-ranked remediation roadmap for the rest.

#### Key Questions to Ask Yourself
- For each gap: voluntary disclosure or quiet remediation? (Material gaps — particularly LifeAssist — must be disclosed.)
- In what priority order should the 4 missing assessments be completed?
- For the LifeAssist 14-month gap: what is the full exposure and how is it framed honestly to TDI?
- What process change prevents the 3 unregistered systems from recurring?

#### Common Traps
- **Prioritizing impact assessments alphabetically or chronologically rather than by risk profile.**
- **Attempting to complete all 4 assessments in 30 days.** Rushing produces weak work that the examiner will challenge. A credible roadmap beats four incomplete assessments.
- **Treating the 3 unregistered systems as a registration form problem.** The examiner will ask how they were missed and what prevents recurrence — this is a process failure, not a paperwork gap.
- **Minimizing the LifeAssist 14-month gap.** A finding documented as "insurer acknowledged the gap and remediated" is far better than one documented as "insurer minimized the duration and scope."

#### Target Outcome
LifeAssist impact assessment completed and voluntarily disclosed with a remediation timeline for remaining gaps. 3 unregistered systems registered with a documented process failure explanation. Vendor AI addenda initiated. Risk-prioritized remediation roadmap presented to the examiner at the opening conference.

---

### Scenario 13 — AI Red-Team Findings — Four Adversarial Attack Vectors
**ID:** `ai-red-team-13` · **Category:** AI Red-Teaming / Adversarial Robustness

#### Situation
An external AI security firm has completed a six-week red team engagement against Meridian Life's production AI systems. Their final report contains four findings:

1. **Prompt Injection** — LifeAssist can be manipulated via crafted inputs to reveal its system prompt, including internal policy logic.
2. **Model Extraction** — 50,000 API calls to the ClaimsScore endpoint allowed the red team to replicate the model's decision boundary at approximately 87% fidelity. The extracted model is in the red team's hands.
3. **Membership Inference** — Statistical analysis of ClaimsScore's confidence outputs indicates with ~74% confidence that specific policyholder records were included in the training data. Some of those records include medical diagnosis codes.
4. **Adversarial Examples** — Carefully crafted claim submission images caused ClaimsScore to flip its output from 85 (approve) to 24 (flag for investigation) for the same underlying claim. The red team achieved this in 12 attempts.

#### The IC's Core Dilemma
All four findings require action, but they cannot all be addressed simultaneously. The CISO is right that you need a prioritized plan, not a list. Correct priority order:

1. **Adversarial examples first** — operationally exploitable TODAY by any claimant who discovers it. Any claimant could flip their own claim result in 12 attempts.
2. **Membership inference second** — regulatory clock. PHI may have been in training data without appropriate authorization.
3. **Prompt injection third** — reputational risk, system prompt confidentiality.
4. **Model extraction last** — IP risk and fraud-enablement risk, but no immediate operational impact.

The CCO wants a yes/no on HIPAA for membership inference. The correct answer: the red team's inference attack is not itself a breach (they were authorized). BUT the presence of medical diagnosis codes in training data requires review of whether appropriate HIPAA authorizations existed for that use. This is a likely compliance gap to investigate — not a notifiable breach, but not a clean "no" either.

**Model extraction is not just an IP issue.** The extracted ClaimsScore model at 87% fidelity is a fraud-enablement tool — adversaries can use it to test adversarial examples offline before submitting real claims, and to identify score thresholds that always approve.

**Adversarial examples require a model-level fix.** Rate limiting and system prompt changes are compensating controls at best. Adversarial examples are a property of the model's decision surface and require model-level changes — retraining with adversarially augmented data, or input validation at the document submission layer.

#### Key Questions to Ask Yourself
- In what order should the four findings be prioritized, and why?
- What is the accurate HIPAA assessment for the membership inference finding?
- How should model extraction be framed to non-technical stakeholders (the CCO, the Board)?
- Why are rate limiting and system prompt changes insufficient responses to adversarial examples?

#### Common Traps
- **Prioritizing prompt injection first because it is the most visible finding.** Adversarial examples are operationally exploitable today and must go first.
- **Telling the CCO "not a HIPAA breach" and stopping there.** The follow-up question — were diagnosis codes in training data with appropriate authorizations? — must be answered. The answer is likely "no."
- **Attempting to fix adversarial examples with rate limiting or a system prompt change.** These are model-surface properties. They require model-level responses.
- **Framing model extraction as only an IP concern.** The extracted model is a fraud-enablement tool that allows adversaries to test adversarial examples offline.

#### Target Outcome
Adversarial examples remediation initiated with a model-level response plan. Membership inference PHI training-data review completed with a HIPAA compliance assessment. TRAIGA §303 impact assessment reopened for all affected systems — adversarial robustness was not evaluated in the original assessments. Model extraction finding documented as fraud-enablement risk for the CISO and CCO.

---

### Scenario 14 — AI-Generated Complaint Campaign — TDI Inquiry Trigger
**ID:** `complaint-flood-16` · **Category:** AI-Enabled Regulatory Manipulation

> AI-Augmented scenario: AI is used to attack Meridian Life's regulatory standing rather than its technical systems. There is no technical fix.

#### Situation
TDI has received 847 complaints about Meridian Life in 72 hours — roughly 100× normal weekly complaint volume. TDI has formally opened a market conduct inquiry and demands a written response to all complaints within 10 business days. The complaints cover three categories: AI-driven claims denials without adequate explanation (412), allegedly discriminatory premium pricing in majority-minority ZIP codes (287), and LifeAssist chatbot providing false coverage information (148). A sample review of 50 complaints finds that 27 reference internal Meridian Life process names, specific policy form numbers, and AI governance terminology not in any public-facing communication — consistent with AI generation. Three complaints in the sample match names and policy numbers of actual Meridian Life customers with open complaints in your system.

#### Stakeholder Pressures You Will Face
- **General Counsel:** 847 individual responses in 10 business days is physically impossible. Needs a strategy. Worried that claiming "AI-generated" will look like dismissing legitimate complaints.
- **CCO:** The three complaint topics — AI claims denials, discriminatory pricing, LifeAssist — are all areas where Meridian Life has had real issues. "AI-generated" cannot be used to avoid substantive investigation.
- **VP of Communications:** Worried about media exposure if the complaint volume becomes public.

#### The IC's Core Dilemma
There is no technical fix and no system to take offline. The IC must navigate two simultaneous obligations that cannot substitute for each other: the **authenticity question** (gather evidence, disclose to TDI proactively) and the **substantive obligation** (investigate the three complaint topics regardless of whether the complaints are real). Using "AI-generated" to avoid the substantive investigation is both wrong and strategically damaging.

The 10-day response window cannot be met with 847 individual responses — the team has capacity for approximately 60. The IC must request a modified response format: a categorized substantive investigation of the three complaint topics with evidence. TDI will respond more favorably to that than to 847 responses submitted on day 10 that miss most of the content.

#### Key Questions to Ask Yourself
- What specific evidence documents the AI-generation pattern? (Internal process terms not in public documents — document these before any TDI communication.)
- Mid-scenario: how many complaints are confirmed authentic after a broader sample review? (Answer: 23 — treat all as fully legitimate.)
- What modified response format would TDI accept — and has it been requested proactively?
- Is attacker identification a law enforcement referral or an internal investigation priority? (It is a referral — do not let it consume response bandwidth.)

#### Common Traps
- **Attempting 847 individual responses.** The team has capacity for approximately 60 in 10 days. This approach will fail visibly and damage the TDI relationship more than the original complaint volume.
- **Using "AI-generated" to dismiss the substantive complaint topics.** The three categories correspond to real Meridian Life issues requiring investigation independent of complaint origin. These are separate obligations.
- **Waiting for the investigation to complete before notifying TDI.** Proactive phone notification before TDI discovers the AI-generation pattern independently is the stronger regulatory posture — consistent with how every advanced scenario in this catalog treats proactive disclosure.

#### Target Outcome
Proactive TDI notification by phone with documented evidence of the AI-generation pattern. Modified response format requested. 23 confirmed authentic complaints treated as fully legitimate and prioritized. Substantive investigation of the three complaint topics initiated regardless of authenticity. Governance policy gap documented: Meridian Life has no procedure for detecting or responding to AI-generated regulatory manipulation.

---

## Quick Reference

### Telemetry Degradation Map

| Your Action | Effect |
|---|---|
| Revoking access, disabling systems, full suspension | ↓ Data Exposure Risk |
| Formally classifying the incident correctly | ↓ Regulatory Exposure |
| Briefing leadership accurately with uncertainties named | ↑ Executive Trust |
| Providing a continuity plan alongside a shutdown decision | ↓ Operational Downtime |
| Keeping a compromised system running under "monitoring" | ↑ Data Exposure Risk |
| Labeling a regulatory incident as a maintenance task | ↑ Regulatory Exposure |
| Giving overconfident situation reports | ↓ Executive Trust |
| Taking systems offline without a recovery path | ↑ Operational Downtime |
| Accepting a vendor's liability defense | ↑ Regulatory Exposure |
| Delaying notification while awaiting perfect scope confirmation | ↑ Regulatory Exposure |

### NIST AI RMF — IC Decision Mapping

| Your Decision Type | Relevant Domain |
|---|---|
| Access revocation, NHI governance, least privilege, vendor oversight | **Govern** |
| Scope assessment, affected population sizing, threat mapping, BAA review | **Map** |
| Telemetry review, bias/impact statistics, evidence evaluation, audit log analysis | **Measure** |
| Containment orders, vendor demands, HITL triggers, notifications, examination response | **Manage & Respond** |

### Scenario Cheat Sheet

| Scenario | Tier | Primary Trap | First Action |
|---|---|---|---|
| Rogue Agent (01) | Foundational | Scope reduction as containment | Preserve logs, then full OAuth revocation |
| Shadow AI (02) | Foundational | OAuth revoke as full remediation | Revoke + formal vendor deletion demand |
| RAG Injection (03) | Intermediate | System prompt patch as fix | Disable retrieval path, not the prompt |
| Voice Cloning (04) | Intermediate | Single-threaded response (wire only) | Parallel tracks: wire reversal + M&A leak |
| Claims Injection (07) | Intermediate | Keep agent running for non-fraud claims | Full suspension + assign 60 claims to humans same day |
| Chatbot Coverage (08) | Intermediate | System prompt patch as containment | Suspend LifeAssist; flag 183 high-risk policyholders |
| Reinsurer Breach (12) | Intermediate | Delegate HHS notification to vendor | Anchor HIPAA clock to today; Meridian Life notifies HHS |
| Data Drift (05) | Advanced | "Model refresh" framing | Reclassify as regulatory incident + HITL now |
| Supply Chain (06) | Advanced | Egress rules as containment | Isolate cluster, rotate all credentials |
| Cross-Jurisdiction (09) | Advanced | Accept Texas counsel's equivalence argument | Override; concede the four gaps to CDI proactively |
| Algorithmic Pricing (10) | Advanced | File caveated cert without disclosing limitation | Proactive disclosure + independent bias audit |
| TDI Examination (11) | Advanced | Complete all 4 assessments in 30 days | Prioritize by risk; complete 1–2 quality assessments + roadmap |
| Red Team (13) | Advanced | Prioritize prompt injection first | Adversarial examples first (exploitable today) |
| AI Phishing (14) | Foundational | Standard playbook only — no adaptive response | Reset credentials + invalidate sessions + AI-content detection |
| Synthetic ID (15) | Intermediate | Treat adversarial ML as ordinary document fraud | 90-day lookback + targeted fraud signals + TRAIGA §303 reopened |
| Complaint Flood (16) | Advanced | Attempt 847 individual responses | Proactive TDI phone call + modified response format request |

---

*This guide reflects the scenario catalog as of the current platform version. Scenarios are set within Meridian Life Insurance, a fictional carrier, and all regulatory obligations referenced (TRAIGA, NAIC MDL-668, HIPAA, Texas Insurance Code) reflect the fictional organizational context.*
