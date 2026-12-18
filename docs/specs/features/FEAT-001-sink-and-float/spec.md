---
id: FEAT-001
title: "Bến Thuyền Nổi (Sink & Float Harbor)"
type: module
status: draft
owner: product
age_bands: [4-5, 6-7]
version: 1
requirements: [FR-001, FR-002, FR-003, FR-004, NFR-001, NFR-002, NFR-003, NFR-004, NFR-005]
acceptance: [AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007, AC-008, AC-009, AC-010, AC-011]
tests: [UT-SIM-001, UT-SIM-002, UT-SIM-003, UT-SIM-004, IT-SAVE-001, E2E-SINK-001, E2E-SINK-002, VIS-SINK-001, PERF-SINK-001, LINT-L10N-001, MAN-SCI-001, MAN-ECE-001, MAN-SAFE-001]
reviewers: [science, ece, child-safety]
related: [GAME-DESIGN, CONTENT-BIBLE, ART-AUDIO-DIRECTION, GLOSSARY]
last_updated: 2026-12-18
---

# FEAT-001 — Bến Thuyền Nổi (Sink & Float Harbor)

## TL;DR / Outcome

A calm, playful harbor activity where children ages 4–6 predict and test whether objects float or sink, load cargo onto a clay boat, and discover that **material, shape, hollow space, and displaced volume** matter — not simply “heavy = sinks.” Voice-over/icon-led; no reading required; parent co-play prompts included.

**Status: draft — not approved for implementation. Tests are planned IDs, not implemented.**

## Context and audience

- Primary: 4–5 (pre-reader), stretch 6–7.
- Solo and parent co-play same device.
- One curiosity question: *“Vì sao có vật nổi, có vật chìm — và vì sao cùng một cục đất sét lại có thể chìm hoặc nổi?”*
- Story skin: festival harbor with friendly lantern boats; no scary water/drowning imagery.

## Scope

- Free-play and guided prediction with a small set of materials/objects.
- Clay ball vs clay boat anchor contrast; loading cargo until overload.
- Reset/pause/save local progress; voice-over Vietnamese; captions.
- Parent co-play prompt card; three-tier hints.

## Non-goals

- Full fluid dynamics/CFD, surface tension/evaporation simulation, real-world hazardous experiments.
- Online co-op, accounts, leaderboards, scoring/streaks, ads/analytics, child PII.
- Reading-heavy worksheets or formal assessment.

## Functional requirements

- **FR-001 (MUST)** — Compute float/sink state from material density, object volume/shape, displaced volume, and fluid density using the phenomenon model defined in `content.md`; anchor cases UT-SIM-001..004 MUST pass. The model MUST NOT implement “mass alone determines sinking.”
- **FR-002 (MUST)** — The child can choose/drag or tap-to-place objects into the tank, load/unload cargo on the clay boat, and reset the scene; every core interaction MUST be operable with a single finger/tap and without reading.
- **FR-003 (MUST)** — Adding cargo MUST increase displaced volume/water level and eventually sink the boat when buoyancy cannot support total weight; the cause-effect MUST be visible via water level/tilt + voice/visual feedback.
- **FR-004 (MUST)** — Pause/resume, reset, autosave local progress, and offline play MUST work without accounts/network; progress restore MUST be deterministic.
- **NFR-001 (MUST)** — Performance targets on reference devices (to be confirmed in Phase 1D / S2): 60 FPS desktop, ≥30 FPS mobile browser, initial load ≤10 s on 4G; measured by PERF-SINK-001.
- **NFR-002 (MUST)** — Accessibility: tap targets ≥2 cm equivalent; voice-over for all instructions; captions; no timed tasks/fail state; reduce-motion option; color not the only channel; no flashing >3/sec.
- **NFR-003 (MUST)** — Scientific accuracy and age appropriateness verified by a science SME and ECE reviewer; claim ledger and anchor cases signed; no “heavy = sinks” wording.
- **NFR-004 (MUST)** — Child safety/privacy: no PII, no accounts, no ads/analytics/network calls, no scary water/drowning depictions; parent co-play prompts are optional and non-coercive.
- **NFR-005 (MUST)** — Localization: Vietnamese-first text/voice/captions; English-ready keys; no hard-coded UI strings; LINT-L10N-001 checks completeness.

