# Anime Anikator — Redesign Recommendations

A comprehensive redesign blueprint across three dimensions: **Visual & UX**, **Architecture & Tech**, and **Product & Features**. It is written against the current codebase (post-refactor) and ends with a prioritized, phased roadmap.

---

## 0. Where the project is today

**What's good (keep it):**

- A genuinely interesting engine — entropy-based question selection, weighted soft-elimination (not brittle hard filtering), confidence + tie-breaker rounds.
- A real differentiator: the "Teach the Oracle" learning loop and exportable memory snapshots.
- Three modes (classic / daily / ranked), local stats, leaderboard, analytics.
- Clean module structure after the refactor (engine / data / hooks / components / styles).

**What holds it back:**

| Area | Issue |
|---|---|
| Visual | Too many simultaneous ambient effects (liquid waves, noise, sparks, runners, shimmer, glows). Everything competes; nothing leads. |
| Hierarchy | ALL-CAPS almost everywhere flattens hierarchy. The Playing screen shows ~9 distinct UI groups at once. |
| Contrast | Semi-transparent text on translucent glass over animated gradients frequently fails WCAG AA. |
| Placeholders | Emoji/text stand-ins ("??", "AI", "X"), DiceBear avatars from an external API (privacy + perf + offline). |
| Friction | Artificial delays — 1.8s boot overlay + 0.95s entry overlay + 0.28s per-answer "thinking" — add ~3s of dead time per run. |
| Code | `App.jsx` is still ~900 lines with ~30 `useState`; the game is an implicit state machine. No tests. No types. |
| Data | A 52k-line generated dataset is shipped as a JS module (parsed by the bundler) and merged into one big array each render path. |

The redesign below treats the engine as an asset to showcase and everything around it as the thing to rebuild.

---

## 1. Visual & UX redesign

### 1.1 Design principle: "Calm stage, loud moment"

The product is a guessing game — the **question** and the **reveal** are the emotional peaks. Everything else should recede. Today the background is as loud as the reveal, so the reveal doesn't land. The new direction: a calm, high-contrast stage that goes quiet during questions and only becomes cinematic at the guess/win/lose moment.

### 1.2 Establish a real design system (tokens)

Replace ad-hoc inline styles and per-component color math with a token layer:

- **Color**: semantic tokens (`--bg`, `--surface`, `--surface-2`, `--text`, `--text-muted`, `--accent`, `--positive`, `--negative`, `--warning`) with a documented light + dark theme, each verified to WCAG AA (4.5:1 body, 3:1 large/UI).
- **Type scale**: a modular scale (e.g. 12 / 14 / 16 / 20 / 28 / 40 / 64). Pair **Fraunces** (display, used sparingly for the question + reveal) with **Sora/Inter** (everything else). Drop global uppercase; use weight and size for hierarchy, reserve caps for small labels only.
- **Spacing**: 4px base (4 / 8 / 12 / 16 / 24 / 32 / 48).
- **Radius / elevation / motion**: 3 radii, 3 shadow levels, a small motion token set (durations 120/200/420ms, 2 easings).

This kills the duplicated `withAlpha(theme.x, n)` calls scattered through components and makes theming a data change, not a code change.

### 1.3 Reduce motion to 2–3 intentional moments

Today there are ~29 keyframes running concurrently. Keep: (1) a single subtle ambient gradient drift, (2) the question entrance, (3) the cinematic reveal. Cut the rest. Fully honor `prefers-reduced-motion` (the hooks exist; make them comprehensive). This alone makes the app feel faster and more premium without changing a single feature.

### 1.4 Rework the Playing screen hierarchy

The current screen stacks: two chips, confidence text, a mode/time chip row, a confidence rail, a second progress bar, live top-guesses, the question orb, the question, 5 answer buttons, 4 action buttons, notes, and history. Proposed structure:

1. **Slim status bar** (top): question counter + a single combined progress indicator + confidence as a compact ring. One row, not three.
2. **Hero question** (center): the question is the largest thing on screen, in display type, with the oracle mascot beside it reacting to confidence ("focused" → "confident" → "locked in").
3. **Answer scale** (bottom, sticky on mobile): a clear 5-point segmented control — **Yes · Probably · Don't know · Probably not · No** — color + label + keyboard shortcuts (1–5). This communicates that answers are a *scale*, which the engine already treats them as.
4. **Secondary info collapsed**: lifelines, undo/give-up, live guesses, notes, and history move into a single expandable "details" drawer so the default view is calm.

