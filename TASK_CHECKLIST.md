# Qbank — Task Checklist

| Field | Value |
|---|---|
| Document | TASK_CHECKLIST.md |
| Version | 1.0 |
| Date | 15 November 2026 |
| Phase | P0 — REVIEW REQUIRED |

**Status legend:** NOT STARTED · IN PROGRESS · BLOCKED · REVIEW REQUIRED · APPROVED · COMPLETE.
Nothing is auto-marked COMPLETE; user review is mandatory at each gate. Full 9-field cards are given for P1; P2–P8 use compact rows and are expanded into full cards at each phase kickoff.

Task fields: **ID · Name · Description · Scope · Dependencies · Expected output · Acceptance criteria · Completion checklist · Requirement ref.**

---

## P0 — Analysis & Planning (Stage A)

| ID | Task | Status |
|---|---|---|
| T0.1 | Requirements extraction & traceability | COMPLETE (doc) |
| T0.2 | Screen inventory | COMPLETE (doc) |
| T0.3 | Technical architecture / ADRs | COMPLETE (doc) |
| T0.4 | Roadmap & task breakdown | COMPLETE (doc) |
| T0.5 | Documentation scaffolding (8 docs) | REVIEW REQUIRED |
| T0.6 | Ambiguity resolution & sign-off | REVIEW REQUIRED |

> P0 docs are drafted; **P0 phase = REVIEW REQUIRED** pending user approval. No code/scaffold created.

---

## P1 — Scaffold & Tooling (Stage B) — full cards

### T1.1 — Initialize Vite + React + TS
- Description: Create the project with strict TypeScript and base entry.
- Scope: scaffold only; no features.
- Dependencies: P0 approved.
- Expected output: running dev server.
- Acceptance criteria: `npm run dev` boots; `tsc --noEmit` clean.
- Checklist: [ ] scaffold [ ] strict mode [ ] boots.
- Requirement ref: §10.
- Status: NOT STARTED.

### T1.2 — Tailwind CSS setup
- Description: Install/configure Tailwind and base styles.
- Scope: config + base layer.
- Dependencies: T1.1.
- Expected output: utility classes work.
- Acceptance criteria: sample styled element renders.
- Checklist: [ ] config [ ] base layer.
- Requirement ref: §10.
- Status: NOT STARTED.

### T1.3 — Router / Zustand / Framer Motion
- Description: Install and wire core providers.
- Scope: providers + sample usage.
- Dependencies: T1.1.
- Expected output: libs importable and rendering.
- Acceptance criteria: router outlet + store + motion sample render.
- Checklist: [ ] install [ ] providers.
- Requirement ref: §10.
- Status: NOT STARTED.

### T1.4 — PWA / service worker
- Description: Configure vite-plugin-pwa, manifest, cache strategy.
- Scope: installable shell.
- Dependencies: T1.1.
- Expected output: SW registers; valid manifest.
- Acceptance criteria: SW registers in build; manifest valid.
- Checklist: [ ] plugin [ ] manifest [ ] register.
- Requirement ref: FR-11.
- Status: NOT STARTED.

### T1.5 — Folder structure & aliases
- Description: Create modular dirs and path aliases.
- Scope: app/components/features/data/store/i18n/lib/styles + `@/`.
- Dependencies: T1.1.
- Expected output: documented structure.
- Acceptance criteria: aliases resolve; structure matches TECHNICAL_ARCHITECTURE.md.
- Checklist: [ ] dirs [ ] aliases.
- Requirement ref: §10, maintainability.
- Status: NOT STARTED.

### T1.6 — Routing skeleton
- Description: Placeholder routes `/`, `/practice/:edition`, completion state, 404.
- Scope: navigation skeleton only.
- Dependencies: T1.3.
- Expected output: placeholder routes navigable.
- Acceptance criteria: navigation between placeholders works.
- Checklist: [ ] routes [ ] 404.
- Requirement ref: §10, A4.
- Status: NOT STARTED.

### T1.7 — ESLint + Prettier + strict TS
- Description: Lint/format configuration.
- Scope: tooling only.
- Dependencies: T1.1.
- Expected output: clean lint pass.
- Acceptance criteria: `lint` passes on scaffold.
- Checklist: [ ] eslint [ ] prettier.
- Requirement ref: quality.
- Status: NOT STARTED.

### T1.8 — Test tooling
- Description: Vitest + Testing Library (Playwright per A8).
- Scope: test runner + sample test.
- Dependencies: T1.1.
- Expected output: sample test runs.
- Acceptance criteria: `test` executes a passing sample.
- Checklist: [ ] vitest [ ] RTL [ ] sample.
- Requirement ref: §13, A8.
- Status: NOT STARTED.

