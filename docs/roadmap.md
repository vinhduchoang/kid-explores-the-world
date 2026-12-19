---
id: ROADMAP
title: "Roadmap — Phases, Sub-phases, Gates"
status: approved
version: 2
owner: project
last_updated: 2026-12-19
---

# Roadmap — Phases, Sub-phases & Gates

Canonical phase/gate plan for the project. Research history is in `docs/researchs/phase-0-deep-research.md`; where old Phase 1–4 labels differ, **this document wins**.

## 1. Principles

- Split phases at **risk, ownership, and quality-gate boundaries**, not by calendar alone.
- Each sub-phase has **one primary objective**, clear inputs/outputs, **1–4 weeks** indicative duration, and independent exit criteria. If longer or multi-objective, split further.
- Work packages may run in parallel when independent, but **gates are sequential**.
- A gate passes only with evidence: approved specs, `verify` report/artifacts, independent review, required human signoffs, updated traceability/changelog.
- Do not merge **validation/learning** with **production**, **feature build** with **hardening**, or **strategy decision** with **implementation**.
- Avoid over-splitting: a sub-phase must be a reviewable deliverable, not a single task.

## 2. Status overview

| Phase | Status |
|---|---|
| **0A — Research** | Done (`docs/researchs/phase-0-deep-research.md`) |
| **0B — Way-of-working & doc foundation** | Done 2026-12-18 (`CLAUDE.md`, `docs/way-of-working.md`, project docs, templates, FEAT-001 draft) |
| **1A — Spec freeze / approval** | **Next** |
| Remaining phases | Planned |

## 3. Phase 1 — Foundation & Feasibility

Goal: prove specs, environment, verification harness, platform feasibility, content/UX, asset pipeline, and legal constraints before feature production.

| Sub-phase | Objective / contents | Outputs | Exit criteria / gate |
|---|---|---|---|
| **1A — Spec freeze** | Review/approve `product-brief`, `game-design`, `compliance-baseline`, `FEAT-001` spec/content; resolve blocking questions | Approved specs; updated spec index | **G1:** specs `approved`; no blocking questions; traceability planned |
| **1B — Environment bootstrap (S0a)** | Pin Godot 4.x; scaffold project; install test runner; Playwright; web export; repo hygiene; `docs/development-environment.md` | Reproducible bootstrap; project skeleton; export presets | **G2:** fresh clone bootstrap; `godot --version` pinned; headless import clean; sample test headless; web export + Playwright smoke; one-command check |
| **1C — Verification harness walking skeleton (S0b)** | `verify` orchestrator, JSON report/artifacts, log scanner, spec linter, test bridge debug-only, anchor-case suite + E2E smoke on FEAT-001 | Harness skeleton; documented commands/versions; red→green demo | **G3:** deliberate red→green; exit code/JSON correct; artifacts captured; log scan catches `SCRIPT ERROR`; traceability linter works |
| **1D — Engineering feasibility spikes** | S2 Godot web/device baseline; S3 GDScript simulation profiling; S4 PWA/offline/save | Measurements, go/no-go memo per spike, adjusted budgets | **G4a:** web/device load/FPS/RAM budgets pass or pivot; simulation anchor/frame-time acceptable; offline/save works with iOS storage fallback |
| **1E — Content/UX/asset readiness** | S5 paper/clickable prototype + 5–10 family playtest (consent, no PII); **language-rich layer prototype with/without word peek**; S6 20 CC0/CC-BY assets + license ledger + style guide | Prototype findings; language-layer decision memo; asset/style guide; license ledger; cost $0 | **G4b:** child can use without reading; parent co-play works; no fear; **English layer does not overload and parents see value (or defer it)**; license clean; asset pipeline feasible |
| **1F — Legal/market gate (S1)** | Vietnamese counsel memo: web/PWA, online co-op, local entity/publisher, PDPL/COPPA/Apple/Google; target market decision | Legal memo; market/launch decision; compliance checklist | **G4c:** written go/no-go for public launch/online; required gates identified (runs in parallel; does not block internal spikes, but gates public launch) |
| **1G — Foundation go/no-go** | Aggregate 1A–1F evidence; decision to enter Phase 2 | Foundation review pack | **G5:** go/pivot/stop decision; scope/risks/budget confirmed |

**Moved out of Phase 1:** S7 co-op spike → **4B** (online stream) only after MVP and legal.

## 4. Phase 2 — Exemplar Vertical Slice & MVP Build

Goal: prove the full content→simulation→UX→verification→human-review pipeline on one module, then scale to MVP and freeze.

| Sub-phase | Objective / contents | Outputs | Exit criteria / gate |
|---|---|---|---|
| **2A — FEAT-001 exemplar slice** | One module end-to-end: simulation core + UI + voice/captions + parent co-play + **language-rich layer (only if validated in 1E)** + E2E/visual/perf + human review | FEAT-001 implementation; tests; artifacts; review signoffs | **G6:** FEAT-001 `verified`; full `verify` green; science/ECE/safety gates signed; language review signed if layer included; pipeline proven |
| **2B — Module production** | FEAT-002 *Shadow Play*, FEAT-003 *Melting & Freezing*; each has its own spec/content/design/tests/gates | Verified modules; per-module content/claim ledgers | **G7a:** each module `verified`; anchor cases/reviewers signed; no copy-paste drift |
| **2C — Culture corner / Tết (conditional)** | Tết module only with 2–3 Vietnamese reviewers (North/Central/South + diaspora), folklorist, ECE | Cultural spec/content, reviewer signoff | **G7b:** cultural gate signed; otherwise defer or limited beta — does not block core MVP |
| **2D — MVP integration & polish** | World map/navigation, profile/save, settings/accessibility, full l10n, **language-rich layer integration/toggle**, audio integration, asset upgrade, performance | MVP feature-complete build; feature freeze | **G7c:** all MVP features implemented; no new scope; `verify` green; traceability current |
| **2E — Internal QA & content audit** | Full regression, spec/asset/license audit, accessibility/perf, science/ECE/child-safety review | Internal release candidate; audit reports | **G8:** no blocker bugs; all audits/reviews pass; RC pack ready |

