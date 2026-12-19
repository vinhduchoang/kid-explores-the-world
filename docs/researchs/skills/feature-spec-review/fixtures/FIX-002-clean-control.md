---
id: FIX-002
title: "Lantern Shadow (synthetic eval control fixture — not a project spec)"
type: feature
status: draft
owner: product
age_bands: [4-5, 6-7]
version: 1
requirements: [FR-FIX-101, FR-FIX-102, NFR-FIX-101, NFR-FIX-102]
acceptance: [AC-FIX-101, AC-FIX-102, AC-FIX-103, AC-FIX-104]
tests: [UT-FIX-101, E2E-FIX-101, E2E-FIX-102, VIS-FIX-101, PERF-FIX-101, LINT-FIX-101, MAN-ECE-FIX-101]
reviewers: [science, ece]
related: [GAME-DESIGN, INTERACTION-RULES]
last_updated: 2026-12-19
---

# FIX-002 — Lantern Shadow

> Synthetic control fixture for evaluating `feature-spec-review`. This is **not** a real project spec. It is written to be close to the project's feature-spec conventions; minor non-blocking gaps are intentional.

## TL;DR / Outcome

Children ages 4–6 move a friendly lantern to change the size of a shadow, then choose a shadow to match a target shape. Voice-over, icons, and captions lead the activity; no reading is required.

## Context and audience

- MVP core 4–6: 4–5 pre-reader primary; 6–7 stretch.
- Solo and parent co-play on the same device.
- One curiosity question: “Vì sao bóng to hay nhỏ?”

## Scope

- One scene: lantern, object, screen, and two shadow targets.
- Move the lantern left/right with tap-to-place and optional drag; tap a shadow to choose.
- Predict, observe, and hear one short explanation; parent prompt; reset and pause.
- Local save/offline play.

## Non-goals

- Full optics simulation, colored lights, multiple variables, online play, accounts, leaderboards, ads, or analytics.
- No reading requirement, scoring, timer, or fail state.

## Functional requirements

- **FR-FIX-101 (MUST)** — The child can move the lantern between three fixed positions by tap-to-place (tap lantern → tap position) or optional drag, and can select a shadow with one tap; every core action MUST work with mouse click and single-finger touch, without double-click, right-click, hover-only, long-press, pinch, multi-touch, or precision rotation.
- **FR-FIX-102 (MUST)** — Moving the lantern changes the displayed shadow size in the correct direction (closer lantern → larger shadow); the scene shows the cause-effect with a visible state change and a short Vietnamese voice-over/caption.
- **NFR-FIX-101 (MUST)** — Accessibility/input: targets ≥2 cm × 2 cm (prefer 2.5–3 cm), hit area ≥ visual, tap-to-place fallback everywhere drag exists, captions for all speech, reduce-motion option, no flashing >3/s, color not the only channel, pause/reset available.
- **NFR-FIX-102 (MUST)** — Privacy/offline: no child PII/accounts, no ads/analytics/network calls beyond static assets; local save/restore; no reading required.

## Key user flow

1. From map, child opens scene; tap-to-start unlocks voice.
2. Child taps a lantern position; the shadow changes; child hears “Đèn gần hơn thì bóng to hơn.”
3. Child chooses one of two shadow shapes; both attempts get gentle feedback, no grade.
4. Parent prompt appears optionally; child can reset or return to map.

## UX states

- **Loading:** friendly lantern spinner + tap-to-start.
- **Play:** lantern, three position markers, shadow, tray; home/pause/reset visible.
- **Pause:** resume, reset, captions/voice toggle, reduce-motion toggle.
- **Complete:** warm celebration + optional parent prompt; no score/streak; reset/return.
- **Error/offline:** offline-first; missing audio falls back to captions; storage unavailable shows a temporary-session notice.

## Data and edge cases

- Three fixed lantern positions with precomputed shadow-size states (no free-form optics).
- Rapid repeated taps do not advance past the current step; invalid tap returns with a gentle hint.
- Save/restore uses a deterministic checkpoint after each completed step.
- Locale switch keeps state; long captions wrap on target viewports.

## Content and review

- `content.md`-style learning objective, misconception table, claim ledger, and anchor cases are required before approval; science SME and ECE sign-off are required.
- Vietnamese voice script and captions are required; no English layer in MVP.

## Safety / privacy

- No fear, peril, weapons, or unsafe home instructions; parent note uses a flashlight and wall with adult supervision.
- No PII, accounts, ads, analytics, external links, or child voice recording.

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-FIX-101 | Given the scene with lantern at the far position, when the child taps the near position, then the lantern moves there and the shadow grows; the state change is visible on mouse and single-finger touch. | UT-FIX-101, E2E-FIX-101, E2E-FIX-102 |
| AC-FIX-102 | Given any lantern position, when the child taps a target shadow, then both choices receive gentle feedback with no fail/score and the parent prompt remains optional. | E2E-FIX-101 |
| AC-FIX-103 | Given mouse or single-finger touch and accessibility settings, when the child completes the flow, then tap-to-place fallback, captions, reduce-motion, visible focus/contrast, targets ≥2 cm, and no forbidden gestures work; screenshot baseline matches. | E2E-FIX-102, VIS-FIX-101, LINT-FIX-101, MAN-ECE-FIX-101 |
| AC-FIX-104 | Given reference profile PENDING-S2, when the scene loads and runs, then approved performance budgets pass. | PERF-FIX-101 |

## Open questions and validation items

| # | Question | Default / next step | Status / gate |
|---|---|---|---|
| 1 | Exact reference device profiles and performance budgets. | Fix in Phase 1D/S2; do not invent thresholds. | Non-blocking for draft; blocking before 2A (G4a). |
| 2 | Exact voice script and TTS choice. | Draft script; human ECE/Vietnamese review before asset production. | Non-blocking for draft; blocking before assets. |
| 3 | Claim-ledger citation for shadow-size explanation. | Science SME supplies source + access date; science review gate. | Blocking before approval. |

## Changelog

- 2026-12-19 — v1 draft created for skill evaluation; planned tests are not implemented.