---
id: ROADMAP
title: "Roadmap — Phases, Sub-phases, Gates"
status: approved
version: 13
owner: project
last_updated: 2026-12-28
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
| **1A — Spec freeze / approval** | **Done 2026-12-21 — G1 approved** |
| **1B — Environment bootstrap (S0a)** | **Done 2026-12-25 — G2 approved** |
| **1C — Verification harness walking skeleton (S0b)** | **Done 2026-12-28 — G3 approved** |
| Remaining phases | Planned |

## 3. Phase 1 — Foundation & Feasibility

Goal: prove specs, environment, verification harness, platform feasibility, content/UX, asset pipeline, and legal constraints before feature production.

| Sub-phase | Objective / contents | Outputs | Exit criteria / gate |
|---|---|---|---|
| **1A — Spec freeze** | Review/approve `product-brief`, `game-design`, `compliance-baseline`, `FEAT-001` spec/content, **`FEAT-004` Góc Tết Nhỏ spec/content**; resolve blocking questions; product owner records Tết reviewer recruitment plan (names/region coverage/lead time) | Approved specs; updated spec index; reviewer plan | **G1:** specs `approved`; no blocking questions; traceability planned; reviewer recruitment plan recorded |
| **1B — Environment bootstrap (S0a)** | Pin Godot 4.x; scaffold project; install test runner; Playwright; web export; repo hygiene; `docs/development-environment.md` | Reproducible bootstrap; project skeleton; export presets | **G2:** fresh clone bootstrap; `godot --version` pinned; headless import clean; sample test headless; web export + Playwright smoke; one-command check |
| **1C — Verification harness walking skeleton (S0b)** | `verify` orchestrator, JSON report/artifacts, log scanner, spec linter, test bridge debug-only, anchor-case suite + E2E smoke on FEAT-001 | Harness skeleton; documented commands/versions; red→green demo | **G3:** deliberate red→green; exit code/JSON correct; artifacts captured; log scan catches `SCRIPT ERROR`; traceability linter works |
| **1D — Engineering feasibility spikes** | S2 Godot web/device baseline; S3 GDScript simulation profiling; S4 PWA/offline/save | Measurements, go/no-go memo per spike, adjusted budgets | **G4a:** web/device load/FPS/RAM budgets pass or pivot; simulation anchor/frame-time acceptable; offline/save works with iOS storage fallback |
| **1E — Content/UX/asset readiness** | S5 paper/clickable prototype + 4–5 children playtest (counted per child, not per family; parents may accompany; consent, no PII); S6 20 CC0/CC-BY assets + license ledger + style guide; **FEAT-004 multi-step script/visual-brief review + placeholder asset pass**; reviewer confirmation status | Prototype findings; asset/style guide; license ledger; **Tết reviewer status**; cost $0 | **G4b:** child can use without reading; parent co-play works; no fear; license clean; asset pipeline feasible; **Tết reviewers named or deferral/preview decision recorded** |
| **1F — Legal/market gate (S1)** | Vietnamese counsel memo: web/PWA, online co-op, local entity/publisher, PDPL/COPPA/Apple/Google; target market decision | Legal memo; market/launch decision; compliance checklist | **G4c:** written go/no-go for public launch/online; required gates identified (runs in parallel; does not block internal spikes, but gates public launch) |
| **1G — Foundation go/no-go** | Aggregate 1A–1F evidence; decision to enter Phase 2 | Foundation review pack | **G5:** go/pivot/stop decision; scope/risks/budget confirmed |

**Moved out of Phase 1:** S7 co-op spike → **4B** (online stream) only after MVP and legal.

**Tết reviewer track:** product owner starts recruitment in **1A**; named reviewers (2–3 Vietnamese covering North/Central/South + diaspora as feasible, folklorist, ECE, child-safety) confirmed by **1E/G4b**; reviewers approve script/visual brief before FEAT-004 asset production in **2C**; final signoff at **G7b**. Reviewer unavailability triggers the deferral/omission fallback, never unreviewed publication.

## 4. Phase 2 — Exemplar Vertical Slice & MVP Build

Goal: prove the full content→simulation→UX→verification→human-review pipeline on one module, then scale to MVP and freeze.

