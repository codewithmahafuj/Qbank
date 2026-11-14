# Qbank — Requirements Register

| Field | Value |
|---|---|
| Document | REQUIREMENTS.md |
| Version | 1.0 |
| Date | 15 November 2026 |
| Source | PRD v1.1 (authoritative, A1) |
| Phase | P0 — REVIEW REQUIRED |

Every requirement below traces to at least one task in TASK_CHECKLIST.md. IDs are stable.

## 1. Functional Requirements (MVP)

### FR-01 — Edition Home
Data-driven cards per available edition; no hard-coded list. Each card shows ordinal + exam year + track (e.g., "46th BCS · 2024 · Regular") and total question count.
- AC: an edition appears only when its dataset passes validation; displayed count matches data.
- Tasks: T3.6, T4.2.

### FR-02 — Subject Filter (Practice Drawer, A2)
Multi-select subject chips with per-subject counts, opened from a drawer on the Practice screen; "All subjects" default; syllabus-aligned taxonomy.
- AC: filtering changes the active set, the "X / N" total, and navigation bounds; empty result shows an empty state with reset.
- Tasks: T3.7, T3.12, T4.4, T6.1, T6.6.

### FR-03 — Question Display
One question at a time with exactly four labeled options A–D.
- AC: long Bangla/English text wraps without clipping; only one question visible.
- Tasks: T3.2, T4.3.

### FR-04 — Selection
Single-select; selected option has a clear visual state.
- AC: selecting a new option deselects the previous; keyboard-accessible.
- Tasks: T3.2, T5.3.

### FR-05 — Check Answer
Disabled until an option is selected. On check: options lock; correct = green + ✓ + "Correct"; wrong pick = red + ✗ "Incorrect" while the correct option also highlights.
- AC: feedback never relies on color alone; no re-check; state persists on revisit.
- Tasks: T2.3, T3.1, T3.2, T5.4, T5.6.

### FR-06 — Flip Explanation
Enabled **only after checking**. Back shows correct answer (letter + text) and an explanation stating the reason. Smooth 3D flip (~300–400 ms); `prefers-reduced-motion` → crossfade.
- AC: flip disabled before check; flip-back returns to question; answer state unaffected by flipping.
- Tasks: T2.4, T3.3, T5.5.

### FR-07 — Navigation
Prev disabled at first; Next through last. Per-question state (selection, checked, result) retained for the session.
- AC: revisiting a checked question shows its locked result; navigation never resets answered state.
- Tasks: T3.5, T5.2, T6.2.

### FR-08 — Progress
"Question X / N" (N = filtered set size) + answered count + thin progress bar.
- AC: X/N stay correct under filtering and navigation.
- Tasks: T3.4, T6.3.

### FR-09 — Completion
After the last question, a simple end state shows attempted/correct counts with Restart and Back-to-Home.
- AC: reachable via Next on last question; full score summary remains v1.1; no negative marking in MVP.
- Tasks: T3.9, T4.5, T6.5.

### FR-10 — Keyboard (desktop)
1–4 / A–D select, Enter checks, F flips, ←/→ navigate.
- AC: shortcuts respect gating (no check before select, no flip before check).
- Tasks: T6.4.

### FR-11 — Offline
All data bundled; zero network calls during practice; service worker caches app shell so reload works offline after first visit.
- AC: airplane-mode reload still loads and practices.
- Tasks: T1.4, T3.10, T7.3.

## 2. Non-Functional Requirements

| ID | Requirement | Target | Tasks |
|---|---|---|---|
| NFR-01 | Largest Contentful Paint | < 2.5 s (mid-range mobile / 4G) | T8.5, T8.8 |
| NFR-02 | Answer feedback latency | < 100 ms (local) | T5.4, T8.5 |
| NFR-03 | Flip animation | 60 fps on mid-range devices | T2.4, T8.5 |
| NFR-04 | Accessibility | Lighthouse ≥ 95; WCAG 2.1 AA | T2.3, T8.4 |
| NFR-05 | Offline reload | Works after first visit | T7.3 |
| NFR-06 | Responsive | Usable 360 px → ≥ 1440 px | T4.7, T8.6 |
| NFR-07 | Console hygiene | Zero console errors | T8.1, T8.6 |
| NFR-08 | Bilingual rendering | Correct Bangla conjuncts/numerals, mixed-script line-height | T1.9, T2.2, T8.6 |

## 3. Data Requirements

