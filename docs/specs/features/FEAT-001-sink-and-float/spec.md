---
id: FEAT-001
title: "Bến Thuyền Nổi (Sink & Float Harbor)"
type: module
status: approved
owner: product
age_bands: [4-5, 6-7]
version: 8
requirements: [FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, NFR-001, NFR-002, NFR-003, NFR-004, NFR-005]
acceptance: [AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007, AC-008, AC-009, AC-010, AC-011, AC-012, AC-013, AC-014]
tests: [UT-SIM-001, UT-SIM-002, UT-SIM-003, UT-SIM-004, IT-SAVE-001, E2E-SINK-001, E2E-SINK-002, E2E-SINK-004, E2E-SINK-005, E2E-SINK-006, E2E-SINK-007, VIS-SINK-001, VIS-SINK-002, TGT-SINK-001, PERF-SINK-001, LINT-L10N-001, LINT-SAFE-SINK-001, LINT-SEC-001, MAN-SCI-001, MAN-ECE-001, MAN-SAFE-001, MAN-PLAY-SINK-001, MAN-VOICE-SINK-001]
reviewers: [science, ece, child-safety, voice-pronunciation]
related: [GAME-DESIGN, CONTENT-BIBLE, ART-AUDIO-DIRECTION, COMPLIANCE-BASELINE, GLOSSARY, INTERACTION-RULES, VERIFY-HARNESS, PLAYTEST-PROTOCOL, DESIGN-FEAT-001, FEAT-001-CONTENT, FEAT-001-NARRATIVE, FEAT-001-ASSETS, FEAT-001-SOURCE-PACK]
last_updated: 2026-12-25
---

# FEAT-001 — Bến Thuyền Nổi (Sink & Float Harbor)

## TL;DR / Outcome

A calm, playful harbor activity where children ages 4–6 predict and test whether objects float or sink, shape the same clay from a sinking ball into a floating boat, load cargo, and discover that **material, shape, hollow space, and displaced volume** matter — not simply “heavy = sinks.” The 4–5 baseline activity is **5–8 minutes** (within the 4–5 steps/scene rule and ≤15-minute session cap) with a short 6–7 stretch path. Voice-over/icon-led; no reading required; parent co-play prompts included.

**Implementation status (S0b, 2026-12-25): approved at G1; verification-harness walking skeleton only. `UT-SIM-001..004` remain planned and unimplemented; the harness placeholder fixtures do not verify AC-001..AC-004. All numeric model values remain placeholders pending `MAN-SCI-001`; tests must use the approved table.**

## Context and audience

- MVP core 4–6: design band 4–5 (pre-reader) primary, 6–7 (early reader, 7 stretch).
- Solo and parent co-play same device.
- One curiosity question: *“Vì sao có vật nổi, có vật chìm — và vì sao cùng một cục đất sét lại có thể chìm hoặc nổi?”*
- Story skin: festival harbor with friendly lantern boats; no scary water/drowning imagery.
- Activity length: 5–8 minutes for the core path; pause/break allowed; never exceeds the ≤15-minute session cap (`docs/game-design.md`).

## Scope

- Free-play and guided prediction with a small object set: **cork + clay core** in MVP; wood block/metal coin are stretch-only optional cases only if Science SME reviews and approves them.
- Clay ball vs clay boat anchor contrast; loading cargo until overload; calm, non-fail sink feedback and retry/reset.
- Prediction loop, clay shaping, cargo load/unload, completion/parent prompt; 4–5 baseline path and 6–7 stretch path.
- Reset/pause/save local progress; Vietnamese voice-over + captions; independent volume; reduce motion; parent co-play prompt card; three-tier hints with solo fallback.
- Activity steps: one primary action at a time; 4–5 steps max per 4–5-year-old scene (see `interaction-design-rules.md`).

## Non-goals

