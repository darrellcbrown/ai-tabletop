# AI Governance Tabletop Engine

An interactive cybersecurity and AI governance tabletop simulator built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **OpenAI**, and **Firebase App Hosting**.

Step into the Incident Commander seat across 5 AI incident scenarios, manage competing executive and legal priorities in real time, and receive an After-Action Report (AAR) graded against **NIST AI RMF 1.0**, **NIST AI 600-1 (GenAI Profile)**, and **NIST CSF 2.0**.

---

## Core Features

* **5 AI Governance Scenarios:** Rogue Agent / Tool Abuse, Shadow AI Data Leak, Indirect Prompt Injection, Deepfake Executive Fraud, and Autonomous Workflow Error.
* **Dynamic LLM Game Master (`/api/turn`):** Enforces specificity, advances a simulated incident clock, tracks live risk telemetry, and roleplays stakeholders.
* **NIST After-Action Report (`/api/aar`):** Grades your completed transcript across *Govern, Map, Measure, and Manage & Respond* (0–12 scale), highlighting assumed vs. proven controls and top remediations.
* **Access Control:** Locked down with **Firebase Google Sign-In** and a server-side + client-side **email allowlist**.

---

## Project Structure

```text
ai-tabletop/
├── app/
│   ├── api/
│   │   ├── turn/route.ts      # Game Master simulation endpoint (auth-protected)
│   │   └── aar/route.ts       # NIST AAR grading endpoint (auth-protected)
│   └── page.tsx               # Login gate, Scenario Picker, and Tabletop UI
├── components/
│   └── AarModal.tsx           # NIST Scorecard modal
├── lib/
│   ├── aar.ts                 # AAR TypeScript interfaces
│   ├── auth-server.ts         # Firebase Admin token verification + allowlist
│   ├── firebase.ts            # Firebase client Auth initialization
│   └── scenario.ts            # 5 AI governance scenarios and TurnState types
├── apphosting.yaml            # Firebase App Hosting config & env variables
└── .env.local                 # Local secrets (git-ignored, never commit)
```

---

## Local Development

### 1. Configure Environment Variables
Create a `.env.local` file in the project root:

```env
OPENAI_API_KEY=your_openai_api_key
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=ai-tabletop-2026.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=ai-tabletop-2026
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
ALLOWED_EMAILS=iamdb247@gmail.com
NEXT_PUBLIC_ALLOWED_EMAILS=iamdb247@gmail.com
```

### 2. Install & Run
```powershell
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Verify Production Build Before Pushing
Always run a local production build before deploying to catch TypeScript or ESLint issues early:
```powershell
npm run build
```

---

## Managing Authorized Users

Access is controlled by a comma-separated email allowlist enforced on both the UI (`NEXT_PUBLIC_ALLOWED_EMAILS`) and the server API routes (`ALLOWED_EMAILS`).

To add or remove users:
1. Update both variables in `apphosting.yaml` (and `.env.local` for local testing):
   ```yaml
   env:
     - variable: ALLOWED_EMAILS
       value: "iamdb247@gmail.com,seconduser@gmail.com"
     - variable: NEXT_PUBLIC_ALLOWED_EMAILS
       value: "iamdb247@gmail.com,seconduser@gmail.com"
   ```
2. Commit and push to `main` so Next.js rebuilds with the updated allowlist.

---

## Deployment (Firebase App Hosting)

Every push to the `main` branch on GitHub automatically triggers a Cloud Build and deploys a new Cloud Run revision via **Firebase App Hosting**.

### Standard Deploy Workflow (PowerShell)
```powershell
git status
git add .
git commit -m "Describe your change"
git push origin main
```

### Rotating the OpenAI API Key
Secrets are stored in Google Cloud Secret Manager (never in `apphosting.yaml` or Git):
```powershell
firebase apphosting:secrets:set OPENAI_API_KEY
```

### Monitoring Rollouts
Open [Firebase Console](https://console.firebase.google.com) → **Build → App Hosting → Rollouts** to view build progress, Cloud Build logs, and your live `*.hosted.app` URL.

---

## Troubleshooting Quick Reference

| Issue | Fix |
| :--- | :--- |
| **`auth/unauthorized-domain`** | Add your live `*.hosted.app` domain (without `https://`) in **Firebase Console → Authentication → Settings → Authorized domains**. |
| **"Access Denied" after Google Sign-In** | Confirm your email is in both `ALLOWED_EMAILS` and `NEXT_PUBLIC_ALLOWED_EMAILS` in `apphosting.yaml`, then commit and push to trigger a rebuild. |
| **Build fails on Firebase** | Run `npm run build` locally in PowerShell to inspect the exact TypeScript/ESLint error. Ensure `new OpenAI()` is initialized *inside* `POST` handlers, not at the top of the file. |
| **Rollout didn't trigger** | Open **Firebase Console → App Hosting → Rollouts** and click **Create rollout** manually, or push an empty commit: `git commit --allow-empty -m "Trigger rollout" && git push origin main`. |