| Sub-phase | Objective / contents | Outputs | Exit criteria / gate |
|---|---|---|---|
| **2A — FEAT-001 exemplar slice** | One module end-to-end: simulation core + UI + voice/captions + parent co-play + E2E/visual/perf + human review | FEAT-001 implementation; tests; artifacts; review signoffs | **G6:** FEAT-001 `verified`; full `verify` green; science/ECE/safety gates signed; pipeline proven |
| **2B — Module production** | FEAT-002 *Shadow Play*, FEAT-003 *Melting & Freezing*; each has its own spec/content/design/tests/gates | Verified modules; per-module content/claim ledgers | **G7a:** each module `verified`; anchor cases/reviewers signed; no copy-paste drift |
| **2C — Small Culture Corner: Góc Tết Nhỏ (`FEAT-004`, MVP feature)** | Small seasonal vignette (1 scene, **5 interactions / at least 4**, **5–8 min**, visible year-round in map; table/chairs, tea tray, bánh chưng/bánh tét pretend-slicing + plate (4 portions baseline/8 stretch); 4-year-old scaffolding); 2–3 Vietnamese reviewers (North/Central/South + diaspora as feasible), folklorist, ECE, child-safety approve script/visual brief **before asset production** and sign off before release; not the full “Chợ Tết Nhỏ” module | Cultural spec/content, reviewer signoff, verified E2E/visual evidence, assets/license ledger | **G7b:** cultural/ECE/child-safety gates signed; if reviewers unavailable, defer release to next Tết or omit from that release and record the G7c exception — never publish unreviewed cultural content |
| **2D — MVP integration & polish** | World map/navigation, profile/save, settings/accessibility, full vi-VN l10n (English-ready keys), **Góc Tết Nhỏ integration**, audio integration, asset upgrade, performance | MVP feature-complete build; feature freeze | **G7c:** all MVP features implemented **or explicitly deferred by G5/G7b with exception recorded**; no new scope; `verify` green; traceability current |
| **2E — Internal QA & content audit** | Full regression, spec/asset/license audit, accessibility/perf, science/ECE/child-safety/cultural review for included features; deferred features tracked | Internal release candidate; audit reports | **G8:** no blocker bugs; all audits/reviews for included features pass; RC pack ready |

## 5. Phase 3 — Release Hardening, Closed Beta & Exit

| Sub-phase | Objective / contents | Outputs | Exit criteria / gate |
|---|---|---|---|
| **3A — Release candidate hardening** | No new features: bug fixes, accessibility, low-end devices, offline/PWA, performance, security/privacy/spec/license audits | Hardened RC; final harness reports | **G9:** RC passes full harness; no blocker; sign-offs documented |
| **3B — Closed family beta** | 4–5 children (counted per child, not per family; parents may accompany; consent, no PII, no analytics); observe comprehension/fun/frustration; bug triage + regression tests | Beta report; prioritized fixes; updated tests/specs | **G10a:** beta findings triaged; critical issues fixed with regression tests; privacy respected |
| **3C — Beta exit / next-scope decision** | Go/no-go public web; decide next stream (mobile/online/content); legal/budget review | Decision memo; updated roadmap | **G10b:** explicit decision; do not start mobile/online/Rust server inside 3B |

## 6. Phase 4 — Optional Expansion Streams (gated independently)

Each stream has its own spec, budget, legal/safety gate, and `verify` evidence. Streams are not automatically started after beta.

| Stream | Contents | Gate |
|---|---|---|
| **4A — Public web launch** | Launch readiness/ops, privacy/terms, parent support page, release checklist | **G11a:** legal/launch gate signed |
| **4B — Online co-op (turn-based)** | Legal + threat model + spec first; Rust `axum`/Tokio room server; turn-based, invite-only 2–4 players, parent host, no chat/voice; pilot | **G11b:** legal/safety/security gate before opening rooms |
| **4C — Mobile** | Android first, then iOS; Kids/Families policies; store fees; device matrix; no Rust GDExtension web | **G11c:** platform/budget gate |
| **4D — Real-time co-op** | Only if 4B validates demand; WebTransport/WebRTC relay-only | **G11d:** latency/performance/safety gate |
| **4E — Console** | Only with partner/budget; 2027+ | **G11e:** partnership/budget gate |
| **4F — Content ops/scaling** | New modules/festivals, localization, reviewer pipeline | **G11f:** per-content spec/content gate |

**Deferred post-MVP options (not committed):** **Option A — language-rich layer** (optional Vietnamese–English word peek) and **Option B — dedicated language-learning expansion** (formal curriculum, phonics/reading/writing, speech). Both are outside MVP; revisit only after MVP real-child usage; each requires its own decision, spec, reviewers, and budget gate.

**Tết timing note:** Tết 2027 is in early February 2027 (about 7 weeks from 2026-12-19). A full MVP will not realistically be ready by then. At **G5**, the product owner records one decision: (a) scope a tiny Tết-only preview after 1C/1D **with named reviewers**, or (b) keep Góc Tết Nhỏ in MVP and launch after Tết. Góc Tết Nhỏ is available year-round as a small festival corner (optional seasonal spotlight), so a post-Tết launch does not leave it dormant. Do not bypass cultural reviewers or the harness to hit the date.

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
| G7 | 2B/2C/2D | Modules verified; MVP feature freeze; culture gate signed or G5/G7b deferral exception recorded |
| G8 | 2E | Internal QA/audit pass; RC pack |
| G9 | 3A | Hardened RC; full harness pass |
| G10 | 3B/3C | Beta report; exit/public-launch decision |
| G11 | 4A–4F | Per-stream legal/safety/budget/verify gates |

