# LinkedIn Post — Cadenza @ Google Antigravity Hackathon

> Post this from your LinkedIn profile after the demo URL is live. Submission requires the post URL.

---

## Version A — short (best for LinkedIn engagement)

🎯 What if your Google Calendar prepared you for every sales meeting, and your Gmail told you how to close every deal?

That's **Cadenza** — built in 7 days for the Google Antigravity Hackathon.

✨ One agentic loop. Nine Google services:
🔹 Gemini 2.5 (Pro + Flash) for reasoning
🔹 Calendar API → triggers a brief 30 min before every meeting
🔹 Custom Search → grounds every "Why now?" claim in a real URL
🔹 Gmail → reads prospect replies, sends one-click drafts
🔹 Cloud Text-to-Speech → "🎧 Listen on the way to the meeting"
🔹 Firestore + Secret Manager + Cloud Run + Cloud Scheduler

The differentiator that took 30 minutes to build and gets the loudest reaction: every drafted reply ships next to the *bad* version most reps would write — struck through, with a one-line diagnosis. Watching someone's face change when they see the contrast is the whole pitch.

🔗 Live demo (try `?demo=1` to skip auth): <YOUR_CLOUD_RUN_URL>/dashboard?demo=1
💻 Code: <YOUR_GITHUB_URL>

#GoogleAntigravity #Gemini #CloudRun #AI #SalesAutomation

---

## Version B — long (better if you want to show thinking)

Most "AI sales tools" are a textarea and a "rewrite my email" button. They make every cold message sound the same — and prospects can tell.

So I built something different for the Google Antigravity Hackathon:

**Cadenza** turns Google Calendar into a sales coach. You don't open another app. You go to your Calendar. You go to Gmail. The agent does the rest.

→ 30 min before every meeting: Cloud Scheduler triggers a sweep. Calendar API surfaces the next external attendee. Custom Search grounds the prospect dossier in real, cited URLs (funding rounds, exec changes, hiring signals). Gemini 2.5 Pro synthesizes a one-page brief. Gmail API delivers it to your inbox. Cloud Text-to-Speech generates an audio version for the walk between meetings.

→ For every prospect reply: Gemini 2.5 Flash classifies sentiment + intent + buying signals (with calibrated confidence scores). The UI shows you 2–3 ready-to-send drafts — and the *bad* draft most reps would write, struck through, with a one-line diagnosis of why it's bad.

→ For every stalled thread: an automatic cadence planner picks the next-touch date, channel, and tone, then drafts the message. Threads idle 30+ days get a graceful break-up note.

The honest trick: nothing here is novel in isolation. The thing that makes it feel like a real product is the loop — Calendar fires the agent, Gemini reasons, Search grounds, Gmail acts, Firestore remembers. Nine Google services in one coherent flow.

Stack: Next.js 16 + TypeScript + NextAuth v5 + Tailwind v4 + shadcn/ui + Zod (structured Gemini outputs everywhere). Deployed as a single Cloud Run container behind Cloud Build CI/CD. WCAG 2.1 AA verified by axe-core.

🔗 Live demo: <YOUR_CLOUD_RUN_URL>/dashboard?demo=1
💻 Code: <YOUR_GITHUB_URL>

#GoogleAntigravity #Gemini #CloudRun #SalesAI #AgenticAI

---

## Submission checklist (paste at the top of the post once filled)

- [ ] GitHub URL: `https://github.com/<you>/cadenza`
- [ ] Cloud Run URL: `https://cadenza-xxxxx.<region>.run.app`
- [ ] LinkedIn post URL (this post — copy after publishing)
- [ ] OAuth test users added in Google Cloud Console (Testing mode)
- [ ] Demo Mode verified: append `?demo=1` to the URL works
