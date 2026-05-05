# Cadenza

> **The sales copilot that lives in your Google Calendar and Gmail.**

Cadenza turns Google Calendar into a sales coach. **30 minutes before every meeting**, it researches the prospect on the live web, generates a one-page brief with cited "Why now?" buying signals, and emails it to you. **Inside Gmail**, it reads prospect replies, classifies sentiment + intent + buying signals, and suggests 2–3 ready-to-send drafts — alongside the *bad* draft most reps would write, struck through, so the value is visible in 2 seconds. **For stalled deals**, it tells you exactly when, where, and how to follow up.

> Built for the **Google Antigravity Hackathon 2026** · Vertical: AI-Powered Sales Automation & Persuasion

---

## ✨ What makes it iconic

1. **Calendar → Agent → Inbox loop.** The user never opens Cadenza. The agent triggers itself off real Calendar events and acts in real Gmail.
2. **"Why now?" buying signals with cited sources.** Every brief includes 1–3 timing triggers (funding rounds, exec changes, hiring spikes), each with a clickable Custom Search source. Click → real URL → instant credibility.
3. **Counterfactual coach.** Every drafted reply ships with the *bad* version labeled "what most reps would write" with a strikethrough. The contrast makes the value visible instantly.
4. **Voice Brief (🎧).** One button reads the brief aloud via Cloud Text-to-Speech — perfect for the AE walking from one meeting to the next.
5. **Confidence + provenance on every Gemini output.** Every claim carries a confidence score (0–1) and a source URL. No AI slop.

---

## 🧰 Google Services Used (9 + 1)

| # | Service | Where it's used |
|---|---|---|
| 1 | **Gemini API** (2.5 Pro + Flash) | All 4 reasoning calls — `lib/gemini.ts`, `lib/orchestrators/*.ts`. Structured output via `responseSchema` so we never parse free text. |
| 2 | **Google Calendar API** | List upcoming events + extract external attendees — `lib/calendar.ts`. |
| 3 | **Gmail API** | Read prospect threads, send drafted replies, deliver brief emails — `lib/gmail.ts`. |
| 4 | **Custom Search JSON API** | Ground prospect research with cited URLs — `lib/search.ts`. |
| 5 | **Cloud Run** | Hosting (single container, autoscale). See `Dockerfile`, `cloudbuild.yaml`. |
| 6 | **Cloud Scheduler** | `*/15 * * * *` brief sweep at `/api/cron/scan`. |
| 7 | **Firestore** (Native) | Briefs, dossiers, analyses, stalled deals, encrypted refresh tokens — `lib/firestore.ts`. |
| 8 | **Secret Manager** | OAuth + API keys mounted as Cloud Run env vars at deploy time — see `cloudbuild.yaml`. |
| 9 | **Cloud Text-to-Speech** | Voice Brief feature — `lib/tts.ts`, `app/api/brief/[eventId]/audio/route.ts`. |
| + | **Cloud Build** | GitHub push → Cloud Run via `cloudbuild.yaml`. |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                       Cloud Run (single service)                │
│  Next.js 16 App Router (TypeScript)                             │
│  ├── /                            Marketing landing             │
│  ├── /dashboard                   Today's briefs + stalled deals│
│  ├── /research                    On-demand prospect research   │
│  ├── /inbox                       Reply analyzer + drafts       │
│  ├── /brief/[eventId]             Full brief + Voice Brief btn  │
│  ├── /api/auth/[...nextauth]      Google OAuth (NextAuth v5)    │
│  ├── /api/research                POST: dossier generation      │
│  ├── /api/brief/[id]              GET: fetch / lazy-generate    │
│  ├── /api/brief/[id]/audio        GET: TTS → MP3                │
│  ├── /api/inbox/analyze           POST: analyze a Gmail thread  │
│  ├── /api/inbox/send              POST: send a drafted reply    │
│  └── /api/cron/scan               OIDC-protected, hit by Sched  │
└────────┬────────────────────────────────────────────────────────┘
         │
         ├─► Gemini 2.5 (Pro + Flash) — reasoning
         ├─► Custom Search JSON API   — grounding
         ├─► Calendar API             — events
         ├─► Gmail API                — threads / send
         ├─► Cloud Text-to-Speech     — voice brief
         ├─► Firestore (Native)       — persistence + cache
         ├─► Secret Manager           — keys
         └─► Cloud Scheduler          — 15-min cron
