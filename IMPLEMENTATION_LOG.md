# Qbank — Implementation Log

| Field | Value |
|---|---|
| Document | IMPLEMENTATION_LOG.md |
| Version | 1.0 |
| Date | 15 November 2026 |
| Phase | P0 — REVIEW REQUIRED |

Chronological record of decisions, changes, and phase activity. Newest entries at the top. Every scope change must be logged here and reflected in REQUIREMENTS.md traceability before implementation.

---

## 2026-11-15 — P1–P8 Frontend build with Animate UI (approved plan executed)

**Activity:** Built the complete frontend-only Qbank app on the approved plan, using the **Animate UI** library (https://animate-ui.com) as requested. Stack: Vite 8 + React 19.3 + TypeScript 7 (strict) + Tailwind v4 + Motion 14 + Zustand 5 (persist) + React Router 7 + react-i18next + vite-plugin-pwa.

**Decisions:**
- Animate UI components materialized and used: TopographyBackground (interactive hero), GradientBackground (ambient), FireworksBackground (completion celebration), FlipButton (language toggle), LiquidButton (primary CTAs), PageTransition (AnimateView route transitions).
- Art direction: "Bengal exam-hall-at-night" — deep-green fields, cream paper flashcards, gold/brass accent, flag-red danger, green success, electric-blue info; 11 subject hues. Fonts: Fraunces + Noto Serif Bengali (display) + Hind Siliguri (body).
- Sound deliberately omitted (a quiet study tool); no audio controls.
- Vendor code-splitting via Rolldown `manualChunks` (react / motion / i18n / icons / vendor) for cacheable chunks; no lazy routes, to keep View-Transition page transitions intact.

**Changes (key modules):** `src/data/{types,subjects,editions}.ts` (3 editions × 12 bilingual questions, all 11 subjects); `src/store/session.ts` (instant grade + lock, −0.50 negative marking, shuffle, subject filtering, resume); `src/i18n/{en,bn,index}.ts`; `src/index.css` (design tokens, themed scrollbars, reduced-motion); `src/components/*` (FlipCard, OptionCard, ProgressHeader, FilterDrawer, Completion, EditionCard, etc.); `src/features/{home,practice,review,not-found}.tsx`; `src/App.tsx`; `vite.config.ts`; `.gitignore`.

**Verification (actually run):**
- `tsc --noEmit` clean; `npm run build` succeeds; PWA SW generated (13 precache entries); no chunk-size warning after vendor split.
- Headless Chromium (playwright-core) full-flow harness: **23/23 checks pass on BOTH dev (5174) and the production preview build (4173)**, **0 console errors, 0 page errors**. Covers home (EN+BN), start, filter drawer, instant wrong-answer feedback, flip-to-explanation, keyboard nav, completion (score ring + fireworks), review + incorrect filter, subject narrowing, quit→resume, and mobile (390×844) layouts with no horizontal overflow + bottom-sheet filter.
- Progressive scroll reveals (`whileInView`) verified to reach opacity 1 on real scroll for desktop + mobile (full-page screenshots alone don't fire IntersectionObserver — confirmed artifact, not a defect).
- Earlier Zustand `getSnapshot` infinite loop fixed via `useShallow(selectStats)`.

**Status:** Frontend build **COMPLETE & verified**. Planning-gate statuses in TASK_CHECKLIST.md are left as the user's approval artifacts (not auto-advanced).

**Next (unchanged gates):** Real 200-question datasets gated on content QA (B1 / T7.2); Vercel deploy (T8.9) deferred per user.

---

## 2026-11-15 — P0 Planning & Architecture

**Activity:** Analyzed PRD v1.1 and produced the full planning package.

**Decisions locked (user-confirmed):**
- A1 — PRD v1.1 (in-chat) is the authoritative spec; no PDF exists.
- A2 — Subject filter implemented as a **Filter Drawer overlay on Practice**; the separate Session Setup screen was removed from the inventory.
- A5 — **Bilingual UI toggle** (English ⇄ Bangla) added to MVP scope via a thin react-i18next layer (tasks T1.11, T3.11, bilingual screen assembly, T8.6). No locale routing.
- A7 — Hosting target set to **Vercel** (static SPA with client-route rewrites; T8.9).

**Assumptions recorded (defaults, open for confirmation):** A3 (confirm-discard on back), A4 (in-practice completion state), A6 (mock-first; real data gated on QA), A8 (Vitest + RTL + Playwright).

**Artifacts created (documentation only):**
- PROJECT_OVERVIEW.md
- REQUIREMENTS.md
- SCREEN_INVENTORY.md
- DEVELOPMENT_ROADMAP.md
- TASK_CHECKLIST.md
- TECHNICAL_ARCHITECTURE.md
- IMPLEMENTATION_LOG.md
- KNOWN_ISSUES.md

**Roadmap established:** P0–P8, UI-first, mock-data-driven, approval-gated. Backend/API integration (generic Stages E/F) **deferred to v2** because the MVP is frontend-only.

**Boundary respected:** No application code, no project initialization, no scaffold, no node_modules created.

**Status:** P0 = **REVIEW REQUIRED**. Awaiting user approval of the docs/roadmap before authorizing P1 (Scaffold & Tooling).

**Next:** On approval, begin P1 only after explicit user authorization; expand P1 tasks are already full-carded in TASK_CHECKLIST.md.

---

## Entry template (copy for future updates)

```
## YYYY-MM-DD — <Phase / Task ID> <title>
**Activity:** <what was done>
**Decisions:** <ADR / assumption changes>
**Changes:** <files / scope changes + traceability impact>
**Verification:** <tests / checks run + results>
**Status:** <NOT STARTED | IN PROGRESS | BLOCKED | REVIEW REQUIRED | APPROVED | COMPLETE>
**Next:** <what comes next / gate>
```