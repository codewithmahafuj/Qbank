# Qbank — Development Roadmap

| Field | Value |
|---|---|
| Document | DEVELOPMENT_ROADMAP.md |
| Version | 1.0 |
| Date | 15 November 2026 |
| Phase | P0 — REVIEW REQUIRED |

## 1. Philosophy

Incremental, phase-by-phase, **UI-first**, mock-data-driven, with **explicit user approval gates**. Never build everything at once; never skip a phase; never start a new phase without approval; never auto-mark a task/phase complete. UI is decoupled from data/backend until P5. Backend is **out of scope for MVP** (frontend-only).

## 2. Phase Map

| Phase | Stage | Name | Completion gate | Depends on | Status |
|---|---|---|---|---|---|
| P0 | A | Analysis & Planning | Docs + roadmap approved by user | — | REVIEW REQUIRED |
| P1 | B | Scaffold & Tooling (+i18n, PWA) | App boots; routes render; build + tests run | P0 | NOT STARTED |
| P2 | C | Design System Foundation | Tokens / typography / motion approved | P1 | NOT STARTED |
| P3 | C | Reusable Component Library | All components/states/a11y reviewed | P2 | NOT STARTED |
| P4 | C | Screen UI Assembly (mock data, bilingual) | **UI Review Gate — explicit user approval** | P3 | NOT STARTED |
| P5 | D | Session State & Core Practice Logic | Core loop on local data; unit tests pass | P4 | NOT STARTED |
| P6 | D | Filter Drawer, Navigation, Keyboard, Completion | Full flow functional; tests pass | P5 | NOT STARTED |
| P7 | D | Data Validation & Offline | Validation enforces schema; offline reload works | P5/P6 | NOT STARTED |
| P8 | G | QA, A11y, Performance & Vercel Deploy | Quality bars met; release approved | P7 | NOT STARTED |
| — | E/F | Backend / API Integration | **Deferred to v2 (cloud sync)** | — | DEFERRED |

Stages E (Backend) and F (Integration) from the generic template **do not apply to MVP**; "real data" means bundled, validated static JSON, handled in P7.

## 3. Status Legend

**NOT STARTED · IN PROGRESS · BLOCKED · REVIEW REQUIRED · APPROVED · COMPLETE**

A phase is COMPLETE only when: all tasks implemented; all acceptance criteria satisfied; required tests pass; no known blocking issues; **user has reviewed and approved**.

## 4. Dependencies & Critical Path

Critical path (single-dev, UI-first): **P0 → P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8**.

Key blocking dependencies:
- **P4 UI approval blocks all functionality (P5+).**
- **Content readiness (A6) blocks T7.2** (real editions). Mock data keeps UI unblocked.
- Design tokens (P2) block every component (P3).
- i18n foundation (T1.11) blocks LanguageToggle (T3.11) and bilingual screens (T4.2/T4.3).
- Vercel choice (A7) blocks only T8.9 (late).

## 5. Parallelization Opportunities

- Mock fixtures (T4.1) + data schema types (T5.1) can be drafted alongside P2/P3.
- Build-time validation script (T7.1) can be prototyped early.
- Component tasks within P3 are largely independent once P2 tokens exist.

## 6. Sequence Rationale

Lock spec (P0) → stable scaffold (P1) → design language (P2) → components (P3) → **fully reviewable bilingual UI on mock data (P4, user gate)** → behavior (P5–P6) → data/offline hardening (P7) → quality + Vercel ship (P8). This satisfies the UI-first rule: the entire UI is completed and approved before any data/logic integration.

## 7. Phase Summaries

- **P0 — Analysis & Planning:** requirements extraction, traceability, screen inventory, architecture, roadmap, task breakdown, 8 docs. *(current)*
- **P1 — Scaffold & Tooling:** Vite+React+TS, Tailwind, Router/Zustand/Motion, PWA, folder structure, routing skeleton, lint/format, test tooling, Bangla font, build verification, i18n foundation.
- **P2 — Design System Foundation:** tokens, typography (mixed-script), accessible feedback colors, motion tokens, icons.
- **P3 — Reusable Component Library:** Button, OptionCard, FlipCard, ProgressHeader, NavBar, EditionCard, SubjectChip, EmptyState, CompletionSummary, OfflineBanner/ErrorBoundary, LanguageToggle, FilterDrawer.
- **P4 — Screen UI Assembly:** mock fixtures; Home, Practice (front/back), Filter Drawer, Completion; global states; responsive pass; **UI Review Gate**.
- **P5 — Session State & Core Logic:** data types/loader, Zustand store, selection, check+gating+lock, flip gating, feedback derivation.
- **P6 — Filter/Nav/Keyboard/Completion:** drawer logic+counts, prev/next+retention, progress, keyboard, completion, empty-filter.
- **P7 — Data Validation & Offline:** validation script, real dataset integration (gated), offline SW verification, data load/error states.
- **P8 — QA & Deploy:** functional/component/e2e tests, a11y audit, performance budgets, cross-browser+bilingual QA, security audit, production build, Vercel deploy, smoke test.

## 8. Risks

See KNOWN_ISSUES.md. Top: explanation accuracy; content volume delaying real data; Bangla font weight vs LCP; flip jank on low-end; SW cache staleness; i18n scope creep (A5); v1.1 scope creep; approval-gate latency.

## 9. Change Control

Any scope change must be logged in IMPLEMENTATION_LOG.md, reflected in REQUIREMENTS.md traceability, and approved by the user before implementation. Deferred items stay deferred unless explicitly promoted.