Every gate requires: spec status, `verify` JSON/artifacts, independent review, human signoffs where applicable, updated spec index/changelog, and budget/legal note.

## 8. Dependencies and parallelism

- 1A → 1B → 1C; 1D/1E/1F may overlap after 1B, but 1G waits for all.
- 2A proves pipeline before 2B scales; 2C is an MVP feature gated by cultural reviewers (deferral/omission exception recorded at G7b/G7c); 2D waits for 2B/2C core or recorded exception; 2E after 2D freeze.
- 3A before 3B; 3B before 3C; no scope expansion during 3A/3B.
- 4A–4F are independent streams gated after 3C; 4B before 4D; 4C does not require 4B.

## 9. Current next step

1. **1A — Spec freeze: DONE 2026-12-21 — G1 approved** (see `docs/gate-records/G1.md`). **1B — Environment bootstrap: DONE 2026-12-25 — G2 approved** (see `docs/gate-records/G2.md` and `docs/development-environment.md`). **1C — Verification harness walking skeleton (S0b): DONE 2026-12-28 — G3 approved** (see `docs/gate-records/G3.md`).
2. Next: **1D — Engineering feasibility spikes** (S2/S3/S4) toward G4a. The 1D evidence package is prepared (`docs/feasibility/1d/`, curated evidence under `docs/gate-records/evidence/G4a/`, draft `docs/gate-records/G4a.md`) and remains **pending owner review**; 1D/G4a are not done. 1E/1F may run in parallel, and 1G waits for all three.
3. Start FEAT-001 TDD implementation only after G1–G3, spec approval, and the relevant 1D feasibility evidence/`MAN-SCI-001` are in place.

## 10. Stop / pivot / kill criteria

- **Platform:** Godot web/device baseline fails load/FPS/RAM/accessibility budgets and Bevy fallback/hybrid also fails.
- **Legal:** counsel finds public launch or online co-op infeasible within available resources (entity/publisher/license/privacy obligations).
- **Child usability:** after prototype iteration, children still cannot use the experience without an adult reading for them.
- **Content quality:** no qualified reviewer is available for required science/cultural content (e.g., Tết).
- **Budget:** MVP product/asset/tool cash cap remains **$100** (target $0); legal counsel, local entity/publisher, and public-launch/store fees are separately budgeted and require explicit approval. If launch-critical art/voice/legal cannot be covered, stop or descope.
- **Harness integrity:** verification harness cannot reliably reproduce failures or keep flaky rate within budget after S0b.

Any kill/pivot decision is recorded as a roadmap/ADR update with evidence.

## 11. Changelog

- 2026-12-19 — v2: added Option A language-rich layer validation in 1E, inclusion in 2A/2D if validated; recorded Option B dedicated language-learning expansion as deferred, decision after real child usage.
- 2026-12-19 — v3: moved language-rich layer (Option A) to post-MVP/deferred; defined Small Culture Corner — Góc Tết Nhỏ (FEAT-004) as an MVP feature with cultural review gate; added Tết timing note.
- 2026-12-19 — v4: added Tết reviewer recruitment track and G5 preview/launch decision; clarified G7b/G7c deferral exception, year-round corner, reviewer gates, and renamed 4B stream.
- 2026-12-19 — v5: expanded FEAT-004 scope in 1E/2C to five interactions / 5–8 min with pretend-cutting safety; v6: referenced interaction-design rules and 4/8 portion slicing chain in 2C.
- 2026-12-21 — v7: aligned 1E/3B playtest sample with owner decision (4–5 children, counted per child, not per family; parents may accompany). Durations unchanged in roadmap; sessions capped in `docs/game-design.md` (≤15 min for 4+).

*Durations are planning assumptions, not commitments; update this roadmap through spec/ADR change control.*

- 2026-12-21 — v8: G1 approved by product owner Vinh Hoang; 1A marked Done; next step 1B (environment bootstrap); G1 gate record: `docs/gate-records/G1.md`.
- 2026-12-25 — v9: G2 approved by product owner Vinh Hoang; 1B/S0a marked Done; next step 1C (S0b verification harness walking skeleton); G2 gate record: `docs/gate-records/G2.md`.
- 2026-12-25 — v10: recorded 1C/S0b implementation and G3 draft evidence pending owner approval (not passed); no phase moved to Done and no later phase started.
- 2026-12-28 — v11: recorded independent-review remediation and refreshed evidence while G3 remains pending owner approval; no phase status change.
- 2026-12-28 — v12: G3 approved by product owner Vinh Hoang; 1C/S0b marked Done; next step 1D feasibility spikes toward G4a (1E/1F may run in parallel).
- 2026-12-28 — v13: recorded the 1D S2/S3/S4 evidence package and draft G4a record for owner review; G4a/1D remain pending and no phase status changes.