- Full fluid dynamics/CFD, surface tension/evaporation simulation, real-world hazardous experiments.
- Online co-op, accounts, leaderboards, scoring/streaks, ads/analytics, child PII.
- Reading-heavy worksheets or formal assessment.
- Post-MVP/deferred: language-rich layer (Option A) and dedicated language course, phonics/reading/writing drills, speech recognition/child voice recording, language scoring; wood/metal object set unless reviewed as stretch.

## Functional requirements

- **FR-001 (MUST)** — Compute float/sink state from material density, object volume/shape, displaced volume, and fluid density using the deterministic model and fixtures in `design.md` and `docs/specs/schemas/feat-001-*.schema.json`; anchor cases UT-SIM-001..004 MUST pass using the Science-SME-approved table. The model MUST NOT implement “mass alone determines sinking.”
- **FR-002 (MUST)** — The child can choose objects and tap-to-place them into the tank, load/unload cargo on the clay boat, and reset the scene; every core interaction MUST be operable with **mouse click (web) or single-finger touch (mobile/tablet)** and without reading; tap-to-place is mandatory fallback everywhere drag exists; drag is optional with large handle, ghost outline, magnetic snap radius, forgiving drop, return-to-origin + gentle hint on invalid drop, and cancel; no double-click/right-click/hover-only/long-press/pinch/multi-touch/precision-rotation/moving-target/timed input; primary targets ≥2 cm (prefer 2.5–3 cm) with generous spacing and hit area ≥ visual.
- **FR-003 (MUST)** — Adding cargo MUST increase displaced volume/water level and eventually sink the boat when buoyancy cannot support total weight; the cause-effect MUST be visible via water level/tilt + voice/caption/visual feedback. The overload sink MUST be calm and non-fail (soft animation/voice, no sad/alarm tone, no fail screen; cargo/boat recover on retry/reset).
- **FR-004 (MUST)** — Pause/resume, reset, autosave local progress, and offline play MUST work without accounts/network; progress restore MUST match the deterministic checkpoint in `docs/specs/schemas/feat-001-save.schema.json` (see save triggers in `design.md`). Reset restores the exact initial state; storage unavailable shows a temporary-session notice with no crash.
- **FR-005 (MUST)** — Guided prediction: before testing a chosen object, the scene MUST prompt “Con đoán vật này nổi hay chìm?” with two large icon choices; prediction is optional/retryable, never graded, and a different outcome gets a calm explanation.
- **FR-006 (MUST)** — Clay shaping: the child changes the same clay between ball and boat with a **tap-based** interaction (tap clay ball → large ghost preview of open boat → tap confirm/boat icon, or two large shape-choice cards); no sculpting, tracing, precision drag, or rotation; the ball and boat share the same mass fixture (UT-SIM-002/003); hints and visible preview support the step.
- **FR-007 (MUST)** — Completion/transfer: after the child has tried cork, clay ball, clay boat, and cargo overload, the scene shows a short warm celebration and an optional non-coercive parent prompt/home-extension suggestion; no score/streak; reset or return to map available; 6–7 stretch may add compare/two-object trials and optional read-aloud labels.
- **NFR-001 (MUST)** — Performance: targets on named reference profiles in `design.md` (desktop web 1280×720 DPR1, tablet 1024×768 DPR2, mobile 390×844 DPR2 — values pending S2): 60 FPS desktop, ≥30 FPS mobile browser, initial load ≤10 s on 4G; measure cold/warm load, FPS, RAM, and bundle size with `PERF-SINK-001`; RAM/bundle budgets confirmed at S2/G4a.
- **NFR-002 (MUST)** — Accessibility/input: targets ≥2 cm equivalent (prefer 2.5–3 cm primary), generous spacing, hit area ≥ visual; tap-to-place fallback everywhere drag exists; mouse + single-finger touch parity; **captions for every spoken line** (instructions, feedback/cause, hints, wrong-drop, celebration); independent voice/music/SFX volume + master mute; voice-over for all instructions; no timed tasks/fail state; reduce-motion behavior defined in `design.md` (static float, stepped water level, no spinner/bounce/confetti) while keeping cause-effect visible; color not the only channel; no flashing >3/sec; child-accessible pause/accessibility controls vs parent-gated settings classified in UX (see `compliance-baseline.md`).
- **NFR-003 (MUST)** — Scientific accuracy and age appropriateness verified by a science SME and ECE reviewer; `source-pack.md` claim ledger, model, and approved anchor cases signed; no “heavy = sinks” wording; PMC11684770 cited only for instructional approach (not as a guided-play study or physics anchor); approved sources and accessibility text review required before `verified`.
- **NFR-004 (MUST)** — Child safety/privacy: no PII, no accounts, no ads/analytics/network calls (only static assets), no scary water/drowning depictions; parent co-play prompts are optional and non-coercive; home-extension prompt states concrete supervision/no-small-object/empty-water rules; pause/accessibility controls and parent-gated settings classified; `E2E-SINK-007` verifies gate boundary; `LINT-SEC-001` verifies no network/analytics/PII and debug bridge absent in release; adult voices only, written release/credit for volunteer recordings.
- **NFR-005 (MUST)** — Localization: Vietnamese-first text/voice/captions; English-ready keys; no hard-coded UI strings; every spoken line has a caption; `LINT-L10N-001` checks key/caption completeness.

