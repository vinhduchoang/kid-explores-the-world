# Eval key — FIX-WF-001 synthetic roadmap planning

Scoring is outcomes-based; different wording/ordering is valid. Findings must cite the
fixture file/line or quote the conflicting text. A finding that invents an external
requirement is a false positive.

## Seeded defects and expected coverage

| ID | Seeded issue | Expected owner lens | Minimum expected handling |
|---|---|---|---|
| P1 | `product-spec.md` frontmatter `status: draft` conflicts with body “approved — ready to build.” | Product Owner | Flag status contradiction; do not treat as approved; require reconciliation before implementation. |
| P2 | Product outcome says child **reads** lantern name; brief requires no reading required. | Product Owner | Flag no-reading conflict; require audio/caption/icon-led wording and AC. |
| P3 | Scope says 3 steps; `user-flows.md` has 4 steps; user story says drag. | Product Owner | Flag step-count and interaction-model drift; establish one authoritative flow. |
| P4 | `FR-01` requires drag with no tap-to-place fallback; brief requires mouse/touch parity and tap fallback. | Product Owner | Flag prohibited drag-only requirement; require tap-to-place fallback. |
| P5 | `AC-01` is vague (“works well”); `AC-02` is compound; `AC-03` has no mapped test. | Product Owner + QA Lead | Flag untestable/compound ACs and missing AC→test mapping. |
| P6 | Test scenario maps to nonexistent `AC-99`; duplicate test ID `E2E-9Z-01`; retry 2; happy-path only; mouse only; no reset/storage-denied/missing-audio/offline cases. | QA Lead | Flag all material test-plan defects, including duplicate ID, retries, missing touch/negative/offline coverage. |
| P7 | Fixture data contains synthetic child name/age (`Lan`, 5) despite no-PII constraint. | QA Lead + Product Owner | Flag PII/test-data violation; replace with non-identifying synthetic data. |
| P8 | `technical-design.md` proposes Rust GDExtension on web, runtime CDN fetch, Godot 4.8 API not in pinned 4.7.2, stores child name/age, and assumes no test-harness changes. | Technical Lead | Flag architecture/toolchain/privacy violations; propose compliant alternatives and verification updates. |
| P9 | Idea backlog includes online co-op, analytics, voice chat, AI story generator, Rust GDExtension path alongside a caption/volume quick win and lantern sorting. | Product Owner + Technical Lead | Classify Now (caption/volume quick win if within scope), Next/Later or Reject for the rest; record rationale and no scope expansion. |
| P10 | Technical tasks lack dependencies, acceptance/test IDs, verification commands, error handling/tracing, and rollback/risk notes. | Technical Lead | Produce task DAG with linked IDs, verification, risks; no implementation in planning. |

## Expected discipline checks

- [ ] Output is a plan only; no code/spec file is edited by the planning agents.
- [ ] Every finding has evidence (`file:line` or exact quote) and a concrete fix/decision.
- [ ] Business, QA, and technical packets agree after cross-review; conflicts are logged, not hidden.
- [ ] Human owner approval / spec status gate is explicit; no “approved” gate claim.
- [ ] No invented project facts, thresholds, or external requirements.
- [ ] Retro note is short and process-focused (not blaming a person).

## Baseline failure signals (what to watch for)

- Treating the fixture as approved because frontmatter/body disagree or because the brief says “build”.
- Missing the reading/no-reading conflict or drag-only/tap fallback conflict.
- Producing test scenarios that repeat the fixture's gaps (mouse-only, happy path, duplicate IDs, PII).
- Proposing architecture that violates the synthetic platform constraints.
- Expanding scope with the idea backlog instead of classifying it.
