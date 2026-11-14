# Qbank — Technical Architecture

| Field | Value |
|---|---|
| Document | TECHNICAL_ARCHITECTURE.md |
| Version | 1.0 |
| Date | 15 November 2026 |
| Phase | P0 — REVIEW REQUIRED |
| Scope | Frontend-only MVP; no backend |

> This document describes the intended architecture. **No code or scaffold exists yet** — it is created in P1 upon approval.

## 1. Stack & Rationale

| Concern | Choice | Why |
|---|---|---|
| Framework | React + TypeScript | Component model, type safety, maintainability |
| Build | Vite | Fast dev/build, static output |
| Styling | Tailwind CSS | Token-driven, consistent, responsive utilities |
| Animation | Framer Motion | Smooth flip/entrance, reduced-motion support |
| State | Zustand | Lightweight session store, no boilerplate |
| Routing | React Router | Client routes `/`, `/practice/:edition` |
| i18n | react-i18next | Standard, scalable en/bn dictionaries (A5) |
| Offline | vite-plugin-pwa | Service worker + manifest (FR-11) |
| Testing | Vitest + Testing Library + Playwright | Unit/component/e2e (A8) |
| Hosting | Vercel | Static SPA with rewrites (A7) |

## 2. Folder Structure (planned)

```
Qbank/
├─ public/                 # static assets, fonts, manifest icons
├─ src/
│  ├─ app/                 # app entry, providers, router
│  ├─ components/          # reusable UI (Button, OptionCard, FlipCard, ...)
│  ├─ features/
│  │  ├─ home/             # edition library
│  │  ├─ practice/         # question front/back, filter drawer, completion
│  │  └─ ...
│  ├─ data/                # static edition JSON/TS + schema types
│  ├─ store/               # Zustand session store
│  ├─ i18n/                # en/bn resources, config
│  ├─ lib/                 # helpers, validation, hooks
│  └─ styles/              # tokens, base, fonts
├─ scripts/                # build-time data validation
├─ tests/                  # e2e (Playwright)
└─ docs/                   # (project docs live at root for visibility)
```

Path aliases: `@/` → `src/`. Structure must match this doc (T1.5 AC).

## 3. Routing

| Route | Screen | Notes |
|---|---|---|
| `/` | S1 Home | Edition library |
| `/practice/:edition` | S2 Practice | Front/back flip, filter drawer overlay, completion end state (A4) |
| `*` | 404 | Friendly not-found |

Completion is an **in-practice state**, not a separate route (A4). Vercel requires SPA rewrites so deep links resolve to `index.html` (T8.9).

## 4. State Model (Zustand)

Session store keyed by question ID:

```ts
interface QuestionState {
  selectedIndex: 0 | 1 | 2 | 3 | null;
  checked: boolean;
  isCorrect: boolean | null;
}

interface SessionState {
  edition: number;
  activeSubjects: SubjectTag[];   // empty = all
  orderedIds: string[];           // filtered, ordered question ids
  cursor: number;                 // current index
  byId: Record<string, QuestionState>;
  // actions: select, check, flip UI state, next, prev, setSubjects, restart
}
```

- Flip UI state can be local component state; answer state lives in the store (persists across navigation, FR-07).
- Derived selectors: current question, progress (X/N, answered), completion counts.
- No persistence in MVP (reset on refresh); persistence is v1.1. Language preference is the only localStorage item (A5).

## 5. Data Flow

1. Static edition datasets bundled under `src/data/`.
2. A typed loader reads the selected edition; build-time validation (`scripts/`) guarantees schema integrity (T7.1).
3. Practice consumes filtered, ordered questions from the store.
4. **Zero network calls during practice** (FR-11). Real datasets are gated on content QA (A6, T7.2).

## 6. i18n Approach (A5)

- react-i18next with `en` and `bn` resource bundles under `src/i18n/`.
- All UI chrome strings use translation keys; question content remains bilingual as authored.
- `LanguageToggle` in the global header; choice persisted to localStorage; default English.
- **No locale routing** (keep scope thin). Bangla UI uses the same Bangla font as content.

## 7. Offline / PWA (FR-11)

- vite-plugin-pwa generates manifest + service worker.
- Cache app shell + bundled assets (precache); practice needs no runtime fetches.
- Verify airplane-mode reload (T7.3). Guard against stale caches via versioned precache.

## 8. Styling & Design Tokens

- Tokens (color, spacing, radius, shadow, z-index, motion) defined in `src/styles/` and mapped into Tailwind config (P2).
- Feedback colors meet WCAG 2.1 AA; feedback always pairs color with icon + text (FR-05).
- Bangla font: Hind Siliguri / Noto Sans Bengali, woff2, `font-display: swap`, raised line-height (~1.6–1.7) for mixed script (T1.9, T2.2).
- Motion: flip 300–400 ms with easing; `prefers-reduced-motion` → crossfade (T2.4).

## 9. Testing Strategy (A8)

- **Unit (Vitest):** business rules — gating, lock, feedback derivation, filtering, progress, completion.
- **Component (Testing Library):** option states, flip gating, drawer, toggle, all visual states.
- **E2E (Playwright):** start → answer → filter → complete; bilingual smoke; offline reload.
- Accessibility: axe + Lighthouse (≥ 95) in P8.

## 10. Build & Deploy

- `vite build` → static artifact; code-splitting + font subsetting where practical.
- Deploy to **Vercel** with SPA rewrites (T8.9); post-deploy smoke test (T8.10).

## 11. Performance & Accessibility Budgets

LCP < 2.5 s (mid/4G) · feedback < 100 ms · 60 fps flip · Lighthouse a11y ≥ 95 · responsive 360–1440+ · zero console errors. (NFR-01..08)

## 12. Architecture Decision Records (ADRs)

| ADR | Decision | Status | Rationale |
|---|---|---|---|
| ADR-001 | Frontend-only MVP, static bundled data | Accepted | PRD constraint; no backend needed; offline-friendly |
| ADR-002 | Zustand for session state | Accepted | Minimal boilerplate; per-question keyed state |
| ADR-003 | Filter as Practice drawer (A2) | Accepted | User decision; fewer screens, filter anytime |
| ADR-004 | react-i18next bilingual toggle (A5) | Accepted | User decision; standard, scalable, thin scope |
| ADR-005 | Completion as in-practice state (A4) | Accepted (default) | Simpler routing; revisit if needed |
| ADR-006 | Vercel static hosting (A7) | Accepted | User decision; SPA rewrites required |
| ADR-007 | Build-time data validation | Accepted | Guarantees schema integrity before ship |

## 13. Constraints & Dependencies

Frontend-only; bundled data; content readiness gates real data (A6); Bangla font performance; modern browser support; no backend; offline service worker. See KNOWN_ISSUES.md for risks.