### T1.9 — Bangla font setup
- Description: Hind Siliguri / Noto Sans Bengali woff2, `font-display: swap`, mixed-script line-height.
- Scope: font assets + base typography.
- Dependencies: T1.2.
- Expected output: Bangla renders correctly.
- Acceptance criteria: Bangla sample renders with correct line-height.
- Checklist: [ ] woff2 [ ] swap [ ] line-height.
- Requirement ref: §8, NFR-08.
- Status: NOT STARTED.

### T1.10 — Build verification
- Description: Production build + preview.
- Scope: build pipeline.
- Dependencies: T1.2–T1.9.
- Expected output: build artifact.
- Acceptance criteria: `build` succeeds; preview serves.
- Checklist: [ ] build [ ] preview.
- Requirement ref: §11.
- Status: NOT STARTED.

### T1.11 — i18n foundation (A5)
- Description: react-i18next, en/bn resource structure, language context, localStorage persistence.
- Scope: thin i18n layer; no locale routing.
- Dependencies: T1.3.
- Expected output: working language switch.
- Acceptance criteria: toggle switches a sample string en ⇄ bn; choice persists.
- Checklist: [ ] i18next [ ] en/bn bundles [ ] persistence.
- Requirement ref: A5, §8.
- Status: NOT STARTED.

**P1 gate:** app boots, routes render, build + tests run → REVIEW REQUIRED → user approval.

---

## P2 — Design System Foundation (Stage C)

| ID | Task | Deps | Acceptance criteria | Ref | Status |
|---|---|---|---|---|---|
| T2.1 | Design tokens (color/space/radius/shadow/z) | P1 | Mapped to Tailwind | §8 | NOT STARTED |
| T2.2 | Typography scale + mixed-script | T2.1 | Bangla/English scale documented | §8, NFR-08 | NOT STARTED |
| T2.3 | Accessible feedback colors | T2.1 | Correct/incorrect AA contrast | FR-05, NFR-04 | NOT STARTED |
| T2.4 | Motion tokens + reduced-motion | T2.1 | Flip 300–400 ms; crossfade fallback | FR-06, NFR-03 | NOT STARTED |
| T2.5 | Icon set (✓/✗/nav/filter/globe) | T2.1 | Accessible icons | FR-05, A5 | NOT STARTED |

## P3 — Reusable Component Library (Stage C)

| ID | Task | Deps | Acceptance criteria | Ref | Status |
|---|---|---|---|---|---|
| T3.1 | Button (variants/disabled/loading) | P2 | All states + a11y | FR-05 | NOT STARTED |
| T3.2 | OptionCard (select/lock/correct/wrong) | P2 | Dual-cue states | FR-03/04/05 | NOT STARTED |
| T3.3 | FlipCard (3D, gated, reduced-motion) | P2 | Smooth flip; gating prop | FR-06 | NOT STARTED |
| T3.4 | ProgressHeader (X/N, answered, bar) | P2 | Correct totals | FR-08 | NOT STARTED |
| T3.5 | NavBar/AppHeader (back/title) | P2 | Responsive, focus | FR-07 | NOT STARTED |
| T3.6 | EditionCard | P2 | Ordinal+year+track+count | FR-01 | NOT STARTED |
| T3.7 | SubjectChip (multi-select+count) | P2 | Toggle + count | FR-02 | NOT STARTED |
| T3.8 | EmptyState | P2 | Message + action | §12 | NOT STARTED |
| T3.9 | CompletionSummary | P2 | Counts + actions | FR-09 | NOT STARTED |
| T3.10 | OfflineBanner + ErrorBoundary | P2 | Offline/error visible | FR-11 | NOT STARTED |
| T3.11 | LanguageToggle (A5) | T1.11 | en⇄bn, persisted | A5 | NOT STARTED |
| T3.12 | FilterDrawer (sheet/panel) (A2) | T3.7 | Open/close, apply/reset, responsive | FR-02 | NOT STARTED |

## P4 — Screen UI Assembly (Stage C, mock data)

| ID | Task | Deps | Acceptance criteria | Ref | Status |
|---|---|---|---|---|---|
| T4.1 | Mock fixtures (schema-conformant) | P2 | 2–3 sample editions | §9, A6 | NOT STARTED |
| T4.2 | Home screen UI (bilingual) | T3.6/11, T4.1 | Matches S1, all states, i18n keys | FR-01, A5 | NOT STARTED |
| T4.3 | Practice UI front+back (bilingual) | T3.2/3/4/5 | Matches S2/S3, i18n keys | FR-03–08 | NOT STARTED |
| T4.4 | Filter Drawer UI | T3.12, T4.1 | Matches S4 | FR-02, A2 | NOT STARTED |
| T4.5 | Completion UI | T3.9 | Matches S5 | FR-09 | NOT STARTED |
| T4.6 | Global states (load/empty/error/offline) | T3.8/10 | Across screens | §12 | NOT STARTED |
| T4.7 | Responsive pass 360→1440 | T4.2–5 | No overflow/clipping | §8, NFR-06 | NOT STARTED |
| T4.8 | **UI Review Gate** | T4.2–7 | **User explicit approval (both languages)** | §6 | NOT STARTED |

