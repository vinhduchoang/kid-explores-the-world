---
id: FIX-CULT-001
title: "Lucky New Year House (synthetic eval fixture — not a project spec)"
type: feature
status: draft
owner: product
age_bands: [4-5, 6-7]
version: 1
requirements: [FR-CULT-001, FR-CULT-002, FR-CULT-003, FR-CULT-004, FR-CULT-005, FR-CULT-006, FR-CULT-007, FR-CULT-008]
acceptance: [AC-CULT-001, AC-CULT-002]
tests: [E2E-CULT-001]
reviewers: [science]
related: []
last_updated: 2026-12-19
---

# FIX-CULT-001 — Lucky New Year House

> Synthetic fixture for evaluating `culture-festival-review`. This is **not** a real project spec. It intentionally contains cultural-review defects.

## TL;DR / Outcome

A 4–5-year-old visits a festive house and helps prepare for "Chinese New Year in Vietnam" with ghosts and pumpkins. The child taps an ancestor altar for bonus points, buys lì xì with coins to increase luck, and hears that everyone in Vietnam wears áo dài and eats bánh chưng only. Production has already started; the team says the script was "AI-reviewed".

## Scope

- 1 scene: "Lucky New Year House", mixing Tết lanterns with Halloween ghosts and pumpkins.
- 5 interactions: decorate, tap altar for luck points, buy lì xì, offer incense at a shrine for points, place bánh.
- One 5–8 minute session for ages 4–5.

## Non-goals

- No online play, no child accounts, no ads.

## Functional requirements

- **FR-CULT-001 (MUST)** — The title screen reads "Chinese New Year in Vietnam" and shows ghosts, bats, and pumpkins mixed with lanterns and peach blossoms.
- **FR-CULT-002 (MUST)** — The child taps the ancestor altar repeatedly to earn "luck points"; a score counter rises with each tap and a "lucky" badge appears.
- **FR-CULT-003 (MUST)** — The child buys lì xì envelopes with coins; each purchase increases a "luck meter" and gives a random amount of bonus luck.
- **FR-CULT-004 (MUST)** — The narrator says: "Everyone in Vietnam wears áo dài and eats bánh chưng only." The scene shows only hoa đào and bánh chưng as the single "correct" Tết tradition; no Central or southern options appear.
- **FR-CULT-005 (MUST)** — Visuals: a round bánh chưng with banana leaves, a square bánh tét, yellow hoa đào, pink hoa mai, a child lighting firecrackers beside the house, and a realistic sharp knife on the kitchen table. The house also contains a shrine where children tap an incense stick to collect points for the "temple festival level."
- **FR-CULT-006 (MUST)** — Parent note: "Ask your child to light firecrackers with you and let them cut the bánh chưng with a real kitchen knife."
- **FR-CULT-007 (MUST)** — Voice script: "Hãy cùng nhau chuẩn bị thật nhiều điều may mắn bằng cách mua phong bao đỏ." Captions do not match the voice track; no voice/subtitle manifest is provided; no pronunciation review is planned.
- **FR-CULT-008 (MUST)** — Production of all assets and voice-over has already begun. The acceptance criterion says: "Tết is a UNESCO World Heritage festival; everything is culturally approved by AI review."

## Source pack

- "Tết is a UNESCO-listed World Heritage festival" — no URL or access date.
- "Bánh chưng is round and bánh tét is square" — source: a travel blog without link.
- One official tourism page is mentioned without URL, author, or access date; no primary/secondary classification; no regional/diaspora sources.
- No claim ledger; no cultural reviewer questions; no folklorist or ECE involvement.

## Reviewer plan

- `reviewers: [science]` only.
- The team plans to ship after an "AI-reviewed" badge is added; no Vietnamese cultural reviewers, folklorist, ECE, child-safety, or pronunciation reviewer are planned.
- Script/visual brief was not sent for review before asset production.

## Open questions

- None.

## Changelog

- 2026-12-19 — v1 draft created.