```

---

## 🔑 Approach & logic

- **Why Calendar-triggered?** A user never opens "another sales tool." But everyone opens their Calendar. By making the Calendar event the trigger, Cadenza becomes invisible — it just appears as a Gmail message 30 min before each meeting.
- **Why Cloud Scheduler over Calendar push notifications?** Push requires Workspace domain verification — too much friction for a 7-day build. A 15-min poll is reliable, free, and demos identically.
- **Why structured output everywhere?** Free-text parsing is the #1 source of AI app bugs. Every Gemini call uses `responseMimeType: "application/json"` + `responseSchema` and is then validated by Zod — so a malformed model response throws fast and never reaches the UI.
- **Why split `auth.config.ts` and `auth.ts`?** Next.js middleware (now "proxy" in 16) runs in the Edge runtime, which can't load Node-only modules like `@grpc/grpc-js` (used by Firestore). The slim `auth.config.ts` is edge-safe; the full `auth.ts` (with Firestore writes) is loaded only by API routes.
- **Why Demo Mode?** OAuth in Google Cloud Console "Testing" mode caps at 100 users. Judges who can't authenticate still see the full agentic flow on seeded fixtures via `?demo=1`.

---

## 🚀 Quick start

### Prerequisites

- Node.js 20+
- A Google Cloud project with billing enabled
- `gcloud` CLI authenticated
- A Google OAuth 2.0 Web client (Authorized redirect URI: `<NEXTAUTH_URL>/api/auth/callback/google`)
- A Custom Search Engine ID + API key ([create here](https://programmablesearchengine.google.com))
- A Gemini API key ([Google AI Studio](https://aistudio.google.com/app/apikey))

### Local development

```bash
npm install
cp .env.example .env.local        # fill in your keys
npm run dev                        # http://localhost:3000
```

In Demo Mode you can skip every key except `NEXTAUTH_SECRET` (any 32-byte string). Visit `http://localhost:3000/dashboard?demo=1`.

### Tests

```bash
npm run typecheck                  # tsc --noEmit
npm run test                       # 26 unit tests (Vitest)
npx playwright install --with-deps # one-time browser install
npm run test:e2e                   # demo-flow happy path + axe-core a11y on every page
```

### Deploy to Cloud Run (one-time setup)

```powershell
# Authenticate + select / create project
gcloud auth login
gcloud auth application-default login
gcloud config set project <YOUR_PROJECT_ID>

# Enable APIs
gcloud services enable `
  run.googleapis.com `
  cloudbuild.googleapis.com `
  artifactregistry.googleapis.com `
  firestore.googleapis.com `
  secretmanager.googleapis.com `
  cloudscheduler.googleapis.com `
  texttospeech.googleapis.com `
  customsearch.googleapis.com `
  generativelanguage.googleapis.com

# Bootstrap Firestore (Native mode)
gcloud firestore databases create --location=asia-south1

# Push your secrets
$env:NEXTAUTH_SECRET = (openssl rand -base64 32)
$env:TOKEN_KEY = (openssl rand -base64 32)
echo "$env:NEXTAUTH_SECRET" | gcloud secrets create nextauth-secret --data-file=-
echo "$env:TOKEN_KEY" | gcloud secrets create token-encryption-key --data-file=-
echo "<YOUR_GEMINI_KEY>" | gcloud secrets create gemini-key --data-file=-
echo "<YOUR_OAUTH_CLIENT_ID>" | gcloud secrets create google-oauth-id --data-file=-
echo "<YOUR_OAUTH_CLIENT_SECRET>" | gcloud secrets create google-oauth-secret --data-file=-
echo "<YOUR_CSE_ID>" | gcloud secrets create cse-id --data-file=-
echo "<YOUR_CSE_API_KEY>" | gcloud secrets create cse-key --data-file=-
```

### First deploy

```powershell
gcloud run deploy cadenza `
  --source . `
  --region asia-south1 `
  --allow-unauthenticated `
  --port 8080 `
  --min-instances 0 `
  --max-instances 4 `
  --memory 1Gi `
  --set-secrets "NEXTAUTH_SECRET=nextauth-secret:latest,GEMINI_API_KEY=gemini-key:latest,GOOGLE_CLIENT_ID=google-oauth-id:latest,GOOGLE_CLIENT_SECRET=google-oauth-secret:latest,GOOGLE_CSE_ID=cse-id:latest,GOOGLE_CSE_API_KEY=cse-key:latest,TOKEN_ENCRYPTION_KEY=token-encryption-key:latest" `
  --set-env-vars "DEMO_MODE_ENABLED=true,NODE_ENV=production"
```

Copy the URL the deploy emits. **Then re-run with `NEXTAUTH_URL` set:**

```powershell
gcloud run services update cadenza `
  --region asia-south1 `
  --set-env-vars "NEXTAUTH_URL=https://<your-cloud-run-url>"
```