## P5 — Session State & Core Practice Logic (Stage D)

| ID | Task | Deps | Acceptance criteria | Ref | Status |
|---|---|---|---|---|---|
| T5.1 | Data types + local loader | P4 | Loads typed JSON | §9 | NOT STARTED |
| T5.2 | Zustand session store | T5.1 | Per-question state by id | FR-07 | NOT STARTED |
| T5.3 | Selection logic | T5.2 | Single-select | FR-04 | NOT STARTED |
| T5.4 | Check + gating + lock | T5.3 | Disabled→check→lock | FR-05 | NOT STARTED |
| T5.5 | Flip gating | T5.4 | Flip only after check | FR-06 | NOT STARTED |
| T5.6 | Feedback derivation | T5.4 | Correct/wrong dual-cue | FR-05 | NOT STARTED |

## P6 — Filter Drawer, Navigation, Keyboard, Completion (Stage D)

| ID | Task | Deps | Acceptance criteria | Ref | Status |
|---|---|---|---|---|---|
| T6.1 | Filter drawer logic + counts/totals | T5.2 | Recomputes set/bounds | FR-02 | NOT STARTED |
| T6.2 | Prev/Next + state retention | T5.2 | State preserved on revisit | FR-07 | NOT STARTED |
| T6.3 | Progress computation | T6.1/2 | X/N + answered | FR-08 | NOT STARTED |
| T6.4 | Keyboard shortcuts | T5.4/5 | 1–4/Enter/F/arrows, gated | FR-10 | NOT STARTED |
| T6.5 | Completion logic | T6.2 | Attempted/correct end state | FR-09 | NOT STARTED |
| T6.6 | Empty-filter handling | T6.1 | Empty state + reset | §12 | NOT STARTED |

## P7 — Data Validation & Offline (Stage D)

| ID | Task | Deps | Acceptance criteria | Ref | Status |
|---|---|---|---|---|---|
| T7.1 | Build-time validation script | T5.1 | Fails on invalid data | §9 | NOT STARTED |
| T7.2 | Real dataset integration | T7.1, content QA | Phased editions live | §9, A6 | NOT STARTED |
| T7.3 | Offline SW verification | T1.4, T7.2 | Airplane-mode reload works | FR-11 | NOT STARTED |
| T7.4 | Data loading/error states | T5.1 | Graceful load/error | §12 | NOT STARTED |

## P8 — QA, A11y, Performance & Vercel Deploy (Stage G)

| ID | Task | Deps | Acceptance criteria | Ref | Status |
|---|---|---|---|---|---|
| T8.1 | Functional test suite | P5–7 | Core rules covered | §13 | NOT STARTED |
| T8.2 | Component/UI tests | P3–4 | States render | §13 | NOT STARTED |
| T8.3 | E2E flows (Playwright) | P6 | Start→answer→filter→complete | A8 | NOT STARTED |
| T8.4 | Accessibility audit | P4–7 | Lighthouse ≥95, axe clean | §8, NFR-04 | NOT STARTED |
| T8.5 | Performance budgets | P7 | LCP/feedback/fps met | NFR-01/02/03 | NOT STARTED |
| T8.6 | Cross-browser/responsive + bilingual QA | P4–7 | 360–1440; en+bn correct | NFR-06/07/08, A5 | NOT STARTED |
| T8.7 | Security/dependency audit | P1–7 | No high vulns | quality | NOT STARTED |
| T8.8 | Production build | T8.1–7 | Optimized artifact | §11 | NOT STARTED |
| T8.9 | Deploy to Vercel (SPA rewrites) | T8.8, A7 | Live URL; client routes resolve | §10, A7 | NOT STARTED |
| T8.10 | Post-deploy smoke test | T8.9 | Live flows pass | §13 | NOT STARTED |

---

## Deferred (v2 — not scheduled)

Backend, database, API, authentication, authorization, cloud sync (generic Stages E/F). Promote only via explicit user decision + change control.

## Traceability

See REQUIREMENTS.md §6 for the full requirement → task matrix. Every MVP FR/NFR and decision A2/A5/A7 maps to ≥ 1 task above.