## Key user flow

1. Child taps/starts from map → module intro voice-over (5–8 s).
2. Free explore: place cork/wood/metal/clay ball; observe float/sink and hear one-sentence cause.
3. Guided predict: “Con đoán vật này nổi hay chìm?” → child chooses; observe; gentle explanation (no grade).
4. Clay contrast: same clay becomes ball or boat; test; load cargo; observe water level/tilt; overload sinks.
5. Parent prompt appears optionally; child can reset or move on.
6. Pause/resume/reset; progress saved locally.

## UX states

- **Loading:** friendly harbor spinner + voice-ready tap-to-start (audio unlock).
- **Play:** tank, object tray, boat/cargo, home/pause/reset always visible; current hint icon.
- **Pause:** resume, reset, audio/voice toggles, parent prompt toggle.
- **Reset:** confirm with simple visual (no scary modal); restores initial scene.
- **Complete/transfer:** short celebration + parent home-try suggestion; no score/streak.
- **Error/offline:** offline-first; no error screens unless storage unavailable → temporary-session notice.

## Data and edge cases

- Material table (density, label, visual, audio, anchor outcome) is data-driven and sourced/reviewed.
- Boat cargo mass/volume; water level; tilt; overload threshold; reset restores exact initial state.
- Rapid repeated taps/drag cancel; object overlapping tank bounds; pause during audio; save/restore mid-activity (or documented safe checkpoint).
- Locale switch mid-session keeps state; missing audio falls back to captions.

## Content and review

Learning objectives, misconceptions, claim ledger, anchor cases, simplification notes, parent prompts, and reviewer sign-off live in `content.md`.

## Safety / privacy

Link: `docs/compliance-baseline.md`. No real-world instructions that are unsafe; any home extension uses safe household objects with adult supervision and avoids small-object/water hazards.

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-001 | Given cork (density < water), when placed in tank, then it floats in equilibrium | UT-SIM-001 |
| AC-002 | Given solid clay ball (density > water), when placed, then it sinks | UT-SIM-002 |
| AC-003 | Given same clay shaped into open boat, when placed, then it floats | UT-SIM-003 |
| AC-004 | Given clay boat, when cargo exceeds buoyancy capacity, then it sinks; water level/tilt feedback shown | UT-SIM-004 |
| AC-005 | Given launch → module, when child drags/taps object into tank and resets, then state updates correctly without reading | E2E-SINK-001 |
| AC-006 | Given parent opens co-play prompt/voice-over/captions, when toggled, then prompt, Vietnamese voice, captions, reduce-motion work; screenshot baseline OK | E2E-SINK-002, VIS-SINK-001 |
| AC-007 | Given pause/resume/reload/offline, when restored, then local progress/state matches deterministic checkpoint | IT-SAVE-001 |
| AC-008 | Given reference device/browser profile, when loading/running, then performance budgets pass | PERF-SINK-001 |
| AC-009 | Given content claim ledger and anchor cases, when science SME reviews, then model/simplifications approved | MAN-SCI-001 |
| AC-010 | Given child-facing UX/safety, when ECE and child-safety reviewers review, then age appropriateness/no-fear/no-PII approved | MAN-ECE-001, MAN-SAFE-001 |
| AC-011 | Given vi-VN/English-ready locale files, when linter runs, then all visible/voice/caption keys exist and no hard-coded strings | LINT-L10N-001 |

## Open questions (blocking approval)

1. Exact reference density table and whether a hollow/solid pumpkin anchor is included — science SME to confirm.
2. Exact voice script/captions; TTS vs recorded voice.
3. Visual/interaction layout for drag vs tap-to-place on small screens.
4. Which anchor case is counted as “complete” for MVP progression (no scoring desired).
5. Reference device profiles and performance budgets (Phase 1D / S2).
6. ECE review of wording (“mật độ” vs child-friendly “chìm/nổi/rỗng/đặc”).

## Changelog

- 2026-12-18 — v1 draft created as pilot spec; no implementation yet.