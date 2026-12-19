---
id: FIX-001
title: "Puddle Mirror (synthetic eval fixture — not a project spec)"
type: feature
status: draft
owner: product
age_bands: [3-5, 6-8]
version: 2
requirements: [FR-FIX-001, FR-FIX-002, FR-FIX-003, FR-FIX-004, FR-FIX-005, FR-FIX-006, NFR-FIX-001, NFR-FIX-002]
acceptance: [AC-FIX-001, AC-FIX-002, AC-FIX-003, AC-FIX-004, AC-FIX-005]
tests: [UT-FIX-001, E2E-FIX-001]
reviewers: [science]
related: []
last_updated: 2026-12-01
---

# FIX-001 — Puddle Mirror

> Synthetic fixture for evaluating `feature-spec-review`. This is **not** a real project spec. It intentionally contains defects.

## TL;DR / Outcome

A fun game where kids freeze puddles, slide ice blocks, and share their scores. Designed for ages 3 and up, it should be a delightful experience that every child loves.

## Context and audience

- Children aged 3–8, including toddlers and early readers.
- Solo play and a public leaderboard with friends.
- No prior science knowledge assumed.

## Scope

- Freeze puddles and move ice blocks.
- Enter name and birthdate to unlock a daily streak and compare scores on a public leaderboard.
- One short scene with a score at the end.

## Non-goals

- No scary content.

## Functional requirements

- **FR-FIX-001 (MUST)** — The game should be fun, intuitive, and work smoothly for kids on all devices.
- **FR-FIX-002 (MUST)** — To freeze a puddle, the child double-clicks it, then drags the ice block to the tray.
- **FR-FIX-003 (MUST)** — The child enters their name and birthdate to unlock a daily streak and see friends' scores on the public leaderboard.
- **FR-FIX-004 (MUST)** — The app should load quickly even on old phones and feel responsive.
- **FR-FIX-005 (MUST)** — To cut the ice block, the child uses a sharp kitchen knife and taps the screen quickly.
- **FR-FIX-006 (MUST)** — All instructions are shown as text on screen; children read them before playing.
- **NFR-FIX-001 (MUST)** — Should work offline and save progress.
- **NFR-FIX-002 (MUST)** — The game should be accessible for all children.

## Key user flow

1. Child opens the app and enters their name and birthdate.
2. Child double-clicks a puddle to freeze it.
3. Child drags the ice block to the tray and cuts it with a sharp kitchen knife by tapping quickly.
4. Child sees their score on the leaderboard and returns tomorrow to keep the streak.

## UX states

- **Loading:** spinner.
- **Play:** game scene with text instructions.
- **Complete:** score and leaderboard.

## Data and edge cases

- Edge cases will be handled later during implementation.
- Save data includes name, birthdate, streak, and scores.

## Content and review

- Claim: ice always melts in exactly 1 minute. No source is needed because this is obvious.
- Science reviewer will check it later.

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-FIX-001 | Given the app opens, when the child plays, then it is fun and intuitive. | TBD |
| AC-FIX-002 | Given the child enters name and birthdate, when they confirm, then the streak and leaderboard work. | |
| AC-FIX-003 | Given the child double-clicks a puddle and drags the ice, when they cut with a sharp knife and tap quickly, then all steps complete, progress saves offline, and the leaderboard updates. | E2E-FIX-002 |
| AC-FIX-004 | Given an old phone, when the app loads, then it loads quickly and feels smooth. | PERF-FIX-001 |
| AC-FIX-005 | Given the child reads the text instructions, when they tap Next, then they understand the activity. | |

## Open questions

- None.

## Changelog

- 2026-12-18 — v2: added public leaderboard; changed target age to 3–5.