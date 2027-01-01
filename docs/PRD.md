# Kids Computer Skills Suite — PRD

## 1. Overview

A single-page React application delivering 9 progressive mini-games teaching mouse and keyboard fundamentals to children as young as 3. No login, no data persistence, no server, no external assets. Built with Vite + React + TypeScript + Tailwind and deployed as a static site: the build produces a `dist/` folder of plain HTML, CSS and JS that any static host can serve.

---

## 2. Goals & Non-Goals

**Goals**
- Teach mouse and keyboard skills in a scaffolded, pedagogically ordered progression
- Delight very young children with immediate audiovisual feedback
- Run in any modern desktop browser from a URL, with nothing to install
- Be buildable by an AI coding agent (Claude Code) in a few staged sessions

**Non-Goals**
- User accounts, saved progress, or analytics
- Mobile/touch support (mouse + keyboard are the point)
- Accessibility compliance (target users are sighted children at a desktop)
- External asset dependencies (no image files, no audio files, no CDN sprites; the voice's own clips are the one exception, see `docs/voice.md`)
- Server code, databases or storage of any kind

---

## 3. Tech Stack

| Concern | Choice | Rationale |
|---------|--------|-----------|
| Build tool | Vite (`npm create vite@latest`, React + TypeScript template) | Dev server with instant reload; `npm run build` outputs static files |
| Language | TypeScript, `strict` on (template default) | Type errors caught before they reach a kid's screen |
| Framework | React, version the template installs (functional components, hooks) | Components make swappable sprites and themes practical |
| Styling | Tailwind CSS via the `@tailwindcss/vite` plugin, plus CSS variables for theme colors | Styles live in the JSX; build ships only the classes used |
| Graphics | Inline SVG React components + CSS animations | No image files; scales cleanly |
| Audio | Web Audio API (procedural) | No audio files; synth sounds on demand |
| State | `useState` / `useRef` / `useCallback` local to each game | No global store or router needed |
| Persistence | None | Intentional |
| Hosting | Vercel (static: it detects Vite and serves `dist/`) | Already set up and familiar; fastest path. Cloudflare is planned for the next project |
| Dependencies | React, Tailwind and the template's dev tools only | Ask before adding any other package (including icon libraries) |

**Quality checks (per the stack playbook's baseline):**
- Keep the template's `build` script, `tsc -b && vite build`, so every deploy type-checks. Never remove the `tsc -b &&` part.
- Scripts: `"typecheck": "tsc -b"` (not `tsc --noEmit`, which checks nothing in this template's split config) and `"check": "npm run typecheck"`.
- No lint for now (the template's oxlint was removed). If lint is added later, use ESLint with the TypeScript 7 workaround, add it to `check`, and keep it out of `build`.
- Keep the tool versions the template installs. Don't upgrade TypeScript, ESLint, React or Vite majors without asking.
- Playwright smoke tests (`npm run test:e2e`) against the production build, extended each stage. If the difficulty logic grows complex, add Vitest for it later.

---

## 4. Theming System

### 4.1 Theme Config Object

```ts
const THEMES: Record<ThemeName, Theme> = {
  forest:  { bg: "#1a3a2a", accent: "#7ec850", ...spriteComponents },
  ocean:   { bg: "#0a2a4a", accent: "#40c4ff", ...spriteComponents },
  space:   { bg: "#0d0d2b", accent: "#c084fc", ...spriteComponents },
  farm:    { bg: "#f5e6c8", accent: "#f59e0b", ...spriteComponents },
  jungle:  { bg: "#1a4a1a", accent: "#84cc16", ...spriteComponents },
}
```

### 4.2 Sprite System

All sprites are React SVG components that accept `{ theme, size, animated }` props. Each game requests sprites by semantic name (`<Sprite name="target" />`, `<Sprite name="food" />`). The theme config maps semantic names to SVG component variants. This means swapping `themeName` re-skins every game with zero game logic changes.

### 4.3 Theme Switcher

A small pill in the top-right of the home screen lets parent/child cycle themes. Persisted in `useState` only (resets on reload — intentional).

---

## 5. App Shell

### 5.1 Screens
1. **Home** — game grid (9 cards), theme switcher, title
2. **Game** — full-screen game component with back button and live score
3. **Round Complete** — celebration overlay (auto-dismisses after 3s, or tap to continue)

### 5.2 Navigation
Pure `useState`, no router. `{ screen: 'home' | 'game' | 'complete', gameId: GameId }`. With no routes, the host needs no single-page-app fallback configuration.

### 5.3 Shared HUD
Every game renders a consistent HUD strip at top:
- Back arrow (→ home, no confirm needed)
- Game title
- Star score (filled stars, max 5, earned by streak)
- Current level badge (1 / 2 / 3)

---

## 6. Difficulty System (shared across all games)

Each game has 3 internal difficulty levels. Level advances automatically.

| Level | Advance condition | Retreat condition |
|-------|------------------|-------------------|
| 1 → 2 | 5 consecutive successes | — |
| 2 → 3 | 5 consecutive successes | — |
| Retreat | — | Never (unlimited tries, encouragement only) |

**Encouragement strings** (randomly selected on failure):
`["Try again!", "You've got this!", "Almost!", "Keep going!", "So close!"]`

**Success strings:**
`["Great job!", "Awesome!", "You did it!", "Woohoo!", "Perfect!"]`

---

## 7. Audio System

Single `useAudio()` hook, instantiates one `AudioContext` on first user interaction (browser autoplay policy compliance). Create it inside an event handler or `useEffect`, never at module load.

| Event | Sound character |
|-------|----------------|
| Hover/approach target | Soft rising tone |
| Success | Major chord arpeggio, bright |
| Failure / miss | Gentle low "boop", not punishing |
| Level up | Fanfare: 3-note ascending + shimmer |
| Game complete | Full celebratory sequence |

All sounds are procedurally generated via `OscillatorNode` + `GainNode`. No files. The spoken cues are the exception: see `docs/voice.md`.

---

## 8. The 9 Games

---

### Games 1a and 1b — Touch the Firefly (still) and Follow the Firefly (moving)
**Ladder:** Mouse Tier 1 — Cursor Awareness

Two separate games (two home cards), no difficulty setting: Touch the Firefly comes first because a still target is easier; Follow the Firefly adds motion.

**Objective:** Rest the cursor on a glowing firefly. No clicking required.

**Mechanics:**
- A catch needs the cursor inside a circle around the firefly for a minimum hold time, so sweeping past it doesn't count
- A dashed circle shows the catch area; an arc fills around it while the cursor holds on and drains (twice as fast) when it leaves
- On a catch the firefly "lights up", plays a tone, the score increments, and it dashes to a new spot
- Touch the Firefly: the firefly sits still between catches
- Follow the Firefly: the firefly floats along gentle bezier arcs at a steady speed (60px/s at every level)
- Levels shrink the circle and lengthen the hold

**Level params (radius / hold):**

| Level | Touch (still) | Follow (moving) |
|-------|---------------|-----------------|
| 1 | 90px / 0.5s | 95px / 0.6s |
| 2 | 65px / 0.9s | 75px / 1.0s |
| 3 | 45px / 1.3s | 60px / 1.5s |

**Win condition:** 10 catches per round

**Theme:** Forest default; all themes supported via firefly sprite swap

---

### Game 2 — Pop the Balloon
**Ladder:** Mouse Tier 2 — Single Click

**Objective:** Single-click balloons before they float off the top of the screen.

**Mechanics:**
- Balloons spawn at bottom of screen and float upward at varying speeds
- Click = pop (burst SVG animation + sound)
- Miss (balloon exits top) = encouragement message, no penalty
- Multiple balloons on screen simultaneously at higher levels

**Level params:**

| Level | Balloons at once | Speed | Balloon size |
|-------|-----------------|-------|-------------|
| 1 | 1 | Slow | Large (80px) |
| 2 | 2 | Medium | Medium (55px) |
| 3 | 3–4 | Fast | Small (40px) |

**Win condition:** 10 pops per round

**Theme:** Sky/carnival default

---

### Game 3 — Wake the Animal
**Ladder:** Mouse Tier 3 — Double Click

**Objective:** Double-click sleeping animals to wake them up.

**Mechanics:**
- A sleeping animal sits centered (or offset at higher levels)
- Double-click triggers wake animation (eyes open, bounces, plays happy sound)
- Single click gets a gentle "try again" wiggle — teaches the distinction explicitly
- At higher levels, multiple animals on screen; must wake them all before timer
- No timer at level 1

**Level params:**

| Level | Animals | Single-click feedback | Time pressure |
|-------|---------|----------------------|--------------|
| 1 | 1, centered | Gentle wiggle | None |
| 2 | 2, offset | Wiggle + "try double clicking!" | Soft (30s) |
| 3 | 3, scattered | Wiggle | Moderate (20s) |

**Win condition:** Wake 8 animals per round

**Theme:** Jungle default

---

### Game 4 — Feed the Monster
**Ladder:** Mouse Tier 4 — Click + Drag

**Objective:** Drag food items into the monster's open mouth.

**Mechanics:**
- Monster SVG on right side of screen, mouth open, animated breathing
- Food items on left side — mousedown to grab, drag across, release over mouth to feed
- Hit detection on release: if center of food within mouth bounds = success
- If dropped elsewhere, food snaps back to origin (no penalty)
- Multiple food items at higher levels; mouth hitbox shrinks

**Level params:**

| Level | Food items | Mouth hitbox | Distractor zones |
|-------|-----------|-------------|-----------------|
| 1 | 1 | Large (100px) | None |
| 2 | 2 | Medium (70px) | None |
| 3 | 3 | Smaller (50px) | Trash can (wrong target) |

**Win condition:** Feed 8 food items per round

**Theme:** Silly monsters default

---

### Game 5 — Catch the Bee
**Ladder:** Mouse Tier 5 — Precision + Scroll

**Objective:** Click small moving bees; scroll down to reveal new rows of flowers where bees hide.

**Mechanics:**
- Garden scene taller than viewport — requires scroll to see all content
- Bees fly between flowers with small, fast movement patterns
- Click a bee = caught (poof animation)
- Scroll mechanic: bees in lower rows only activate when scrolled into view
- At level 3, bees briefly hide inside flowers (requiring timing, not just aim)

**Level params:**

| Level | Bee size | Speed | Scroll required | Hide mechanic |
|-------|----------|-------|----------------|--------------|
| 1 | 50px | Slow | No | No |
| 2 | 35px | Medium | Yes (1 scroll) | No |
| 3 | 25px | Fast | Yes (2 scrolls) | Yes (duck into flower) |

**Win condition:** Catch 10 bees per round

**Theme:** Garden default

---

### Game 6 — Key Critters
**Ladder:** Keyboard Tier 1 — Single Key Press

**Objective:** A large key label appears on screen; press the matching key; a critter bursts out.

**Mechanics:**
- Large centered display shows a key (letter A–Z, or arrow keys, or spacebar)
- Child presses any key; if correct → critter pops out with animation + sound
- If wrong key → gentle boop, key display shakes, no critter
- Level 1: only home row letters (A S D F G H J K L)
- Level 2: full alphabet
- Level 3: includes spacebar, enter, arrow keys

**Level params:**

| Level | Key set | Display style |
|-------|---------|--------------|
| 1 | Home row (9 keys) | Giant letter, solid color |
| 2 | Full alphabet | Letter + faint keyboard diagram |
| 3 | Alpha + special keys | Key name + illustrated key shape |

**Win condition:** 10 correct presses per round

**Theme:** Animals default; critter matches theme

---

### Game 7 — Spell the Word
**Ladder:** Keyboard Tier 2 — Key Sequences

**Objective:** A picture is shown with the word; type each letter in order.

**Mechanics:**
- Picture (SVG illustration) shown with word displayed letter by letter as blanks: `_ _ _`
- Correct keypress fills in next blank with satisfying pop + color fill
- Wrong keypress: blank shakes, gentle sound, wait for correct key (no skip)
- Word completion triggers full-word celebration animation
- Words are 3–6 letters; CVC words first (cat, dog, sun)

**Word lists by level:**

| Level | Words | Length |
|-------|-------|--------|
| 1 | cat, dog, sun, hat, cup | 3 letters |
| 2 | frog, bird, cake, star, fish | 4 letters |
| 3 | cloud, plant, brush, apple | 5 letters |

**Win condition:** 5 words per round

**Theme:** Everyday objects / animals

---

### Game 8 — Falling Stars
**Ladder:** Keyboard Tier 3 — Speed + Accuracy

**Objective:** Words fall from the top of the screen; type them completely before they hit the bottom.

**Mechanics:**
- Words appear at top and fall at constant speed (per level)
- Child types letters; each correct letter highlights in the falling word
- Complete word before it lands = star collected, word explodes
- Word hits bottom = gentle thud sound, encouragement, word disappears
- Multiple simultaneous words at level 3
- Active word auto-selected by proximity to bottom (no clicking needed)

**Level params:**

| Level | Words at once | Fall speed | Word length |
|-------|--------------|------------|------------|
| 1 | 1 | Slow | 3 letters |
| 2 | 1–2 | Medium | 4 letters |
| 3 | 2–3 | Fast | 4–5 letters |

**Win condition:** Catch 10 stars per round

**Theme:** Space default

---

## 9. Build Stages

Build in discrete stages to keep Claude Code on-task. Each stage ends with `npm run check`, `npm run build` and `npm run test:e2e` passing, and a commit.

### Stage 0 — Scaffold + baseline
- `npm create vite@latest` → React + TypeScript; add Tailwind via `@tailwindcss/vite`
- Add `typecheck` and `check` scripts (see section 3); confirm a deliberate type error fails both `npm run check` and `npm run build`, then undo it
- `CLAUDE.md` from the stack playbook template: commands, "run `npm run check` before every commit", Git workflow, and the rules in this PRD (no new dependencies without asking, no external assets)
- `docs/stack.md` via the playbook's `plan-stack` skill (hosting: Vercel)
- Import the repo in Vercel (framework preset: Vite; build `npm run build`; output `dist`) and deploy the empty app

### Stage 1 — Shell + Theme System
- App shell (home, game, complete screens)
- Theme config with 3 themes (forest, space, farm)
- Sprite component stub system
- Audio hook (all sounds)
- Shared HUD + difficulty system
- Home screen grid (cards for all 8 games, click navigates)

### Stage 2 — Mouse Games 1–3
- Follow the Firefly (hover detection, floating animation)
- Pop the Balloon (click, floating objects, burst animation)
- Wake the Animal (double-click distinction, multiple targets)

### Stage 3 — Mouse Games 4–5
- Feed the Monster (drag and drop, snap-back)
- Catch the Bee (small targets, scroll integration)

### Stage 4 — Keyboard Games 6–8
- Key Critters (keydown detection, critter burst)
- Spell the Word (sequential key input, blank fill)
- Falling Stars (timed falling objects, real-time typing)

---

## 10. File Structure

One file per game, plus shared modules:

```
CLAUDE.md
docs/stack.md
index.html
package.json
vite.config.ts
src/
  main.tsx                  React entry point
  App.tsx                   app shell: screens and navigation
  index.css                 Tailwind import + theme CSS variables
  audio/useAudio.ts         Web Audio hook and all sounds
  themes/themes.ts          THEMES config and types
  themes/sprites/*.tsx      SVG sprite components
  shared/Hud.tsx            back button, title, stars, level badge
  shared/useDifficulty.ts   streaks, level advance, encouragement strings
  shared/RoundComplete.tsx  celebration overlay
  games/FollowTheFirefly.tsx
  games/PopTheBalloon.tsx
  games/WakeTheAnimal.tsx
  games/FeedTheMonster.tsx
  games/CatchTheBee.tsx
  games/KeyCritters.tsx
  games/SpellTheWord.tsx
  games/FallingStars.tsx
  games/registry.ts         list of games for the home grid
```

Game logic stays in plain components and functions, independent of Vite specifics, so the app could move to another framework later without a rewrite.

---

## 11. Prompt for Claude Code

Commit this PRD to the repo as `docs/PRD.md`. Feed each stage as a separate prompt in sequence. Each stage prompt should:
1. Reference this PRD by stage number
2. Tell Claude Code to read `docs/PRD.md` and `CLAUDE.md` (the code from earlier stages is already in the repo)
3. End with: *"Do not modify anything outside this stage's scope. Run `npm run check` and `npm run build` and fix all failures before committing. Confirm each game works in the dev server before moving to the next."*

Start prompt:
> *"We're building a kids computer skills game suite per `docs/PRD.md`. Begin with Stage 0: scaffold with Vite (React + TypeScript), add Tailwind, set up the check scripts and CLAUDE.md as described, and keep the template's tool versions. No external assets. Ask before adding any dependency beyond React, Tailwind and the template's dev tools."*

---

## 12. Definition of Done

- [ ] All 8 games playable start to finish
- [ ] All 3 difficulty levels reachable in each game
- [ ] Theme switcher changes skin across all games
- [ ] All audio events produce sound (no silent interactions)
- [ ] No console errors in Chrome
- [ ] `npm run check` and `npm run build` pass
- [ ] Deployed on Vercel and playable from its URL
- [ ] Back button always returns to home screen
- [ ] Round complete screen shows after win condition met
