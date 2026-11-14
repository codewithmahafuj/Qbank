# Qbank — Known Issues, Risks & Blockers

| Field | Value |
|---|---|
| Document | KNOWN_ISSUES.md |
| Version | 1.0 |
| Date | 15 November 2026 |
| Phase | P0 — REVIEW REQUIRED |

Tracks open issues, ambiguities, risks, and blockers. Severity: 🔴 high · 🟡 medium · 🟢 low.

## 1. Open Ambiguities (awaiting confirmation; defaults applied)

| ID | Item | Default assumption | Severity | Status |
|---|---|---|---|---|
| A3 | Back-to-home mid-session behavior | Confirm-discard dialog | 🟢 | Open |
| A4 | Completion routing | In-practice end state (no separate route) | 🟢 | Open |
| A6 | Which real edition datasets exist now | Mock-first; real data gated on QA | 🟡 | Open |
| A8 | Test depth/tooling | Vitest + Testing Library + Playwright | 🟢 | Open |

> A1, A2, A5, A7 are **locked** (see REQUIREMENTS.md / IMPLEMENTATION_LOG.md).

## 2. Blockers

| ID | Blocker | Blocks | Mitigation | Status |
|---|---|---|---|---|
| B1 | Content readiness — full 200-question sets with verified explanations | T7.2 (real dataset integration) | Mock fixtures keep UI/logic unblocked; phased edition publish after QA | Open (expected) |
| B2 | P0 user approval | P1 start | Docs submitted for review | Pending |

## 3. Risks & Mitigations

| ID | Risk | Severity | Mitigation | Owner phase |
|---|---|---|---|---|
| R1 | Explanation accuracy vs official BPSC key | 🔴 | SME review; `sourceRef`; correction process; handle cancelled/grace questions | P7 |
| R2 | Content volume (200 × N editions) delays real data | 🟡 | Phased QA gate; ship per-edition when ready | P7 |
| R3 | Bangla font weight hurts LCP | 🟡 | woff2 subset; `font-display: swap`; measure in P8 | P1/P8 |
| R4 | Flip animation jank on low-end devices | 🟡 | GPU-friendly transforms; reduced-motion fallback; 60 fps budget check | P2/P8 |
| R5 | Service-worker cache staleness | 🟡 | Versioned precache; update prompt; verify offline reload | P7 |
| R6 | i18n scope creep (A5) | 🟡 | Thin dictionary + toggle only; no locale routing; lock string keys early | P1–P4 |
| R7 | Scope creep from v1.1 feature list | 🟡 | Locked MVP table; change control via IMPLEMENTATION_LOG | All |
| R8 | Approval-gate latency stalls progress | 🟢 | Clear gates + reviewable increments; parallelizable prep work | All |
| R9 | Answer-key disputes / corrections | 🟡 | Cite source; flag and resolve; version datasets | P7 |

## 4. Resolved

| ID | Item | Resolution | Date |
|---|---|---|---|
| A1 | Authoritative source | PRD v1.1 in chat | 2026-11-15 |
| A2 | Subject filter placement | Practice drawer overlay | 2026-11-15 |
| A5 | UI language | Bilingual toggle (en ⇄ bn) | 2026-11-15 |
| A7 | Hosting | Vercel | 2026-11-15 |
| — | "50th BCS" example in original draft | Replaced with data-driven, verified, phased 43rd–47th regular launch | 2026-11-14 |

## 5. Issue template (copy for future updates)

```
| ID | <issue/risk> | <severity> | <mitigation/next step> | <status> |
```