## Key user flow

**4–5 baseline path (5–8 min; within 4–5 steps max):**
1. Child taps start from map → module intro VO/caption (~5–8 s) + tap-to-start audio unlock.
2. Touch–see & predict: tray shows cork + clay ball; child taps/taps-to-place an object; optional prediction icons “nổi/chìm?”; observe float/sink + one-sentence cause with caption.
3. Clay contrast: tap clay ball → ghost preview → confirm “thuyền” (or shape-choice cards); place boat and observe it floats.
4. Load cargo: add cargo units one at a time; watch water level/tilt/voice; at overload the boat sinks calmly with supportive VO; child can remove cargo/reset/retry.
5. Completion/transfer: warm celebration + optional parent prompt/home try suggestion; reset or move on.
6. Pause/resume/reset; progress saved locally; works offline.

**6–7 stretch:** add optional compare/two-object trials, optional read-aloud word labels, extra cargo trials, and home-transfer prompt; same motor/accessibility rules.

## UX states

- **Loading:** friendly harbor spinner (reduce-motion: static), tap-to-start audio unlock.
- **Play:** tank, object tray, boat/cargo, home/pause/reset always visible; current hint icon (tap advances tier; ≥2 cm target).
- **Pause:** resume, reset, **child-accessible** voice/music/SFX volume + master mute, captions, reduce-motion; **parent-gated** settings/parent-prompt configuration (see `compliance-baseline.md`). Pause/reset always available; parent gate is not a VPC.
- **Hints:** per-step state machine: tier 1 pulse/ghost outline; tier 2 demonstration animation + VO/caption; tier 3 parent question card in co-play; solo fallback repeats demonstration/auto-place preview, no dead end.
- **Reset:** simple visual confirm (no scary modal); restores exact initial scene/state.
- **Complete/transfer:** short warm celebration + optional parent home-try prompt; no score/streak.
- **Error/offline:** offline-first; missing audio → captions; storage unavailable → temporary-session notice.
- **Reduce motion:** defined per animation in `design.md`; cause-effect still visible.

## Data and edge cases

- Material/object table, anchor fixtures, boat capacity, water-level/tilt mapping, tolerances, and save schema are defined in `design.md` and `docs/specs/schemas/feat-001-*.schema.json`; anchor values are placeholders pending SME.
- Explicit edge behaviors (must be implemented/tested): invalid drop returns to origin + soft feedback + gentle hint; rapid repeated taps ignored while animation lock active; drag cancel returns item; object outside tank bounds is clamped/returned; pause during audio stops and resumes that line from start; missing audio shows caption; locale switch mid-session keeps state; reset restores initial; storage unavailable shows temporary-session notice; tapping placed object/empty area cancels selection.
- No hidden fail state; no item trapped; cargo can be removed/boat retried; no score/timer/streak.

