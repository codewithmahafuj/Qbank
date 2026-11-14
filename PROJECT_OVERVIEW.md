# Qbank — Project Overview

| Field | Value |
|---|---|
| Product | Qbank |
| Document | PROJECT_OVERVIEW.md |
| Version | 1.0 |
| Date | 15 November 2026 |
| Phase | P0 — Planning & Architecture |
| Phase status | REVIEW REQUIRED |
| Source of truth | PRD v1.1 (in-chat); no PDF exists |

## 1. Vision

Qbank is a **frontend-only web app** that lets Bangladesh Civil Service (BCS) Preliminary candidates practice previous-year MCQs in a focused, flashcard-style interface: one question at a time, instant answer validation, and a flip-to-reveal explanation. It is built for **active recall**, not passive reading.

Exam context (BPSC): the Preliminary is **200 MCQs / 200 marks / 2 hours**, with **−0.50 negative marking** per wrong answer in the real exam. Content is bilingual (Bangla + English).

## 2. Problem

Candidates practice from static PDFs or basic quiz sites that lack interactive answer checking with clear visual feedback, per-question explanations, a distraction-free one-question flow, subject targeting, and progress visibility. Qbank addresses each directly.

## 3. Goals & Non-Goals

**Primary goals**

- Effective practice of BCS Preliminary MCQs via active recall.
- Instant, unambiguous correct/incorrect feedback.
- A clear explanation for every question (the *why*, not just the key).
- A distraction-free, mobile-first practice flow.
- Subject-wise targeting within an edition.

**Secondary goals**

- A reusable, validated question-bank structure for future expansion.
- Per-edition progress visibility and smooth, satisfying motion.

**Non-goals (v1.0)** — backend, accounts, cloud sync; full timed mock-exam engine; spaced repetition; analytics dashboard.

## 4. Target Users & Roles

- **Candidate / Learner** — the only app role. BCS Preliminary candidates and other Bangladesh government-job aspirants; primarily mobile users in Bangladesh, plus desktop; bilingual Bangla/English readers.
- No admin/auth role in MVP. Content authoring is an **offline editorial process**, not an app role.

## 5. Scope

**MVP (v1.0)** — edition home; subject filter (Practice drawer); flashcard question interface; single-select; check answer with locked options and dual-cue feedback; gated flip explanation; prev/next navigation with state retention; progress indicator; completion state; keyboard shortcuts; bilingual UI toggle; offline (bundled data + service worker); Bangla typography; WCAG 2.1 AA.

**v1.1 (post-MVP)** — LocalStorage progress persistence; score summary (optional negative-marking simulation); wrong-answer-only review; bookmarks; dark mode; timer mode; per-subject statistics.

**v2+** — accounts/cloud sync; spaced repetition; full-length timed mock mode; community explanations; analytics dashboard. **Backend/API integration belongs here, not in MVP.**

## 6. Locked Decisions

| ID | Decision |
|---|---|
| A1 | PRD v1.1 (in-chat) is the authoritative specification. |
| A2 | Subject filter lives in a **Filter Drawer overlay on the Practice screen** (no separate setup screen). Tapping an edition starts Practice with all subjects. |
| A5 | **Bilingual UI toggle** (English ⇄ Bangla) for chrome; question content stays bilingual. Adds a thin i18n layer to MVP. |
| A7 | Hosting target: **Vercel** (static SPA with client-route rewrites). |

## 7. Assumptions (labeled; revisit anytime)

| ID | Assumption |
|---|---|
| A3 | Back-to-home mid-session shows a simple confirm-discard dialog. |
| A4 | Completion is an in-practice end state, not a separate route. |
| A6 | Mock-first development; real editions gated on 200-question QA (phased 43rd–47th regular). |
| A8 | Testing: Vitest + Testing Library + Playwright e2e. |
| — | Language preference persists via localStorage (small exception to "persistence is v1.1"). |

## 8. Success Metrics

- ≥ 90% of beta users complete a 20-question session unassisted.
- ≥ 80% correctly interpret correct/incorrect feedback in a usability check.
- ≥ 99% crash-free sessions; zero console errors.
- Performance budgets met on a mid-range device (see REQUIREMENTS.md / TECHNICAL_ARCHITECTURE.md).
- Beta survey: explanation clarity ≥ 4 / 5.

## 9. Development Philosophy

Incremental, phase-by-phase, **UI-first**, mock-data-driven, with **explicit user approval gates**. Never build everything at once; never skip a phase; never start a new phase without approval; never auto-mark a task/phase complete. See DEVELOPMENT_ROADMAP.md.

## 10. Document Map

| Document | Purpose |
|---|---|
| [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) | This file — vision, scope, decisions |
| [REQUIREMENTS.md](./REQUIREMENTS.md) | FR/NFR register, data, business rules, traceability |
| [SCREEN_INVENTORY.md](./SCREEN_INVENTORY.md) | All screens, states, components, navigation |
| [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) | Phases, gates, dependencies, sequence |
| [TASK_CHECKLIST.md](./TASK_CHECKLIST.md) | Granular tasks with status |
| [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md) | Stack, structure, state, data, i18n, ADRs |
| [IMPLEMENTATION_LOG.md](./IMPLEMENTATION_LOG.md) | Chronological decisions/changes |
| [KNOWN_ISSUES.md](./KNOWN_ISSUES.md) | Open issues, risks, blockers |

## 11. Governance

Statuses used across all tracking docs: **NOT STARTED · IN PROGRESS · BLOCKED · REVIEW REQUIRED · APPROVED · COMPLETE**. A phase is COMPLETE only when all tasks are done, acceptance criteria satisfied, tests pass, no blocking issues remain, **and the user has reviewed and approved**. P0 is currently **REVIEW REQUIRED**.