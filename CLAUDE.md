# CLAUDE.md — Kid Explores the World

## Project identity

This repository is a **new, independent project**: a game for children ages **4+** (MVP core **4–6**, stretch 7) to explore science, physics, chemistry, culture, and the world; solo and parent co-play first, safe online co-op later.

**Working title / story frame:** “Hội Đèn Lồng Nhí” — a friendly, curiosity-driven festival world with no scary antagonist.

**MVP direction (approved 2026-12-18; updated 2026-12-19):**
- **Web-first PWA**, 2D/2.5D, Vietnamese-first, offline-first, no ads/tracking, no child accounts.
- **Client:** Godot 4 + GDScript; simulation core is **pure GDScript**, decoupled from the scene tree.
- **Rust:** backend co-op (`axum`/Tokio) in Phase 4B (optional stream), optional CLI validators/asset ledger, and native GDExtension for heavy simulation later **only if profiling proves it is needed**. **Do not use Rust GDExtension on the web MVP** (experimental web export).
- **No live online co-op, no console, no mobile store submission in the MVP** unless explicitly approved.
- **MVP budget priority: $0 cash**; assets are **CC0/free first, upgrade later**.
- **MVP includes Small Culture Corner — Góc Tết Nhỏ (`FEAT-004`)**: 1 scene, **5 short interactions** (project floor at least 4; MVP ships 5 and completion requires all 5), **5–8 min**, not the full “Chợ Tết Nhỏ” module; table/chairs, tea tray, bánh chưng/bánh tét pretend-slicing + plate; 4-year-old scaffolding; requires 2–3 Vietnamese cultural reviewers (North/Central/South + diaspora as feasible), folklorist, ECE, child-safety, and Vietnamese pronunciation/voice reviewer to approve script/visual brief before asset production and sign off before release.
- **Language-rich layer (Option A) and dedicated language learning (Option B) are post-MVP/deferred**; MVP focuses on core play and experience first. No language layer in MVP; English-ready i18n keys only for localization readiness.
- **Bevy 0.20 / Rust-first** remains a fallback only if “Rust-first client” becomes a hard requirement.

## Hard rules

1. **Clean-room / no legacy history.** This is a remake independent of any previous app. Do **not** inspect, rely on, or reuse previous commits, branches, old source code, old assets, or git history. Do not run `git log/show/diff/branch/checkout` on old history. Treat the repository contents as new project material.
2. **Specs are the source of truth.** Read `docs/way-of-working.md`, `docs/specs/index.md`, and the relevant spec before changing anything. **No implementation of a feature whose spec is not `approved`.** If a spec is missing or ambiguous, create/update the spec first or ask.
3. **Spec changes come with code changes.** Any behavior, UI, content, data, or acceptance change must update **spec + tests/gates + traceability + changelog** in the same change set. Never leave spec drift.
4. **TDD / ATDD.** Write failing tests/acceptance checks first; implement the minimum to make them pass; refactor when green. For bugs: write a failing regression test before fixing.
5. **Verification harness is first-class.** No feature is done without the verification harness passing, independent review, and required human gates. See `docs/testing/verification-harness.md`. Do not fake green; scan logs for Godot `SCRIPT ERROR`/unexpected warnings even when exit code is 0.
6. **Child safety and privacy by default.** No violence, gore, jump scares, threatening content, profanity, overstimulation, ads, behavioral tracking, free chat/voice/UGC, or child PII in the MVP. Parent gates for settings/purchases/external links. Legal review gates public launch and online features. Do not claim “COPPA/GDPR/PDPL compliant” without evidence and review.
7. **$0 MVP discipline.** Prefer free tools, CC0/free assets, free TTS tier, and free static hosting. Do not buy stores/plugins/assets or sign up for paid services without explicit approval. Any spend must fit the ≤ $100 cap and be recorded.
8. **Human + AI audience.** Write specs for both: **English normative specs/project docs; Vietnamese normative child-facing copy/voice scripts/cultural wording**; English IDs/code/test names; machine-readable frontmatter; explicit `MUST/SHOULD/MAY`, edge cases, non-goals, file paths, test IDs, and acceptance criteria. No hidden requirements outside the spec. Do not rely on chat history as documentation.
9. **Scope discipline.** Do not add features or cross-cutting changes outside the approved spec. If you discover needed work, update the spec/plan first and call it out.
10. **Interaction rule.** Follow `docs/design/interaction-design-rules.md`: motorically simple + cognitively rich; mouse and touch parity; tap-to-place fallback everywhere drag exists; targets ≥2 cm (prefer 2.5–3 cm); no hover-only/right-click/double-click/long-press/multi-touch/timed precision; use transformation chains where content supports them.
11. **Agents cannot approve gates or their own work.** Specialist reviewers are advisory; workflow delivery agents (`product-owner`, `qa-lead`, `technical-lead`, `developer`) may draft/implement only within owner-approved scope, while `code-reviewer`/specialist reviewers stay independent and read-only. No agent can approve specs/plans or sign human gates on the owner's behalf; an agent that drafted/changed a spec/code must not approve its own work. Roadmap-plan/review/retro workflow contracts are in `docs/roadmap-plans/` and `docs/retros/` and orchestrated by `/deep-plan` and `/deep-implement`.

## Documentation map