### 1.5 Replace placeholders with a real visual identity

- A simple **oracle mascot** with ~5 expression states (already modeled as "mood") instead of the "AI" text badge — gives the game a character and makes the reveal feel like a duel.
- **Icons** via a real set (lucide-react) instead of emoji/text glyphs.
- **Avatars**: the DiceBear external call is a placeholder. Options: ship a consistent illustrated silhouette set, or generate deterministic local SVG avatars (no network, works offline, no third-party privacy concern). Keep the silhouette→reveal animation — it's good.

### 1.6 Accessibility (make it a first-class requirement)

- Keyboard: 1–5 to answer, U undo, Enter to confirm guess. Visible focus rings.
- `aria-live` for the question and the reveal (partially present — make consistent).
- Never rely on color alone for the answer scale (labels + position do the work).
- Contrast pass on every surface. Target a Lighthouse a11y score of 95+.

### 1.7 Onboarding & flow

- First-run: a one-screen "Think of an anime character — I'll read your mind in ~20 questions" explainer with a single CTA.
- Cut/shorten the boot + entry overlays; tie any loading to *actual* dataset load, not a timer. Make them skippable.
- Clear empty/finished states (no leaderboard yet, daily already played, etc.).

---

## 2. Architecture & tech redesign

### 2.1 Model the game as an explicit state machine

`App.jsx` holds ~30 `useState` and an implicit FSM (`intro → playing → guess → win/lose/learn`). Replace the per-game run state and transitions with a **reducer** (`useReducer`) or **XState** machine:

- States: `intro`, `entering`, `playing`, `tieBreaker`, `guessing`, `won`, `lost`, `teaching`.
- Events: `ANSWER`, `UNDO`, `USE_LIFELINE`, `WRONG_GUESS`, `CORRECT_GUESS`, `GIVE_UP`, `TIMEOUT`.
- Benefits: the tie-breaker / guess / hard-limit logic (currently a dense block inside `answer()`) becomes declarative and **unit-testable**; impossible states become impossible; `App.jsx` shrinks to wiring + render.

Keep meta state (settings, stats, leaderboard, analytics, learned data) in a small store (Context + reducer, or Zustand) with typed selectors, separate from per-run state.

### 2.2 Adopt TypeScript

Define `Character`, `Question`, `Settings`, `CandidatePool`, `Analytics`, `MemorySnapshot`. This directly prevents the class of bug already living in the repo: the `trait_serious` question reads `traits.serious`, but `serious` isn't in the shared `TRAIT_KEYS`, so learned characters silently drop it. A typed `Character["traits"]` makes that a compile error. TS also makes the engine refactors safe.

### 2.3 Treat data as data, not code

The 52k-line `generated_dataset.js` is a JS module the bundler must parse. Recommend:

- Store it as **JSON** (or compressed JSON) loaded at runtime via `fetch`/dynamic import, ideally chunked by series.
- Validate on load with **zod** (catches dataset drift and bad imports from the Python pipeline).
- For large pools, build an **index** (precomputed feature vectors / bitsets per question) so `pickBestQuestion` and `applyAnswer` are O(active × questions) over typed arrays rather than object lookups. Consider IndexedDB caching so the dataset isn't re-parsed each load.

### 2.4 Performance

- `computeConfidence`, `rankCandidates`, `getPoolStats`, and `liveTopGuesses` are recomputed on every render over the whole pool. Memoize derived values; derive top-guesses once per answer, not per render.
- Profile with the full generated dataset (the built-in 100-ish characters hide the cost; the generated set is much larger).
- Code-split the dataset and the teach/settings screens.

### 2.5 Testing & quality gates

There are currently **zero tests**. Add:

- **Vitest** unit tests for the engine (`pickBestQuestion`, `applyAnswer`, `computeConfidence`, scoring) — pure functions, high ROI. Add property-based tests (fast-check) that a run always terminates and never produces negative scores.
- **React Testing Library** for the screens (answer flow, undo, guess correct/wrong).
- **Playwright** smoke test of a full happy-path run.
- **Prettier** + the existing ESLint, run in **GitHub Actions** CI on every PR. Add an error boundary around the app.

### 2.6 Styling implementation

For the redesign, move off inline-style objects. Two good options:

- **Tailwind** (fastest to build a consistent system; tokens as theme config), or
- **CSS Modules / vanilla-extract** with the token layer from §1.2 (zero runtime, typed).

Either removes the hundreds of inline style objects and makes the new design system enforceable.

---

## 3. Product & features redesign

### 3.1 Tighten the core loop

The loop (think → answer → guess → confirm/teach) is good; reduce friction (§1.7) and make the **reveal** the star — silhouette tension, a confident line from the mascot, then the unmask. A great reveal is the screenshot people share.

### 3.2 Make the Daily a real, shared daily

Today "daily" is a local once-a-day run. Make it a **seeded daily** (same target/seed for everyone, derived from the date) with a **Wordle-style share card** ("I got today's character in 14 questions 🔮"). This is the single highest-leverage growth feature for a guessing game and needs no backend if the seed is deterministic.

### 3.3 Lean into the learning system

"Teach the Oracle" is the differentiator. Polish it: validated, friendly form (§1.5 visuals), preview of the new discriminator questions, and **shareable learned-character packs** built on the existing export/import snapshot — turn the JSON blob into a short shareable code or URL so people can trade character packs.

### 3.4 Content & curation

- Let players **filter by franchise/era** before a run ("only Shōnen", "only the classics").
- Address dataset quality and image licensing (the DiceBear placeholder is a stand-in; real art needs sourcing/rights).
- Surface difficulty/length as a clear choice rather than buried sliders.

### 3.5 Optional backend (only if you want global/social)

Local-only is fine for a portfolio piece. If you want **global leaderboards** and a **truly shared daily with stats**, a lightweight backend (e.g. Supabase: Postgres + auth + edge functions) covers leaderboards, daily results, and learned-pack sharing with minimal ops. Flagged as optional because it adds scope and cost.

### 3.6 Engagement

Streaks already exist; add lightweight **achievements** ("Won in under 10", "Stumped the Oracle", "Taught 5 characters") and shareable result cards. Keep it tasteful — no dark patterns.

---

## 4. Prioritized roadmap

Ordered by impact-to-effort. Each phase is shippable on its own.

### Phase 0 — Foundation (1–2 days) · do first
Design tokens (§1.2) · TypeScript setup + core types (§2.2) · Vitest + first engine tests (§2.5) · Prettier + CI · error boundary. *Low risk, unblocks everything, catches the `serious` bug.*

### Phase 1 — Visual & UX (3–5 days) · highest visible impact
New design system applied screen-by-screen · calm motion (§1.3) · Playing-screen hierarchy + segmented answer scale (§1.4) · mascot + icons + local avatars (§1.5) · accessibility pass (§1.6) · trim boot/entry delays (§1.7).

### Phase 2 — Architecture (3–4 days)
Game state machine via reducer/XState (§2.1) · data → JSON + zod + indexing (§2.3) · perf memoization + profiling (§2.4) · move styling to Tailwind/CSS-modules (§2.6).

### Phase 3 — Product (ongoing)
Seeded shared daily + share cards (§3.2) · teach-flow polish + shareable packs (§3.3) · franchise filters (§3.4) · achievements (§3.6) · optional backend (§3.5).

---

## 5. Success metrics

| Goal | Metric | Target |
|---|---|---|
| Faster feel | Time-to-first-question after "Start" | < 1s (from ~3s) |
| Accessibility | Lighthouse a11y | 95+ |
| Quality | Engine unit-test coverage | 80%+ of `engine/` |
| Performance | Interaction latency on full dataset | < 50ms per answer |
| Engagement | Daily share-card usage / completion | establish baseline, then grow |
| Maintainability | `App.jsx` size | < 250 lines (from ~900) |

---

## 6. Risks & trade-offs

- **Visual taste is subjective** — Phase 1 should start from the mockup direction and iterate; ship behind nothing destructive.
- **TypeScript + Tailwind are toolchain changes** — one-time cost, big long-term payoff; can be staged file-by-file.
- **Dataset-as-JSON** changes the Python import pipeline (`scripts/import-python-dataset.mjs`) — update it to emit JSON.
- **Backend (§3.5) adds real scope and cost** — keep it optional; everything else stays client-side.
- The redesign is **behavior-additive**, not a rewrite — the engine (the hard part) is kept and showcased, not replaced.

---

*Recommended next step: react to the visual mockup, then I start Phase 0 (tokens + TypeScript + first tests), which is low-risk and unblocks the rest.*
