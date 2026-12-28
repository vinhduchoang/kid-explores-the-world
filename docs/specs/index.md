---
id: SPEC-INDEX
title: "Spec Index & Traceability"
status: approved
version: 10
owner: project
last_updated: 2026-12-25
---

# Spec Index & Traceability

## Project-level documents

| ID | Document | Status |
|---|---|---|
| DOC-WOW | `docs/way-of-working.md` | approved |
| ROADMAP | `docs/roadmap.md` | approved |
| PRODUCT-BRIEF | `docs/product-brief.md` | approved |
| GAME-DESIGN | `docs/game-design.md` | approved |
| INTERACTION-RULES | `docs/design/interaction-design-rules.md` | approved |
| CONTENT-BIBLE | `docs/content/content-bible.md` | approved |
| ART-AUDIO-DIRECTION | `docs/content/art-audio-direction.md` | approved |
| COMPLIANCE-BASELINE | `docs/compliance-baseline.md` | approved |
| ARCH-OVERVIEW | `docs/architecture/overview.md` | approved |
| ADR-0001 | `docs/architecture/adr/ADR-0001-godot-first-mvp.md` | accepted |
| VERIFY-HARNESS | `docs/testing/verification-harness.md` | draft |
| PLAYTEST-PROTOCOL | `docs/testing/playtest-protocol.md` | approved |
| GLOSSARY | `docs/glossary.md` | draft |

## Features / modules

| ID | Title | Age | Status | Spec | Content | Planned tests | Human reviewers |
|---|---|---|---|---|---|---|---|
| FEAT-001 | Bến Thuyền Nổi (Sink & Float Harbor) | 4–5, 6–7 | approved | `docs/specs/features/FEAT-001-sink-and-float/spec.md` | `content.md`, `design.md`, `narrative.md`, `assets.md`, `source-pack.md` | UT-SIM-001..004, IT-SAVE-001, E2E-SINK-001, E2E-SINK-002, E2E-SINK-004, E2E-SINK-005, E2E-SINK-006, E2E-SINK-007, VIS-SINK-001..002, TGT-SINK-001, PERF-SINK-001, LINT-L10N-001, LINT-SAFE-SINK-001, LINT-SEC-001, MAN-SCI-001, MAN-ECE-001, MAN-SAFE-001, MAN-PLAY-SINK-001, MAN-VOICE-SINK-001 | science, ECE, child-safety, voice-pronunciation |
| FEAT-002 | Shadow Play | 4–5, 6–7 | planned | TBD | TBD | TBD | science, ECE |
| FEAT-003 | Melting & Freezing | 4–5, 6–7 | planned | TBD | TBD | TBD | science, ECE |
| FEAT-004 | Góc Tết Nhỏ (Small Culture Corner — Tết) | 4–5, 6–7 | approved | `docs/specs/features/FEAT-004-tet-culture-corner/spec.md` | `content.md`, `narrative.md`, `assets.md`, `privacy-safety.md`, `source-pack.md`, `reviewer-plan.md` | IT-CULT-001, E2E-TET-001..008, VIS-TET-001..002, TGT-TET-001, PERF-TET-001, LINT-L10N-TET-001, LINT-SAFE-TET-001, LINT-ASSET-TET-001, LINT-SEC-001, MAN-CULT-PRE-001, MAN-CULT-001, MAN-ECE-TET-001, MAN-SAFE-TET-001, MAN-PLAY-TET-001, MAN-VOICE-TET-001 | cultural (2–3 VN + diaspora as feasible), folklorist, ECE, child-safety, voice-pronunciation |

**ID scoping convention:** `UT-SIM-001..004` are FEAT-001-owned global simulation-anchor IDs; `LINT-L10N-001` and `LINT-SEC-001` are shared global tests (define once, link from features). All other test IDs are feature-scoped; future features MUST NOT reuse these IDs without linking them in the shared-test registry. Schema files live in `docs/specs/schemas/`.

## S0b harness checks (implemented 2026-12-25; not AC verification)

These IDs exist only for the verification-harness walking skeleton. They use placeholder FEAT-001 values, are registered in `verification/traceability-map.json`, and grant **no** acceptance credit. `UT-SIM-001..004` and every `E2E-SINK-*` remain unimplemented/planned.

| Harness ID | Layer | Purpose / alignment |
|---|---|---|
| `UT-HARNESS-SINK-001..004` | L0 | GUT mirrors of placeholder anchor cases; aligned only to `UT-SIM-001..004` |
| `UT-HARNESS-BRIDGE-001` | L0 | Bridge enable policy truth table |
| `LINT-HARNESS-SPEC-001` | L1 | Spec/frontmatter/ID/link/AC-matrix linter positive run |
| `LINT-HARNESS-CONTENT-001` | L1 | Placeholder anchor-fixture schema + provenance guard |
| `LINT-HARNESS-BRIDGE-001` | L2 | Release artifact scan + browser bridge-absence probe |
| `E2E-HARNESS-SINK-001` | L2 | Debug pilot flow with mouse click |
| `E2E-HARNESS-SINK-002` | L2 | Debug pilot flow with single-finger touch |
| `UT-HARNESS-LOG-001` | harness | Log scanner blocks `SCRIPT ERROR`/`push_error` while Godot exits 0 |

Evidence and the pending G3 record: `docs/gate-records/G3.md`.

## Traceability matrix (fill when tests exist)

