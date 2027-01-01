# Kids Computer Skills Suite: stack

Eight browser mini-games that teach a young child mouse and keyboard skills, from moving the cursor to typing falling words, with swappable themes and synthesized sounds. Used by our family; public URL, no accounts.

- **Repo:** rishipkothari/kid-keyboard-mouse-trainer
- **Planned:** 2026-12-12 · **Last updated:** 2026-12-13
- **Status:** in progress
- **Budget:** $0/month
- **Learning goals:** Vite + React as a client-only app (what runs at build time vs. in the browser); React components and state; Web Audio API; Tailwind; end-to-end browser tests
- **New for me (★):** Vite + React (TypeScript), Playwright

## Big-picture decisions

Every project also gets the baseline from the playbook's `baseline.md` (type check before each commit and in the build, plus `CLAUDE.md`). Exception: lint is left out for now (see Testing).

| Decision | Choice | Why |
| :- | :- | :- |
| Application shape | Single-page web app, desktop browser | Mouse and keyboard practice is the point; no mobile |
| Runtime model | Static files only, everything runs in the browser | No data, accounts or secrets, so no server is needed |
| Language | TypeScript (`strict`) | Type errors caught before a deploy |
| All-in-one vs. best-of-breed | Vercel alone | Nothing else to integrate |
| Users and accounts | None | Kids play; nothing to save |
| Data shape | None (state lives in React and resets on reload) | Intentional, per the PRD |
| Budget, scale, lock-in | $0, a handful of users; no lock-in (`dist/` runs on any static host) | Cloudflare planned for the next project |

## Components

| Component | Choice | New? | Runbook |
| :- | :- | :- | :- |
| Hosting | Vercel (Hobby, static) | | components/hosting.md |
| Frontend framework | Vite + React (TypeScript) + Tailwind | ★ | components/framework.md |
| Backend / API | Not needed (no server code) | | components/backend.md |
| Database | Not needed (no persistence) | | components/database.md |
| Schema and migrations | Not needed (no database) | | components/migrations.md |
| Auth | Not needed (no accounts) | | components/auth.md |
| Secrets and env vars | Not needed (no secrets; any `VITE_` var would be public anyway) | | components/secrets.md |
| Environments | Preview + Production only | | components/environments.md |
| Third-party APIs | Not needed (Web Audio is a browser API; voice clips are made ahead of time with a local, open-source voice) | | components/apis.md |
| Payments | Not needed | | components/payments.md |
| File storage | Not needed (SVG and sound effects are generated in code; voice clips ship in the build, see `docs/voice.md`) | | components/storage.md |
| Email | Not needed | | components/email.md |
| Scheduled and background jobs | Not needed | | components/jobs.md |
| Testing | Type check + Playwright smoke tests; no lint for now | ★ (Playwright) | components/testing.md |
| CI/CD | Host git integration (Vercel git deploys) | | components/ci-cd.md |
| Monitoring and logging | Not needed beyond Vercel's dashboard (no server to log) | | components/monitoring.md |
| Domains and DNS | Free `*.vercel.app` URL | | components/domains.md |
| Costs | Free tier (Vercel Hobby) | | components/costs.md |

## Decision notes

### Hosting

- **Chose:** Vercel, serving `dist/` as a static site. Settings are pinned in `vercel.json` (preset Vite, `npm run build`, output `dist`).
- **Considered:** Cloudflare Pages.
- **Why:** already set up and familiar; fastest path.
- **Trade-off accepted:** no new hosting experience this time; Cloudflare is planned for the next project.

### Frontend framework

- **Chose:** Vite (`react-ts` template: React 19, TypeScript 7, Vite 8) with Tailwind via `@tailwindcss/vite`. No router: navigation is `useState`, so no SPA fallback is needed.
- **Considered:** Next.js (used before).
- **Why:** a client-only app needs no server rendering; Vite is the plain way to learn what's build time vs. browser.
- **Trade-off accepted:** the playbook's Vite checklist items for a router, TanStack Query, an API base URL and SPA fallback are skipped; none apply.

### Environments

- **Chose:** Preview + Production only. Every push to a branch gets a Vercel preview URL for play-testing; `main` is production.
- **Considered:** Local / Preview / Production.
- **Why:** all work happens in Claude Code cloud sessions; the dev server only runs inside the cloud container.
- **Trade-off accepted:** audio and feel can only be checked on a preview URL, not on a local dev server.

### Testing

- **Chose:** the baseline type check (`npm run check` = `tsc -b`), plus Playwright smoke tests (`npm run test:e2e`) against the production build. `@playwright/test` is pinned to the version of the Chromium preinstalled in cloud sessions, and the config uses that browser when it's present.
- **Considered:** oxlint (installed by the template, removed), ESLint, Vitest for the difficulty logic.
- **Why:** lint is optional in the baseline and only wanted as needed; Playwright fits a UI-only app and matches how Claude already drives it headlessly.
- **Trade-off accepted:** no lint means no hooks-rules check (`rules-of-hooks`, `exhaustive-deps`). If lint is added later, use ESLint with the TypeScript 7 workaround from the playbook baseline (TypeScript 6 aliased for `typescript-eslint`) and add it to `check`, not to `build`. Vitest can be added if the difficulty logic grows.

### CI/CD

- **Chose:** Vercel git deploys; the build (`tsc -b && vite build`) is the gate.
- **Considered:** GitHub Actions running the Playwright tests.
- **Why:** a single-developer project; Claude runs the tests before each stage's commit.
- **Trade-off accepted:** Playwright doesn't run automatically on pushes.

### Domains and DNS

- **Chose:** the free `*.vercel.app` URL.
- **Considered:** a subdomain of an owned domain.
- **Why:** zero cost and setup for a family app; a domain can be added any time.
- **Trade-off accepted:** a less memorable URL.

## Environment variables

None. The app has no secrets or configuration.

## Setup checklist

Work through these with the `setup-component` skill, in this order. Tick them off as they're done.

- [x] Frontend framework: Vite + React (TypeScript) + Tailwind (scaffold the project)
- [x] Baseline: build type-checks, `typecheck` and `check` scripts, `CLAUDE.md` (verified: a deliberate type error fails both `check` and `build`)
- [x] Hosting: Vercel project imported, settings pinned in `vercel.json`, preview deploy works
- [x] Testing: Playwright smoke test (`npm run test:e2e`)
- [ ] Testing: extend smoke tests per stage (each game opens, back button returns home)
- [ ] Hosting: merge to `main` for the first production deploy

## Costs

| Service | Plan | Monthly cost | Limits / alerts | Notes |
| :- | :- | :- | :- | :- |
| Vercel | Hobby | $0 | Hobby bandwidth and build limits | Static files only; far under the limits |

## Open questions

- None.

## Log

- 2026-12-12: Stack planned (project entry in the playbook history).
- 2026-12-13: Stack doc written; oxlint removed, Playwright added; Preview + Production only.
- 2027-01-01: Spoken cues: Kokoro voice clips committed in `src/voice/clips`, made by `scripts/voice/generate.py` (Python, used only to make clips). First three games.