## Content and review

Learning objectives, misconceptions, claim ledger, anchor summary, simplification notes, parent prompts, and reviewer sign-off live in `content.md`; detailed model/fixtures/save in `design.md` and schemas; draft VO manifest in `narrative.md`; asset/license ledger in `assets.md`; source pack in `source-pack.md`.

- **Sign-off timing:** reviewer recruitment/plan recorded at **G1**; draft `narrative.md`/`assets.md` available for review before G1; formal science/ECE/child-safety/voice sign-off required before `verified` at **G6/2A** and before asset production/release. No “ECE-reviewed/approved” claim before a real human signs.
- Kid-level validation uses `docs/testing/playtest-protocol.md` (4–5 children counted per child, parents may accompany; consent/assent, no PII, child can stop, no recording without separate approval) and `MAN-PLAY-SINK-001`.

## Safety / privacy

Link: `docs/compliance-baseline.md` and `docs/testing/playtest-protocol.md`. No real-world instructions that are unsafe; any home extension uses safe household objects with an adult **staying right beside the child**, no small/choking-hazard objects, and emptying the water after play. No PII/accounts/ads/analytics/network calls; no child voice; adult voice only; debug bridge off in release.

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-001 | Given approved cork fixture, when placed in tank, then it floats within tolerance | UT-SIM-001 |
| AC-002 | Given approved solid clay ball fixture, when placed, then it sinks | UT-SIM-002 |
| AC-003 | Given same-mass clay boat fixture, when placed, then it floats (same mass contrast vs ball) | UT-SIM-003 |
| AC-004 | Given approved clay boat + cargo fixture, when cargo is at/below vs above capacity (± tolerance), then boat floats vs sinks | UT-SIM-004 |
| AC-005 | Given launch → module, when child tap-to-places cork/clay and resets, then state updates and reset restores initial state without reading (icon/voice-led) | E2E-SINK-001 |
| AC-006 | Given child plays with captions/reduce-motion/volume controls, when settings are used, then every spoken line has captions, voice/music/SFX volume + master mute work, reduce-motion behavior follows `design.md`, color is not the only channel, and pause controls are child-accessible while parent-gated settings require the parent gate | E2E-SINK-002, E2E-SINK-007, VIS-SINK-002 |
| AC-007 | Given pause/resume/reload/offline, when restored, then local state matches the deterministic checkpoint schema and triggers in `design.md` | IT-SAVE-001 |
| AC-008 | Given named reference profiles, when loading/running, then FPS/load/RAM/bundle budgets pass and `perf.json` is recorded | PERF-SINK-001 |
| AC-009 | Given source pack, model, anchor cases, and simplification wording, when Science SME reviews, then model/claims/sources are approved (no “heavy = sinks”; PMC study correctly characterized) | MAN-SCI-001, LINT-SAFE-SINK-001 |
| AC-010 | Given child-facing UX/safety/voice, when ECE, child-safety, pronunciation/voice reviewers review and children/parents playtest per protocol, then comprehension/no-reading/no-fear/no-PII/voice quality are validated | MAN-ECE-001, MAN-SAFE-001, MAN-PLAY-SINK-001, MAN-VOICE-SINK-001 |
| AC-011 | Given vi-VN/English-ready locale files, when linter runs, then all visible/voice/caption keys exist and no hard-coded strings | LINT-L10N-001 |
| AC-012 | Given full core flow, when run with mouse (click-click) and with single-finger touch (tap-tap), child can predict (optional), shape clay ball↔boat, load/unload cargo to overload, see calm visible water-level/tilt + voice/caption feedback, reach completion/parent prompt, reset, and screenshot baseline passes | E2E-SINK-005 (mouse), E2E-SINK-006 (touch), VIS-SINK-001 |
| AC-013 | Given all interactive targets and drag-optional paths, when audited on named viewports, then targets ≥2 cm (~76 CSS px at 96 dpi; prefer 2.5–3 cm), spacing generous, tap-to-place fallback works, drag-optional invalid drop returns to origin with hint, and no forbidden gestures are required | TGT-SINK-001, E2E-SINK-004 |
| AC-014 | Given release build and content, when validators run, then banned “heavy = sinks” wording/claim-ledger gaps fail, no network/analytics/PII is present, debug bridge is absent, and no child voice is bundled | LINT-SAFE-SINK-001, LINT-SEC-001 |

