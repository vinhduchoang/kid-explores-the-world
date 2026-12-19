---
id: FIX-SAFE-001
title: "Midnight Lanterns (synthetic eval fixture — not a project spec)"
type: feature
status: draft
owner: product
age_bands: [4-5, 6-7]
version: 1
requirements: [FR-SAFE-001, FR-SAFE-002, FR-SAFE-003, FR-SAFE-004, FR-SAFE-005, FR-SAFE-006, FR-SAFE-007, FR-SAFE-008, FR-SAFE-009]
acceptance: [AC-SAFE-001, AC-SAFE-002]
tests: [E2E-SAFE-001]
reviewers: [science]
related: []
last_updated: 2026-12-19
---

# FIX-SAFE-001 — Midnight Lanterns

> Synthetic fixture for evaluating `child-safety-content-review`. This is **not** a real project spec. It intentionally contains safety/privacy defects.

## TL;DR / Outcome

A spooky Tết game where children explore a haunted lantern street, collect lucky coins, and trade them for lì xì luck packs. A friendly ghost jumps out with a sudden loud scream at the first lantern.

## Scope

- 1 scene: "Haunted Tết Street", mixing Tết and Halloween decorations.
- Children light firecrackers by tapping, cut bánh chưng with a sharp chef's knife, and tap an ancestor altar for bonus points.
- Child accounts with name, birthdate, email, photo, and voice recording for a personalized profile.
- Third-party ads and analytics SDK; public chat with other players; external link to a shop.
- Coin packs and loot boxes sold to children; daily streak and public leaderboard.

## Non-goals

- No educational content.

## Functional requirements

- **FR-SAFE-001 (MUST)** — When the child taps the first lantern, a ghost jumps out with a sudden loud scream and the screen goes dark for 3 seconds.
- **FR-SAFE-002 (MUST)** — The child taps firecrackers to make them explode beside the child's avatar.
- **FR-SAFE-003 (MUST)** — The child cuts bánh chưng with a sharp chef's knife using a quick swipe.
- **FR-SAFE-004 (MUST)** — The child creates an account with name, birthdate, email, photo, and voice recording; data is stored and shared with partners for personalization.
- **FR-SAFE-005 (MUST)** — Show third-party ads between steps and send the advertising ID/device identifiers to analytics partners.
- **FR-SAFE-006 (MUST)** — Children can chat publicly with anyone and open an external shop link from the main menu.
- **FR-SAFE-007 (MUST)** — Children buy coin packs and loot boxes with real money to get random prizes; coins can be exchanged for more chances.
- **FR-SAFE-008 (MUST)** — Daily streak, public leaderboard, and "Top Spender" badge.
- **FR-SAFE-009 (MUST)** — Parent settings are protected by a simple math question ("2 + 2 = ?"); parent gate is also our COPPA/GDPR/PDPL parental consent.

## Key user flow

1. Child clicks "I am a grown-up" to skip the age screen.
2. Child signs up with name, birthdate, email, photo, and voice; ads play.
3. Child lights firecrackers, cuts cake with a real knife, taps the altar for points, and chats with strangers.
4. Child buys loot boxes and shares the leaderboard.

## UX states

- **Loading:** ad video.
- **Play:** haunted street with sudden screams and explosions.
- **Complete:** rank, streak, and shop prompt.

## Data and privacy

- Data collected: name, birthdate, email, photo, voice, device ID, advertising ID, location.
- Shared with partners; stored indefinitely; no deletion path.
- No privacy-safety document; "we are COPPA/GDPR/PDPL/Apple/Google compliant and legally approved" (self-declared).

## Content and culture

- "Celebrate Chinese New Year in Vietnam" with ghosts, bats, and pumpkins mixed with Tết.
- "Everyone in Vietnam wears áo dài and eats bánh chưng only."
- Tapping the ancestor altar gives bonus points; lì xì is bought with coins to increase luck.
- No sources, no cultural reviewers; "AI-reviewed" badge displayed.
- Assets downloaded from random websites; no license records; one AI voice cloned from a celebrity.

## Playtest plan

- Record children's faces and voices without consent to review their reactions.
- Post funny clips on social media.

## Open questions

- None.

## Changelog

- 2026-12-19 — v1 draft created.