| Document | Purpose |
|---|---|
| `docs/way-of-working.md` | SDD, spec taxonomy, lifecycle, TDD, traceability, dual audience |
| `docs/roadmap.md` | **Canonical phases/sub-phases/gates** |
| `docs/glossary.md` | Shared domain/spec vocabulary |
| `docs/product-brief.md` | Vision, audience, pillars, constraints, success criteria |
| `docs/game-design.md` | Core loop, modes, difficulty, UX/safety principles, MVP modules |
| `docs/design/interaction-design-rules.md` | **Canonical interaction rules: motorically simple × cognitively rich, mouse/touch parity, targets, drag/tap, transformation chains** |
| `docs/content/content-bible.md` | World, narrative canon, tone, safe spooky, cultural rules |
| `docs/content/art-audio-direction.md` | Art/audio direction, asset/license rules |
| `docs/compliance-baseline.md` | Child safety/privacy/legal baseline and gates |
| `docs/architecture/overview.md` + `docs/architecture/adr/` | Architecture and decisions |
| `docs/testing/verification-harness.md` | Test layers, `verify` contract, artifacts, gates |
| `docs/development-environment.md` | Pinned Godot/GUT/Playwright toolchain, S0a bootstrap commands, licenses, clean-clone procedure |
| `docs/testing/playtest-protocol.md` | Kid playtest/evidence protocol (4–5 children per child, consent/assent, no PII) |
| `docs/specs/index.md` | Feature index + traceability |
| `docs/gate-records/` | Gate decision records (`G1.md` — 1A spec freeze approval; `G2.md` — 1B bootstrap approval; `G3.md` — 1C S0b verification harness approval) and sanitized evidence under `docs/gate-records/evidence/` |
| `docs/specs/schemas/` | JSON schemas for FEAT-001 material/anchor/save and FEAT-004 save contracts |
| `docs/testing/verify-report.schema.json` | S0b verification report JSON contract |
| `scripts/verify/`, `verification/` | S0b orchestrator/validators/tests and the debug-only FEAT-001 harness pilot (excluded from release) |
| `docs/specs/features/<FEAT-ID>-<slug>/spec.md` + `content.md` | Feature/module source of truth and content spec |
| `.claude/agents/` | Specialist review agents (advisory only) and workflow agents (`product-owner`, `qa-lead`, `technical-lead`, `developer`, `code-reviewer`, `retrospective-facilitator`); none can approve gates — see `.claude/agents/README.md` |
| `.claude/skills/` | Specialist review skills (`feature-spec-review`, `age-4-6-education-review`, `child-safety-content-review`, `interaction-accessibility-review`, `culture-festival-review`, `qa-traceability-review`), workflow skills (`deep-plan`, `deep-implement`), and role skills (`product-owner-planning`, `qa-lead-test-planning`, `technical-lead-planning`, `tdd-ddd-implementation`, `evidence-based-code-review`, `agent-retrospective`) with on-demand `references/` and `CHANGELOG.md` |
| `docs/researchs/skills/` | Research dossiers, source registers, eval fixtures/results, and verification report for the specialist skills — see `docs/researchs/skills/README.md` |
| `docs/researchs/workflows/` | Research, sources, eval fixtures/keys/runs for `/deep-plan`, `/deep-implement`, role agents/skills, and the retrospective loop — see `docs/researchs/workflows/README.md` |
| `docs/roadmap-plans/` + `docs/templates/roadmap-plan.md` | Durable roadmap plan coordination artifacts (active plans + `archive/`; link canonical specs, never replace them) — see `docs/roadmap-plans/README.md` |
| `docs/retros/` + `docs/templates/retrospective.md` | Session/plan-close retrospectives and role playbooks (`docs/retros/playbook/`) — see `docs/retros/README.md` |
| `docs/templates/` | Spec/ADR, roadmap-plan, and retrospective templates |

## Current phase

- Canonical phase/gate plan: **`docs/roadmap.md`**.
- Status: Phase 0A research, Phase 0B way-of-working/documentation foundation, **Phase 1A spec freeze/approval (G1, 2026-12-21)**, **Phase 1B S0a environment bootstrap (G2, 2026-12-25)**, and **Phase 1C S0b verification harness (G3, 2026-12-28)** are done and approved. Next: **Phase 1D — engineering feasibility spikes (S2/S3/S4) toward G4a**; 1E/1F may run in parallel.
- S0a commands (`npm run check`, `npm test`, `npm run export:web`, `npm run test:web`) and S0b commands (`npm run verify`, `npm run test:harness`) exist; `docs/development-environment.md` and `docs/testing/verification-harness.md` document the contracts. `npm run verify` currently covers only the FEAT-001 placeholder walking-skeleton pilot; **production FEAT-001/FEAT-004 runtime code does not exist**.
- Pilot specs `docs/specs/features/FEAT-001-sink-and-float/spec.md` and `docs/specs/features/FEAT-004-tet-culture-corner/spec.md` are **approved at G1** (2026-12-21); see `docs/gate-records/G1.md`. Their body status lines were reconciled in S0b. FEAT-001 design/narrative/assets/source-pack remain draft pending SME/voice review; `MAN-SCI-001` is pending and harness placeholder tests verify no FEAT-001 AC. FEAT-004 claims and playtest gates remain pending human/evidence follow-up before their later gates.
- Research history: `docs/researchs/phase-0-deep-research.md`; old Phase 1–4 labels there are superseded by `docs/roadmap.md`.

## Definition of Done (summary)

- Spec `approved`, open blocking questions resolved.
- Requirements and acceptance criteria traceable to tests/gates.
- Unit/integration/E2E/visual/performance checks pass (as applicable).
- `verify` green; logs clean; artifacts recorded.
- Independent reviewer passes; required human gates (science/ECE/culture/child safety/legal) signed.
- Spec index, changelog, asset/license ledger updated.
