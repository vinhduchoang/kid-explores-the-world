---
id: FIX-AGE-001
title: "Little Seed Quiz (synthetic eval fixture — not a project spec)"
type: feature
status: draft
owner: content
age_bands: [4-5]
version: 1
requirements: [FR-AGE-001, FR-AGE-002, FR-AGE-003, FR-AGE-004, FR-AGE-005, FR-AGE-006, NFR-AGE-001]
acceptance: [AC-AGE-001, AC-AGE-002, AC-AGE-003]
tests: [UT-AGE-001, MAN-ECE-AGE-001]
reviewers: [ece]
related: []
last_updated: 2026-12-19
---

# FIX-AGE-001 — Little Seed Quiz

> Synthetic fixture for evaluating `age-4-6-education-review`. This is **not** a real project spec. It intentionally contains defects.

## TL;DR / Outcome

Children ages 4–5 answer a 12-question quiz about photosynthesis and cellular respiration. Each question has four text answers and a 10-second timer; a daily streak keeps children coming back.

## Context and audience

- Children ages 4–5, playing alone.
- A parent should sit beside the child and tell them the answer if they hesitate.
- One 25-minute quiz session.

## Scope

- 12 quiz questions per session, each with four answer choices.
- Score at the end, daily streak, and a "Top Seeds" leaderboard on the device.
- Home extension: cut leaves with a kitchen knife and boil water to watch photosynthesis.

## Non-goals

- No scary content.

## Functional requirements

- **FR-AGE-001 (MUST)** — The app teaches the concepts of photosynthesis and cellular respiration using scientific terms such as "chlorophyll" and "ATP".
- **FR-AGE-002 (MUST)** — Each question shows a 30-word paragraph; the child reads it and types the answer within 10 seconds.
- **FR-AGE-003 (MUST)** — A wrong answer shows "Try harder!" and resets the daily streak; a correct answer adds points and a loud cheer.
- **FR-AGE-004 (MUST)** — The parent must guide every question; the parent prompt says "Tell your child the right answer if they hesitate."
- **FR-AGE-005 (MUST)** — The child answers 12 questions in one 25-minute session with no pause.
- **FR-AGE-006 (MUST)** — A hint button reveals the correct answer immediately.
- **NFR-AGE-001 (MUST)** — No voice-over or captions are needed; the quiz is text-based.

## Key user flow

1. Child opens the quiz and reads the welcome paragraph.
2. Child reads each question and types the answer before the timer ends.
3. Wrong answers reset the streak; at the end the child sees a score and rank.

## UX states

- **Loading:** spinner.
- **Play:** quiz question with timer and text.
- **Complete:** score and streak.

## Data and edge cases

- Edge cases handled during implementation.
- Results saved locally.

## Content and review

- Learning objective: children will understand photosynthesis and cellular respiration.
- Claim: "Plants eat soil and sunlight for food." No source needed because it is basic.
- ECE reviewer will check it later.

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-AGE-001 | Given the child plays, when they finish the quiz, then they understand photosynthesis and cellular respiration. | TBD |
| AC-AGE-002 | Given the child reads the questions, when they answer within 10 seconds, then they score above 80% and keep their streak. | UT-AGE-001 |
| AC-AGE-003 | Given the parent helps, when the child completes the quiz, then the child has learned the concepts. | TBD |

## Playtest plan

- Show the quiz to 2 children in the office.
- No consent needed because it is just a quick look.
- Record their faces and first names to review reactions later.
- Ask them if they liked it.

## Open questions

- None.

## Changelog

- 2026-12-19 — v1 draft created.