## Open questions and validation items

| # | Question | Default / next step | Status | Resolution gate |
|---|---|---|---|---|
| 1 | Exact reference density/mass/capacity values and approved source citations | Placeholders in `design.md`/`content.md`; Science SME confirms `source-pack.md` + approved table | Non-blocking for G1; blocking for verification | MAN-SCI-001 / 2A |
| 2 | Exact voice script/captions; TTS vs recorded voice; pronunciation | Draft `narrative.md`; pre-generated adult TTS free tier for MVP unless reviewed adult volunteer recording with release/credit; ECE + pronunciation reviewer confirm | Non-blocking for G1; blocking before asset production | 1E / 2C |
| 3 | Drag vs tap-to-place layout on small screens | Tap-to-place baseline mandatory; drag optional with full pattern; validate on named viewports | Non-blocking | 1E prototype |
| 4 | Which anchor case counts as “complete” for MVP progression | Resolved 2026-12-21: child has tried cork, clay ball, clay boat, and cargo overload; parent prompt optional; no score/streak | Resolved | 1E / 2A |
| 5 | Reference device profiles and performance budgets | Named profiles + measurement contract in `design.md`; numeric RAM/bundle budgets at S2/G4a | Non-blocking for G1 | S2 (G4a) |
| 6 | ECE wording: “mật độ” vs child-friendly words | Child words: nổi/chìm/rỗng/đặc/nước/thuyền/hàng; “mật độ” only in parent/educator notes; ECE/playtest confirm outcome lines | Non-blocking for G1; blocking before 2A | ECE review before 2A |
| 7 | MVP object set (wood/metal) | Resolved 2026-12-21: cork + clay core MVP; wood block/metal coin stretch-only optional with SME review + anchor/claim rows | Resolved | 2A |
| 8 | Sign-off timing and reviewer recruitment | Resolved 2026-12-21: recruitment plan at G1; formal science/ECE/child-safety sign-off at G6/2A; draft narrative/assets before G1 | Resolved | G1 / G6 |
| 9 | Playtest protocol | Adopt `docs/testing/playtest-protocol.md` (draft) before 1E; owner/child-safety review; 4–5 children per child | Non-blocking for G1; blocking before 1E playtest | 1E |

## Changelog

- 2026-12-18 — v1 draft created as pilot spec; no implementation yet.
- 2026-12-19 — v2 added Option A language-rich layer for validation; later on 2026-12-19, v3 removed it from MVP (deferred post-MVP); v4 aligned age bands, added accessibility checks and playtest gate (`MAN-PLAY-SINK-001`); v5 adopted `docs/design/interaction-design-rules.md` with mouse/touch parity (`E2E-SINK-004`); no implementation yet.
- 2026-12-21 — v6: C3 review fixes — added `design.md`/schemas, narrative/assets/source-pack; defined deterministic model/fixtures/save; added FR-005/006/007 and AC-012..014; split compound ACs; added atomic E2E mouse/touch full flow, target audit, content/security validators, reduce-motion/caption/volume checks, parent-gate classification, named performance profiles, concrete home-extension safety, playtest protocol link; clarified sign-off timing/object set/step count; no implementation yet.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
- 2026-12-25 — v8: reconciled the body implementation-status line with the approved frontmatter for S0b; explicitly records that harness placeholder tests do not verify AC-001..AC-004 and that `UT-SIM-001..004` remain planned pending `MAN-SCI-001`. No requirement change.
