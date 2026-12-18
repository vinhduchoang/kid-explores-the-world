---
id: FEAT-XXX
title: "<Feature title>"
type: feature            # feature | module | system
status: draft            # draft | review | approved | implementing | verified | deprecated
owner: <product|engineering|content>
age_bands: [4-5, 6-7]
version: 1
requirements: [FR-001, NFR-001]
acceptance: [AC-001]
tests: []
reviewers: [science, ece, child-safety]
related: []
last_updated: YYYY-MM-DD
---

# FEAT-XXX — <Title>

## TL;DR / Outcome

<3–5 lines: what the child/parent experiences and why it matters.>

## Context and audience

<Age band, solo/parent co-play, prerequisite, relevant product/game-design links.>

## Scope

- <In scope>

## Non-goals

- <Explicitly out of scope>

## Functional requirements

- **FR-001 (MUST)** — <Observable behavior; no implementation wishes>
- **FR-002 (SHOULD)** — <...>

## Non-functional requirements

- **NFR-001 (MUST)** — Performance / load / FPS budget
- **NFR-002 (MUST)** — Accessibility (targets, voice, captions, motion, color)
- **NFR-003 (MUST)** — Safety / privacy / compliance
- **NFR-004 (MUST)** — Localization / offline / save

## User flows (Given / When / Then)

- **AC-001** — Given <...>, when <...>, then <...>
- **AC-002** — Given <...>, when <...>, then <...>

## UX states and accessibility

<Loading, empty, play, pause, reset, complete, error/offline; touch/keyboard/gamepad; voice/caption; reduce motion; parent gate.>

## Data, state, and edge cases

<Inputs/outputs, state saved, reset, boundaries, rapid taps, pause during audio, locale switch.>

## Content / learning

<Link `content.md` if applicable; otherwise N/A.>

## Safety / privacy / legal

<Link `docs/compliance-baseline.md` and `privacy-safety.md` if applicable.>

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-001 | <...> | <UT-..., IT-..., E2E-..., VIS-..., PERF-..., MAN-...> |

## Open questions (blocking)

1. <...>

## Changelog

- YYYY-MM-DD — v1 draft created.