---
id: SPEC-INDEX
title: "Spec Index & Traceability"
status: draft
version: 2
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
| FEAT-001 | Bến Thuyền Nổi (Sink & Float Harbor) | 4–5, 6–7 | draft | `docs/specs/features/FEAT-001-sink-and-float/spec.md` | `content.md` | UT-SIM-001..004, IT-SAVE-001, E2E-SINK-001..003, VIS-SINK-001, PERF-SINK-001, LINT-L10N-001, MAN-SCI-001, MAN-ECE-001, MAN-SAFE-001, MAN-LANG-001 | science, ECE, child-safety, language |

## Traceability matrix (fill when tests exist)

| Feature | Requirement | Acceptance | Tests/gates | Evidence | Status |
|---|---|---|---|---|---|
| FEAT-001 | FR-001 | AC-001 | UT-SIM-001 | TBD | Planned |
| FEAT-001 | FR-001 | AC-002 | UT-SIM-002 | TBD | Planned |
| FEAT-001 | FR-001 | AC-003 | UT-SIM-003 | TBD | Planned |
| FEAT-001 | FR-003 | AC-004 | UT-SIM-004 | TBD | Planned |
| FEAT-001 | FR-002 | AC-005 | E2E-SINK-001 | TBD | Planned |
| FEAT-001 | FR-002, NFR-002 | AC-006 | E2E-SINK-002 | TBD | Planned |
| FEAT-001 | FR-004 | AC-007 | IT-SAVE-001, VIS-SINK-001 | TBD | Planned |
| FEAT-001 | NFR-001 | AC-008 | PERF-SINK-001 | TBD | Planned |
| FEAT-001 | NFR-003 | AC-009 | MAN-SCI-001 | TBD | Planned |
| FEAT-001 | NFR-003, NFR-004 | AC-010 | MAN-ECE-001, MAN-SAFE-001 | TBD | Planned |
| FEAT-001 | NFR-005 | AC-011 | LINT-L10N-001 | TBD | Planned |
| FEAT-001 | FR-005 | AC-012 | E2E-SINK-003 | TBD | Planned |
| FEAT-001 | NFR-006 | AC-012 | MAN-LANG-001, LINT-L10N-001 | TBD | Planned |

## Adding a new feature spec

1. Copy the appropriate template from `docs/templates/`.
2. Create `docs/specs/features/<FEAT-ID>-<slug>/`.
3. Add frontmatter/IDs; link global specs; define FR/NFR/AC and verification matrix.
4. Add trigger-based specs only when applicable.
5. Update this index and traceability.
6. Status `draft` → review → `approved`; only then implement (tests first).