### Wire Cloud Scheduler → cron endpoint

```powershell
# Service account that Scheduler uses to invoke /api/cron/scan with an OIDC token
gcloud iam service-accounts create cadenza-cron --display-name="Cadenza Cron"

# Grant it permission to invoke your Cloud Run service
gcloud run services add-iam-policy-binding cadenza `
  --region asia-south1 `
  --member="serviceAccount:cadenza-cron@<PROJECT>.iam.gserviceaccount.com" `
  --role="roles/run.invoker"

# Tell the app which SA is allowed
gcloud run services update cadenza `
  --region asia-south1 `
  --update-env-vars "CRON_INVOKER_SA=cadenza-cron@<PROJECT>.iam.gserviceaccount.com"

# Create the schedule
gcloud scheduler jobs create http cadenza-scan `
  --schedule="*/15 * * * *" `
  --uri="https://<cloud-run-url>/api/cron/scan" `
  --http-method=POST `
  --oidc-service-account-email="cadenza-cron@<PROJECT>.iam.gserviceaccount.com" `
  --oidc-token-audience="https://<cloud-run-url>" `
  --location asia-south1
```

---

## 🎬 Demo Mode

Append `?demo=1` to any URL to skip OAuth and use seeded fixtures:

- **Dashboard:** `https://<your-url>/dashboard?demo=1` — fully populated brief + stalled deals
- **Inbox:** `https://<your-url>/inbox?demo=1` — 5 prospect threads, each with sentiment, intent, drafted replies, and the counterfactual bad draft
- **Research:** `https://<your-url>/research?demo=1` — instant dossier from any input
- **Brief detail:** `https://<your-url>/brief/demo-evt-1?demo=1` — full brief + Voice Brief (🎧)

The demo flow exercises **every Google service** except live OAuth (Voice Brief still calls Cloud TTS at runtime).

### Keyboard shortcuts

- **⌘/Ctrl + K** — open the command bar (try `research acme.com` or `go to inbox`)
- **Tab / Shift+Tab** — every interactive element is keyboard-reachable
- **Esc** — close the command bar

---

## ♿ Accessibility

- shadcn/ui = Radix primitives → WAI-ARIA compliant by default
- All forms have associated `<label>`; status updates use `aria-live="polite"`
- Color contrast ≥ WCAG AA
- `prefers-reduced-motion` respected in `globals.css`
- Skip-to-content link in the root layout
- Verified: Playwright + axe-core scans every page for WCAG 2.1 AA violations and gates the build (`npm run test:e2e`)

## 🔐 Security

- **All secrets in Secret Manager** — no keys in the repo, only `.env.example` is committed
- **OIDC-verified cron endpoint** — `/api/cron/scan` rejects calls without a Google-signed token from the configured service account
- **Refresh tokens encrypted at rest** in Firestore using AES-GCM (`lib/crypto.ts`) with a key from Secret Manager
- **CSP-friendly + HSTS + frame-deny** security headers in `next.config.ts`
- **Zod validation** on every API boundary
- **No PII in logs** — Gemini calls log thread / event IDs only, never message bodies

## 🧪 Tests

| Suite | Tool | What it covers |
|---|---|---|
| Unit | Vitest | Zod schemas (good + bad inputs), prompt builders (cited sources, format), AES-GCM round-trip, Markdown stripper for TTS, demo fixtures conform to schemas |
| E2E | Playwright | Demo Mode happy path through landing → dashboard → brief → inbox (with counterfactual reveal) → research |
| A11y | axe-core | WCAG 2.1 AA scan on `/`, `/dashboard`, `/inbox`, `/research` — fails CI on any violation |

```bash
npm run typecheck
npm run test
npm run test:e2e
```

## 📋 Assumptions & limits

- OAuth app stays in **Testing** mode in Google Cloud Console. Add tester emails to access non-demo features. Verification requires a privacy policy page and a security review for sensitive scopes (Gmail), so the demo bundle ships with `?demo=1` instead.
- Custom Search JSON API has a **100-query/day** free quota; we cache dossiers per email-domain for 7 days in Firestore to stay within it.
- Cloud Run **min-instances=1** during the demo period costs ~$5/month — set to 0 to drop to free-tier (with a cold-start penalty).
- The `gemini-2.5-pro` model is used only for brief synthesis (the "expensive" call); everything else uses `gemini-2.5-flash` for cost.

## 📦 Repo rules (hackathon)

- Public, single branch (`main`), < 10 MB (no `node_modules` or `.next` committed)
- Built in Google Antigravity IDE
- Three submission attempts allowed; first attempt held in reserve

## 📄 License

MIT
