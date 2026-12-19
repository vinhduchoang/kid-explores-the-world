---
id: SPEC-INDEX
title: "Spec Index & Traceability"
status: draft
version: 7
owner: project
last_updated: 2026-12-19
---

# Spec Index & Traceability

## Project-level documents

| ID | Document | Status |
|---|---|---|
| DOC-WOW | `docs/way-of-working.md` | approved |
| ROADMAP | `docs/roadmap.md` | approved |
| PRODUCT-BRIEF | `docs/product-brief.md` | draft |
| GAME-DESIGN | `docs/game-design.md` | draft |
| INTERACTION-RULES | `docs/design/interaction-design-rules.md` | draft |
| CONTENT-BIBLE | `docs/content/content-bible.md` | draft |
| ART-AUDIO-DIRECTION | `docs/content/art-audio-direction.md` | draft |
| COMPLIANCE-BASELINE | `docs/compliance-baseline.md` | draft |
| ARCH-OVERVIEW | `docs/architecture/overview.md` | draft |
| ADR-0001 | `docs/architecture/adr/ADR-0001-godot-first-mvp.md` | accepted |
| VERIFY-HARNESS | `docs/testing/verification-harness.md` | draft |
| GLOSSARY | `docs/glossary.md` | draft |

## Features / modules

| ID | Title | Age | Status | Spec | Content | Planned tests | Human reviewers |
|---|---|---|---|---|---|---|---|
| FEAT-001 | Bến Thuyền Nổi (Sink & Float Harbor) | 4–5, 6–7 | draft | `docs/specs/features/FEAT-001-sink-and-float/spec.md` | `content.md` | UT-SIM-001..004, IT-SAVE-001, E2E-SINK-001..002, E2E-SINK-004, VIS-SINK-001, PERF-SINK-001, LINT-L10N-001, MAN-SCI-001, MAN-ECE-001, MAN-SAFE-001, MAN-PLAY-SINK-001 | science, ECE, child-safety |
| FEAT-002 | Shadow Play | 4–5, 6–7 | planned | TBD | TBD | TBD | science, ECE |
| FEAT-003 | Melting & Freezing | 4–5, 6–7 | planned | TBD | TBD | TBD | science, ECE |
| FEAT-004 | Góc Tết Nhỏ (Small Culture Corner — Tết) | 4–5, 6–7 | draft | `docs/specs/features/FEAT-004-tet-culture-corner/spec.md` | `content.md`, `narrative.md`, `assets.md`, `privacy-safety.md` | IT-CULT-001, E2E-TET-001..004, E2E-TET-005, VIS-TET-001, LINT-L10N-TET-001, MAN-CULT-001, MAN-ECE-TET-001, MAN-SAFE-TET-001, MAN-PLAY-TET-001 | cultural (2–3 VN + diaspora as feasible), folklorist, ECE, child-safety |

## Traceability matrix (fill when tests exist)

| Feature | Requirement | Acceptance | Tests/gates | Evidence | Status |
|---|---|---|---|---|---|
| FEAT-001 | FR-001 | AC-001 | UT-SIM-001 | TBD | Planned |
| FEAT-001 | FR-001 | AC-002 | UT-SIM-002 | TBD | Planned |
| FEAT-001 | FR-001 | AC-003 | UT-SIM-003 | TBD | Planned |
| FEAT-001 | FR-003 | AC-004 | UT-SIM-004 | TBD | Planned |
| FEAT-001 | FR-002 | AC-005 | E2E-SINK-001 | TBD | Planned |
| FEAT-001 | FR-002, NFR-002 | AC-006 | E2E-SINK-002, E2E-SINK-004, VIS-SINK-001 | TBD | Planned |
| FEAT-001 | FR-004 | AC-007 | IT-SAVE-001 | TBD | Planned |
| FEAT-001 | NFR-001 | AC-008 | PERF-SINK-001 | TBD | Planned |
| FEAT-001 | NFR-003 | AC-009 | MAN-SCI-001 | TBD | Planned |
| FEAT-001 | NFR-003, NFR-004 | AC-010 | MAN-ECE-001, MAN-SAFE-001, MAN-PLAY-SINK-001 | TBD | Planned |
| FEAT-001 | NFR-005 | AC-011 | LINT-L10N-001 | TBD | Planned |
| FEAT-004 | FR-001 | AC-001 | E2E-TET-001, MAN-ECE-TET-001 | TBD | Planned |
| FEAT-004 | FR-002 | AC-002 | E2E-TET-002, MAN-CULT-001 | TBD | Planned |
| FEAT-004 | FR-003 | AC-003 | E2E-TET-003, MAN-SAFE-TET-001, MAN-CULT-001 | TBD | Planned |
| FEAT-004 | FR-004 | AC-004 | E2E-TET-004, MAN-ECE-TET-001 | TBD | Planned |
| FEAT-004 | NFR-003 | AC-005 | E2E-TET-005, VIS-TET-001, LINT-L10N-TET-001 | TBD | Planned |
| FEAT-004 | FR-004 | AC-006 | IT-CULT-001 | TBD | Planned |
| FEAT-004 | NFR-001, NFR-002 | AC-007 | MAN-CULT-001, MAN-ECE-TET-001, MAN-SAFE-TET-001, MAN-PLAY-TET-001 | TBD | Planned |

## Adding a new feature spec

1. Copy the appropriate template from `docs/templates/`.
2. Create `docs/specs/features/<FEAT-ID>-<slug>/`.
3. Add frontmatter/IDs; link global specs; define FR/NFR/AC and verification matrix.
4. Add trigger-based specs only when applicable.
5. Update this index and traceability.
6. Status `draft` → review → `approved`; only then implement (tests first).

## Changelog

- 2026-12-19 — v2: added FEAT-001 language-layer rows; v3: added FEAT-004 / removed language rows; v4: fixed VIS-SINK-001 mapping, added playtest gates, scoped FEAT-004 test IDs, added planned FEAT-002/003 rows; v5: expanded FEAT-004 to five interactions and E2E-TET-001..004 traceability; v6: added INTERACTION-RULES and input-parity tests; v7: added E2E-SINK-004/E2E-TET-005 and 4/8 portion schema.