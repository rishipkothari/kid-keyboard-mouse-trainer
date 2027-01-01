# Kids Computer Skills Suite

A static web app of 10 mini-games that teach mouse and keyboard basics to children as young as 3. Spec: `docs/PRD.md` (build stages in section 9). Stack, decisions and setup checklist: `docs/stack.md`. Unfinished work: `docs/todo.md`.

## Commands

- `npm run dev`: local dev server
- `npm run check`: type check (`tsc -b`); no lint for now (see `docs/stack.md`)
- `npm run test:e2e`: Playwright smoke tests against the production build
- `npm run build`: production build (`tsc -b && vite build`, outputs `dist/`); Vercel runs this on every deploy, and it fails on type errors

## Before every commit

Run `npm run check` and fix every failure before committing. At the end of each stage also run `npm run build` and `npm run test:e2e`, and add smoke tests for what the stage built. Don't commit with failing checks, and don't weaken a check to make it pass (loosen `tsconfig`, add `@ts-ignore`, disable a lint rule, or remove `tsc -b &&` from `build`) without asking first.

## Git

- Work happens in cloud sessions; nothing runs locally. Commit and push at the end of every stage and at checkpoints within one, since the container is temporary.
- Work on a branch and push it; every push gets a Vercel preview URL for play-testing. `main` deploys to production and is updated by merging a pull request.

## Conventions

- No dependencies beyond React, Tailwind, Playwright and the template's dev tools without asking first (including icon libraries).
- No external assets: no image files, audio files or CDN resources. Graphics are inline SVG React components; sounds are Web Audio API oscillators. One exception: the voice's clips in `src/voice/` (see `docs/voice.md`).
- Spoken and on-screen lines describe what happened or what to do. No praise ("good job"), and no "wrong", "oops" or "almost". After adding a prompt key, run `scripts/voice/generate.py`; a test fails while a key has no clip.
- Create the `AudioContext` inside an event handler or effect, never at module load.
- No router or server code. Navigation is `useState` in `App.tsx`. The only stored data is the sticker book (one localStorage key, in `src/shared/stickers.tsx`); add no other storage without asking.
- Keep the tool versions the template installed (TypeScript 7, Vite 8, React 19; `@playwright/test` pinned to the cloud's preinstalled Chromium). Don't upgrade majors without asking.
- Keep game logic in plain components and functions, independent of Vite specifics.
- Only change what the current build stage covers.