## 5. Phase 3 — Release Hardening, Closed Beta & Exit

| Sub-phase | Objective / contents | Outputs | Exit criteria / gate |
|---|---|---|---|
| **3A — Release candidate hardening** | No new features: bug fixes, accessibility, low-end devices, offline/PWA, performance, security/privacy/spec/license audits | Hardened RC; final harness reports | **G9:** RC passes full harness; no blocker; sign-offs documented |
| **3B — Closed family beta** | 5–10 families, consent, no PII, no analytics; observe comprehension/fun/frustration; bug triage + regression tests | Beta report; prioritized fixes; updated tests/specs | **G10a:** beta findings triaged; critical issues fixed with regression tests; privacy respected |
| **3C — Beta exit / next-scope decision** | Go/no-go public web; decide next stream (mobile/online/content); legal/budget review | Decision memo; updated roadmap | **G10b:** explicit decision; do not start mobile/online/Rust server inside 3B |

## 6. Phase 4 — Optional Expansion Streams (gated independently)

Each stream has its own spec, budget, legal/safety gate, and `verify` evidence. Streams are not automatically started after beta.

| Stream | Contents | Gate |
|---|---|---|
| **4A — Public web launch** | Launch readiness/ops, privacy/terms, parent support page, release checklist | **G11a:** legal/launch gate signed |
| **4B — Online co-op Phase 2** | Legal + threat model + spec first; Rust `axum`/Tokio room server; turn-based, invite-only 2–4 players, parent host, no chat/voice; pilot | **G11b:** legal/safety/security gate before opening rooms |
| **4C — Mobile** | Android first, then iOS; Kids/Families policies; store fees; device matrix; no Rust GDExtension web | **G11c:** platform/budget gate |
| **4D — Real-time co-op** | Only if 4B validates demand; WebTransport/WebRTC relay-only | **G11d:** latency/performance/safety gate |
| **4E — Console** | Only with partner/budget; 2027+ | **G11e:** partnership/budget gate |
| **4F — Content ops/scaling** | New modules/festivals, localization, reviewer pipeline | **G11f:** per-content spec/content gate |

**Deferred option (not committed):** **B — dedicated language-learning expansion** (formal curriculum, phonics/reading/writing, speech). Revisit only after MVP real-child usage; it requires its own decision, spec, reviewers, and budget gate. Option A (language-rich layer in MVP) is validated in **1E** and included in **2A/2D** only if it passes.

## 7. Gate IDs and evidence

| Gate | After | Required evidence |
|---|---|---|
| G0 | Phase 0 | Research report + way-of-working docs |
| G1 | 1A | Approved specs; blocking questions closed |
| G2 | 1B | Environment bootstrap + smoke evidence |
| G3 | 1C | Harness walking skeleton red→green + artifacts |
| G4 | 1D/1E/1F | Feasibility measurements, content/UX evidence, legal memo |
| G5 | 1G | Foundation go/pivot/stop decision |
| G6 | 2A | FEAT-001 verified + human signoffs |
| G7 | 2B/2C/2D | Modules verified; MVP feature freeze; culture gate (if included) |
| G8 | 2E | Internal QA/audit pass; RC pack |
| G9 | 3A | Hardened RC; full harness pass |
| G10 | 3B/3C | Beta report; exit/public-launch decision |
| G11 | 4A–4F | Per-stream legal/safety/budget/verify gates |

Every gate requires: spec status, `verify` JSON/artifacts, independent review, human signoffs where applicable, updated spec index/changelog, and budget/legal note.

## 8. Dependencies and parallelism

- 1A → 1B → 1C; 1D/1E/1F may overlap after 1B, but 1G waits for all.
- 2A proves pipeline before 2B scales; 2C is conditional; 2D waits for 2B/2C core; 2E after 2D freeze.
- 3A before 3B; 3B before 3C; no scope expansion during 3A/3B.
- 4A–4F are independent streams gated after 3C; 4B before 4D; 4C does not require 4B.

## 9. Current next step

1. **1A — Spec freeze:** review/approve `product-brief`, `game-design`, `compliance-baseline`, `FEAT-001` spec/content; resolve open questions.
2. **1B — Environment bootstrap** per S0a; then 1C harness walking skeleton.
3. Start FEAT-001 TDD implementation only after G1–G3 and spec approval.

## 10. Stop / pivot / kill criteria

- **Platform:** Godot web/device baseline fails load/FPS/RAM/accessibility budgets and Bevy fallback/hybrid also fails.
- **Legal:** counsel finds public launch or online co-op infeasible within available resources (entity/publisher/license/privacy obligations).
- **Child usability:** after prototype iteration, children still cannot use the experience without an adult reading for them.
- **Content quality:** no qualified reviewer is available for required science/cultural content (e.g., Tết).
- **Budget:** minimum legal/art/voice needs for launch cannot be covered; $100 is a hard cap, not a promise.
- **Harness integrity:** verification harness cannot reliably reproduce failures or keep flaky rate within budget after S0b.

Any kill/pivot decision is recorded as a roadmap/ADR update with evidence.

## 11. Changelog

- 2026-12-19 — v2: added Option A language-rich layer validation in 1E, inclusion in 2A/2D if validated; recorded Option B dedicated language-learning expansion as deferred, decision after real child usage.

*Durations are planning assumptions, not commitments; update this roadmap through spec/ADR change control.*