| Feature | Requirement | Acceptance | Tests/gates | Evidence | Status |
|---|---|---|---|---|---|
| FEAT-001 | FR-001 | AC-001 | UT-SIM-001 | TBD | Planned |
| FEAT-001 | FR-001 | AC-002 | UT-SIM-002 | TBD | Planned |
| FEAT-001 | FR-001 | AC-003 | UT-SIM-003 | TBD | Planned |
| FEAT-001 | FR-001, FR-003 | AC-004 | UT-SIM-004 | TBD | Planned |
| FEAT-001 | FR-002 | AC-005 | E2E-SINK-001 | TBD | Planned |
| FEAT-001 | NFR-002 | AC-006 | E2E-SINK-002, E2E-SINK-007, VIS-SINK-002 | TBD | Planned |
| FEAT-001 | FR-004 | AC-007 | IT-SAVE-001 | TBD | Planned |
| FEAT-001 | NFR-001 | AC-008 | PERF-SINK-001 | TBD | Planned |
| FEAT-001 | NFR-003 | AC-009 | MAN-SCI-001, LINT-SAFE-SINK-001 | TBD | Planned |
| FEAT-001 | NFR-003, NFR-004 | AC-010 | MAN-ECE-001, MAN-SAFE-001, MAN-PLAY-SINK-001, MAN-VOICE-SINK-001 | TBD | Planned |
| FEAT-001 | NFR-005 | AC-011 | LINT-L10N-001 | TBD | Planned |
| FEAT-001 | FR-002, FR-005, FR-006, FR-007 | AC-012 | E2E-SINK-005, E2E-SINK-006, VIS-SINK-001 | TBD | Planned |
| FEAT-001 | FR-002, NFR-002 | AC-013 | TGT-SINK-001, E2E-SINK-004 | TBD | Planned |
| FEAT-001 | NFR-002, NFR-004 | AC-014 | LINT-SAFE-SINK-001, LINT-SEC-001 | TBD | Planned |
| FEAT-004 | FR-001 | AC-001 | E2E-TET-001, MAN-ECE-TET-001 | TBD | Planned |
| FEAT-004 | FR-002 | AC-002 | E2E-TET-002, MAN-CULT-001 | TBD | Planned |
| FEAT-004 | FR-003 | AC-003 | E2E-TET-003, TGT-TET-001, MAN-SAFE-TET-001, MAN-CULT-001 | TBD | Planned |
| FEAT-004 | FR-004, NFR-001 | AC-004 | E2E-TET-004, LINT-SAFE-TET-001, MAN-ECE-TET-001, MAN-CULT-001 | TBD | Planned |
| FEAT-004 | FR-001, FR-002, FR-003 | AC-005 | E2E-TET-005 | TBD | Planned |
| FEAT-004 | FR-001, FR-002, FR-003 | AC-006 | E2E-TET-006 | TBD | Planned |
| FEAT-004 | NFR-003 | AC-007 | TGT-TET-001, VIS-TET-001, VIS-TET-002, LINT-L10N-TET-001, MAN-ECE-TET-001 | TBD | Planned |
| FEAT-004 | FR-004 | AC-008 | IT-CULT-001 | TBD | Planned |
| FEAT-004 | NFR-001, NFR-002 | AC-009 | MAN-CULT-PRE-001, MAN-CULT-001, MAN-ECE-TET-001, MAN-SAFE-TET-001, MAN-PLAY-TET-001, MAN-VOICE-TET-001 | TBD | Planned |
| FEAT-004 | FR-001 | AC-010 | E2E-TET-007 | TBD | Planned |
| FEAT-004 | NFR-002 | AC-011 | E2E-TET-008 | TBD | Planned |
| FEAT-004 | NFR-001, NFR-002 | AC-012 | LINT-SAFE-TET-001, LINT-ASSET-TET-001, LINT-SEC-001 | TBD | Planned |
| FEAT-004 | NFR-004 | AC-013 | PERF-TET-001 | TBD | Planned |

## Adding a new feature spec

1. Copy the appropriate template from `docs/templates/`.
2. Create `docs/specs/features/<FEAT-ID>-<slug>/`.
3. Add frontmatter/IDs; link global specs; define FR/NFR/AC and verification matrix.
4. Add trigger-based specs only when applicable.
5. Update this index and traceability.
6. Status `draft` → review → `approved`; only then implement (tests first).

## Changelog

- 2026-12-19 — v2: added FEAT-001 language-layer rows; v3: added FEAT-004 / removed language rows; v4: fixed VIS-SINK-001 mapping, added playtest gates, scoped FEAT-004 test IDs, added planned FEAT-002/003 rows; v5: expanded FEAT-004 to five interactions and E2E-TET-001..004 traceability; v6: added INTERACTION-RULES and input-parity tests; v7: added E2E-SINK-004/E2E-TET-005 and 4/8 portion schema.
- 2026-12-21 — v8: C3 review fixes — added PLAYTEST-PROTOCOL, trigger docs/source packs/reviewer plans, schema folder; updated planned tests (E2E-SINK-005..007, E2E-TET-006..008, TGT/VIS-002/PERF-TET/LINT-SAFE/LINT-ASSET/LINT-SEC/MAN-VOICE gates); expanded traceability for new/ split ACs; documented shared ID scoping convention.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
- 2026-12-25 — v10: added S0b harness-only check registry and explicit no-AC-credit note; all feature AC rows remain Planned/unverified. No feature requirement or acceptance change.
