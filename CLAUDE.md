# Cadenza — Working Agreement for Claude

## 🛑 RULE #1 — Claude does NOT run git commands

This is the project's most important rule. **Never run any of these:**

- `git init`, `git add`, `git commit`, `git push`, `git pull`, `git fetch`
- `git remote add`, `git remote remove`, `git remote set-url`
- `git checkout`, `git switch`, `git branch`, `git tag`
- `git merge`, `git rebase`, `git reset`, `git revert`, `git stash`
- `git clone` (the user already cloned)
- `gh repo create`, `gh pr create`, `gh repo delete`
- Any wrapper or pipeline that invokes `git` (e.g., `npm version`, `npx create-next-app` without `--no-git`, etc.)

**Why:** the user runs every git operation manually. The Antigravity hackathon enforces a single-branch rule with only 2 submission attempts — one stray git command from Claude could violate repo rules or push something unintended.

### What Claude does instead

After every meaningful change, print this exact line and stop:

```
✅ commit now: <conventional commit message>
```

Use Conventional Commits prefixes: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`, `style:`, `perf:`.

For first-time setup, print the exact `git`/`gh` commands the user should copy-paste. Never run them.

When invoking a scaffolder that wants to auto-init git (e.g. `create-next-app`), pass `--no-git` (or equivalent) so it does not.

---

## Project context

**Name:** Cadenza
**Vertical:** AI-Powered Sales Automation & Persuasion (Google Antigravity Hackathon)
**Stack:** Next.js 15 (App Router) + TypeScript + Tailwind v4 + shadcn/ui, NextAuth v5, `@google/genai`, `googleapis`, Firestore, Cloud Run, Cloud Scheduler, Cloud Text-to-Speech, Custom Search JSON API, Secret Manager.
**Deadline:** 2026-05-08 23:59 IST. Target submission: 2026-05-07 evening.
**Plan:** `~/.claude/plans/ai-powered-sales-automation-abundant-tarjan.md`

## Coding conventions

- TypeScript strict mode. No `any`. Prefer `unknown` + Zod-narrow.
- Zod schemas at every API boundary, in `lib/schemas.ts`.
- All Gemini calls use **structured output** (`responseSchema`) — never parse free text.
- All secrets read from environment variables; never hard-coded. Production reads from Secret Manager via Cloud Run env-from-secret.
- No PII in logs (no email bodies, no message content). Log thread IDs and event IDs only.
- Accessibility: shadcn/ui primitives only (Radix → WAI-ARIA compliant). Run axe-core in Playwright on every PR.
- Commits: Conventional Commits, lowercase, no period. Example: `feat: gemini structured-output helper`.

## Repo rules (hackathon)

- **Public** repo on GitHub
- **Single branch** (`main` only — no feature branches)
- **< 10 MB** total repo size — keep `node_modules` and build artifacts out via `.gitignore`
- Must be deployed to **Cloud Run**

## File layout (target)

```
app/                  Next.js routes (App Router)
  (dashboard)/        Authenticated dashboard pages
  api/                Route handlers
components/           React components (UI in components/ui via shadcn)
lib/                  Server-only logic — gemini, gmail, calendar, firestore, schemas
fixtures/             Demo Mode seed data
tests/                Vitest unit + Playwright e2e
public/               Static assets
Dockerfile            Multi-stage build, distroless runtime
cloudbuild.yaml       GitHub push → Cloud Run via Cloud Build
```

## Demo Mode

Append `?demo=1` to any URL → skips OAuth, loads seeded fixtures from `/fixtures/*.json`. For judges who can't grant OAuth scopes.