```ts
type Track = 'regular' | 'special';

interface Question {
  id: string;            // "bcs47-001"
  edition: number;       // 47
  examYear: number;      // 2025
  track: Track;          // regular | special
  number: number;        // 1..200
  subject: SubjectTag;   // syllabus-aligned enum
  text: string;          // Bangla / English / mixed
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;   // must state the reason, not just the key
  sourceRef?: string;    // paper/set reference for verification
}
```

- Storage: static TS/JSON per edition, bundled in the project.
- Build-time validation: unique IDs; exactly 4 non-empty options; valid `correctIndex`; non-empty explanation; sequential numbering; valid subject tags. Invalid data fails the build.
- Content pipeline: digitize → SME explanation → verify vs official BPSC key (handle cancelled/grace questions) → QA sign-off → publish edition.
- Launch target: recent regular editions **43rd–47th, phased** (A6).
- Tasks: T5.1, T7.1, T7.2.

### Subject Taxonomy (syllabus-aligned; verify distribution per edition)

বাংলা ভাষা ও সাহিত্য · English Language · English Literature · বাংলাদেশ বিষয়াবলি · আন্তর্জাতিক বিষয়াবলি · ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা · সাধারণ বিজ্ঞান · কম্পিউটার ও তথ্য প্রযুক্তি · গাণিতিক যুক্তি · মানসিক দক্ষতা · নৈতিকতা, মূল্যবোধ ও সুশাসন।

## 4. Business Rules

1. Only one option selectable at a time (FR-04).
2. Check disabled until a selection exists (FR-05).
3. Options lock permanently after check within the session (FR-05).
4. Flip enabled only after check (FR-06).
5. Feedback is dual-cue: color + icon + text; correct option always revealed on check (FR-05).
6. Filter recomputes active set, totals, and navigation bounds (FR-02).
7. Per-question state retained across navigation for the session (FR-07).
8. Completion counts = attempted / correct; no negative marking in MVP (FR-09).
9. Keyboard shortcuts obey the same gating as pointer actions (FR-10).
10. Practice makes zero network calls; offline reload supported (FR-11).

## 5. Assumptions Log

| ID | Status | Assumption / Decision |
|---|---|---|
| A1 | Locked | PRD v1.1 in chat is authoritative. |
| A2 | Locked | Subject filter = Practice drawer overlay. |
| A3 | Open (default) | Back-to-home mid-session → confirm-discard dialog. |
| A4 | Open (default) | Completion = in-practice end state. |
| A5 | Locked | Bilingual UI toggle (en ⇄ bn); thin i18n layer. |
| A6 | Open (default) | Mock-first; real editions gated on QA. |
| A7 | Locked | Vercel static hosting (SPA rewrites). |
| A8 | Open (default) | Vitest + Testing Library + Playwright. |

## 6. Traceability Matrix (requirement → tasks)

| Requirement | Tasks |
|---|---|
| FR-01 | T3.6, T4.2 |
| FR-02 | T3.7, T3.12, T4.4, T6.1, T6.6 |
| FR-03 | T3.2, T4.3 |
| FR-04 | T3.2, T5.3 |
| FR-05 | T2.3, T3.1, T3.2, T5.4, T5.6 |
| FR-06 | T2.4, T3.3, T5.5 |
| FR-07 | T3.5, T5.2, T6.2 |
| FR-08 | T3.4, T6.3 |
| FR-09 | T3.9, T4.5, T6.5 |
| FR-10 | T6.4 |
| FR-11 | T1.4, T3.10, T7.3 |
| NFR-01/02/03 | T2.4, T5.4, T8.5, T8.8 |
| NFR-04 | T2.3, T8.4 |
| NFR-05 | T7.3 |
| NFR-06 | T4.7, T8.6 |
| NFR-07 | T8.1, T8.6 |
| NFR-08 | T1.9, T2.2, T8.6 |
| Data (§3) | T5.1, T7.1, T7.2 |
| A2 (drawer) | T3.12, T4.4, T6.1 |
| A5 (i18n) | T1.11, T3.11, T4.2, T4.3, T8.6 |
| A7 (Vercel) | T8.9 |

## 7. Out of Scope / Deferred

- Backend, database, API, authentication, authorization → **v2 (cloud sync)**. Stages E/F of the generic roadmap do not apply to MVP.
- Score summary, persistence, review mode, bookmarks, dark mode, timer, subject stats → **v1.1**.
- Third-party service integrations: **none in MVP** (vite-plugin-pwa is build tooling).