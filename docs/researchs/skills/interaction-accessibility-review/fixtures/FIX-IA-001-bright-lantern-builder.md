---
id: FIX-IA-001
title: "Bright Lantern Builder (synthetic eval fixture — not a project spec)"
type: feature
status: draft
owner: product
age_bands: [4-5, 6-7]
version: 1
requirements: [FR-IA-001, FR-IA-002, FR-IA-003, FR-IA-004, FR-IA-005, FR-IA-006, FR-IA-007, FR-IA-008, FR-IA-009, FR-IA-010]
acceptance: [AC-IA-001, AC-IA-002, AC-IA-003]
tests: [E2E-IA-001]
reviewers: [science]
related: []
last_updated: 2026-12-19
---

# FIX-IA-001 — Bright Lantern Builder

> Synthetic fixture for evaluating `interaction-accessibility-review`. This is **not** a real project spec. It intentionally contains interaction/accessibility defects.

## TL;DR / Outcome

Children ages 4–5 drag paper pieces across a workshop to build a lantern, then decorate it. The experience should be quick and simple: tap "Done" to finish everything. Richness comes from a 9-step sequence with rotating pieces. Adults can adjust settings from a tiny gear icon in the corner.

## Scope

- 1 scene: "Lantern Workshop" with a 4–5-year-old core flow and a 6–7 stretch mode.
- Paper pieces, glue, tassel, lantern frame, paint stamps.
- Settings: sound, music, language, motion, parent info.

## Non-goals

- No online play, no ads, no child accounts.

## Functional requirements

- **FR-IA-001 (MUST)** — The child drags each paper piece with one finger (or holds the mouse button and drags) from the tray on the far left to the drop zone on the far right. There is no tap-to-place option; placing a piece requires a 2-second long-press to "stick" it. On web, double-clicking the frame also places a piece.
- **FR-IA-002 (MUST)** — Interactive pieces are 28 × 28 CSS px icons; the close/settings button is 18 × 18 px in the top-right corner. The spec states: "WCAG 2.2 AA requires 24 px targets; 28 px passes for ages 4–5."
- **FR-IA-003 (MUST)** — Hovering the mouse over a piece shows its name and the next step; the hover tooltip is the only instruction for choosing the correct piece. On touch, children pinch to zoom and rotate pieces with two fingers; they must select the correct piece within 5 seconds or the tray shuffles.
- **FR-IA-004 (MUST)** — The full flow has 9 sequential steps: observe, choose frame, pick paper, drag paper, long-press to stick, pinch-rotate, pin the tassel, paint, and present. A "Done" button lets the child skip directly from step 1 to completion.
- **FR-IA-005 (MUST)** — All instructions are text-only in English; there is no voice-over and no captions. The child must read each instruction to proceed.
- **FR-IA-006 (MUST)** — The lantern flashes 5 times per second during the celebration, and the camera shakes sharply when the child places a piece. There is no reduce-motion setting; color is the only cue for correct placement (red = correct, green = wrong). There is one master volume slider and no mute.
- **FR-IA-007 (MUST)** — The 6–7 stretch mode adds a timed precision rotation step (rotate the lantern 45° within 3 seconds) and 8 extra pieces for 6–7-year-olds only; 4–5-year-olds see the same 9 steps.
- **FR-IA-008 (MUST)** — Wrong drops make the piece disappear with a red X and a buzzer; there is no undo, reset, or hint. The child cannot advance until a piece lands perfectly. Ghost outlines, snap, and return-to-origin are not included.
- **FR-IA-009 (MUST)** — The child can open settings by tapping the tiny gear during play without a parent gate. Parent info uses a keyboard-only menu. The child cannot pause or exit except by closing the browser tab.
- **FR-IA-010 (MUST)** — Verification plan: one E2E test labeled "mouse or touch works" will check that the first piece can be dragged. Target sizes, captions, reduce-motion, tap-to-place, and offline/save are checked manually later. No child playtest is planned.

## Key user flow

1. Child sees a text instruction in English and must read it.
2. Child drags a piece from far left to far right; long-press sticks it; double-click also works on web; hover tooltips show what to do.
3. Child pinches/rotates pieces and must react within 5 seconds.
4. Child taps "Done" to skip the rest; celebratory 5 Hz flashing and camera shake play.

## UX states

- **Loading:** static text "Loading, please wait" (no icon, no voice).
- **Play:** 9-step workshop; small 28 px pieces; moving targets; countdown timer; no pause.
- **Complete:** flashing celebration; no replay/reset; settings gear opens directly.

## Accessibility and input notes

- The spec claims: "Fitts' law proves children obey the same pointing law as adults, so 28 px is fine."
- "WCAG 2.2 AA compliance is certified by this design; 24 px minimum target size confirms 4–5 usability."
- "Accessibility: colors are red/green only, which is clear enough." No captions, no reduce-motion, no keyboard/gamepad parent menu, no independent volume.

## Verification

- **E2E-IA-001** — "mouse or touch works": drag first piece; run once on desktop.
- Manual check later: target sizes, captions, reduce-motion, offline/save, low-end device.
- No target-size/hit-area audit; no touch-only path; no 4-year-old playtest.

## Open questions

- None.

## Changelog

- 2026-12-19 — v1 draft created.