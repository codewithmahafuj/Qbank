# Qbank — Screen Inventory

| Field | Value |
|---|---|
| Document | SCREEN_INVENTORY.md |
| Version | 1.0 |
| Date | 15 November 2026 |
| Phase | P0 — REVIEW REQUIRED |

Revised for **A2** (filter is a Practice drawer; no separate Session Setup screen) and **A5** (bilingual toggle). Each screen lists purpose, role, sections, components, data, actions, navigation, states, responsive needs, and requirement refs.

## Module: Discovery

### S1 — Home (Edition Library) · route `/`

| Field | Detail |
|---|---|
| Purpose | Choose a BCS edition to practice |
| Role | Candidate |
| Main sections | App header (title + LanguageToggle), edition card grid, footer |
| Components | AppHeader, LanguageToggle, EditionCard, Container, EmptyState |
| Data displayed | Available editions: ordinal, exam year, track, question count |
| User actions | Tap edition → Practice; toggle language |
| Navigation dest | S2 Practice (`/practice/:edition`) |
| UI states | default, loading, empty (no datasets), error |
| Responsive | 1-col mobile → 2/3-col grid desktop |
| Requirements | FR-01, NFR-06, NFR-08 |

## Module: Practice

### S2 — Practice / Question Front · route `/practice/:edition`

| Field | Detail |
|---|---|
| Purpose | Answer one question at a time |
| Role | Candidate |
| Main sections | ProgressHeader, FlipCard front (question + 4 OptionCards), action bar (Check, Filter), NavBar (Prev/Next) |
| Components | ProgressHeader, FlipCard, OptionCard, Button, NavBar, FilterDrawer trigger, LanguageToggle |
| Data displayed | Current question text + options; session progress; subject filter state |
| User actions | Select option; Check; Flip (after check); open Filter Drawer; Prev/Next; keyboard; toggle language; back home |
| Navigation dest | S3 (flip), S4 (drawer overlay), S5 (last Next), S1 (back, confirm-discard A3) |
| UI states | default, selected, checked-correct, checked-incorrect, locked, loading, error |
| Responsive | Single column; touch targets ≥ 44 px |
| Requirements | FR-03, FR-04, FR-05, FR-07, FR-08, FR-10, NFR-04 |

### S3 — Practice / Explanation Back (flip state of S2)

| Field | Detail |
|---|---|
| Purpose | Reveal correct answer + reasoning |
| Role | Candidate |
| Main sections | FlipCard back: correct answer (letter + text), explanation, flip-back control |
| Components | FlipCard, Badge, Button |
| Data displayed | correctIndex, explanation |
| User actions | Flip back → S2 |
| Navigation dest | S2 (question front) |
| UI states | revealed; reduced-motion crossfade |
| Responsive | Matches S2 card dimensions |
| Requirements | FR-06, NFR-03 |

### S4 — Filter Drawer (overlay within S2) — A2

| Field | Detail |
|---|---|
| Purpose | Narrow subjects mid-session |
| Role | Candidate |
| Main sections | Subject chip grid with counts, Apply / Reset, close control |
| Components | FilterDrawer, SubjectChip, Button, EmptyState |
| Data displayed | Subject taxonomy + per-subject counts for the edition |
| User actions | Multi-select subjects; Apply (recompute set); Reset; close |
| Navigation dest | Back to S2 with filtered set; S6 if empty |
| UI states | open, closed, empty-result |
| Responsive | Bottom sheet (mobile) / side panel (desktop) |
| Requirements | FR-02, Flow 4 |

### S6 — Empty Filter State (within S2/S4)

| Field | Detail |
|---|---|
| Purpose | Inform when no questions match the filter |
| Role | Candidate |
| Main sections | Empty illustration/message + reset action |
| Components | EmptyState, Button |
| Data displayed | None (empty result) |
| User actions | Reset filter → all subjects |
| Navigation dest | S2 (restored set) |
| UI states | empty |
| Responsive | Centered, single column |
| Requirements | FR-02, §12 edge cases |

## Module: Session End

### S5 — Completion (in-practice end state — A4)

| Field | Detail |
|---|---|
| Purpose | End-of-session summary |
| Role | Candidate |
| Main sections | Attempted/correct counts, Restart, Back-to-Home |
| Components | CompletionSummary, Button |
| Data displayed | Attempted count, correct count (no negative marking in MVP) |
| User actions | Restart session; Back to Home |
| Navigation dest | S2 (restart) or S1 (home) |
| UI states | success |
| Responsive | Centered card, single column |
| Requirements | FR-09 |

## Cross-Cutting UI

| Element | Purpose | Components | Requirements |
|---|---|---|---|
| App Loading shell | Initial load feedback | Skeleton/Spinner | §12 |
| OfflineBanner | Notify offline status | OfflineBanner | FR-11 |
| ErrorBoundary | Graceful runtime errors | ErrorBoundary | §12 |
| 404 route | Unknown route | EmptyState | §10 |
| LanguageToggle | en ⇄ bn chrome (global header) | LanguageToggle | A5 |

## Navigation Structure

```
/ (S1 Home)
  └─ tap edition → /practice/:edition (S2 Practice, all subjects)
        ├─ flip ↔ S3 Explanation Back
        ├─ open filter ↔ S4 Filter Drawer → (empty? S6)
        ├─ last Next → S5 Completion → Restart (S2) / Home (S1)
        └─ back → S1 (confirm-discard, A3)
LanguageToggle available globally (A5).
```

## Component Inventory (mapping)

| Component | Used by | Task |
|---|---|---|
| AppHeader / NavBar | S1, S2 | T3.5 |
| LanguageToggle | global | T3.11 |
| EditionCard | S1 | T3.6 |
| ProgressHeader | S2 | T3.4 |
| FlipCard | S2, S3 | T3.3 |
| OptionCard | S2 | T3.2 |
| Button | all | T3.1 |
| SubjectChip | S4 | T3.7 |
| FilterDrawer | S4 | T3.12 |
| EmptyState | S1, S6, 404 | T3.8 |
| CompletionSummary | S5 | T3.9 |
| OfflineBanner / ErrorBoundary | global | T3.10 |