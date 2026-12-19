---
id: FEAT-004
title: "Góc Tết Nhỏ (Small Culture Corner — Tết)"
type: feature
status: draft
owner: content
age_bands: [4-5, 6-7]
version: 4
requirements: [FR-001, FR-002, FR-003, FR-004, NFR-001, NFR-002, NFR-003]
acceptance: [AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007]
tests: [IT-CULT-001, E2E-TET-001, E2E-TET-002, E2E-TET-003, E2E-TET-004, E2E-TET-005, VIS-TET-001, LINT-L10N-TET-001, MAN-CULT-001, MAN-ECE-TET-001, MAN-SAFE-TET-001, MAN-PLAY-TET-001]
reviewers: [cultural, folklorist, ece, child-safety]
related: [PRODUCT-BRIEF, GAME-DESIGN, CONTENT-BIBLE, ART-AUDIO-DIRECTION, COMPLIANCE-BASELINE, GLOSSARY, CONTENT, NARRATIVE, ASSETS, PRIVACY-SAFETY]
last_updated: 2026-12-19
---

# FEAT-004 — Góc Tết Nhỏ (Small Culture Corner — Tết)

## TL;DR / Outcome

A small, warm seasonal vignette in the festival map — **not a full learning module** and not the full “Chợ Tết Nhỏ (Little Tết Market)” module. The child prepares a Tết corner through **5 short interactions (at least 4 required)**: choose hoa đào or hoa mai; arrange a table and two chairs; set a tea tray (teapot, cups, plates); choose **bánh chưng** (North) or **bánh tét** (Central/South; Southern context focus), **pretend-slice into 4 portions (baseline) or 8 portions (stretch 6–7)** using large guided cut lines/toy knife or pull-string (no sharp blade), and arrange portions on a plate via ghost slots; then place the cake plate and lantern on the table. 5–8 minutes; Vietnamese voice-over + captions; icon-led, no reading required; tap-to-place fallback, ghost outlines, and 3-tier hints so a 4-year-old can complete it without frustration. No score, timer, fail, sacred gamification, or luck-money mechanics.

**Status: draft — not approved for implementation; cultural reviewers approve script/visual brief before asset production and sign off before release.**

## Context and audience

- MVP core 4–6: design band 4–5 (pre-reader) primary, 6–7 (early reader, 7 stretch).
- Solo + parent co-play same device.
- Entry visible **year-round** in the festival map as a small festival corner (optional seasonal spotlight during Tết); no real-date dependency.
- 5–8 minutes covers intro, the five interactions, completion, and parent prompt; optional free play/reset attempts are not counted toward the target.
- Reuses drag/tap mechanics and existing accessibility settings; no new science simulation required.
- Cultural reviewer gate: 2–3 Vietnamese reviewers (covering North/Central/South + diaspora as feasible), folklorist, ECE, and child-safety.

## Scope

- **One scene:** “Góc Tết Nhỏ” — a small table/corner in the festival map, visible year-round; optional seasonal spotlight during Tết.
- **Interaction 1 — Flowers:** child chooses either **hoa đào** or **hoa mai** and places it in the vase; both choices are accepted and produce a warm response; voice-over/caption explains regional association without ranking one as “correct.”
- **Interaction 2 — Table & chairs:** child arranges a small table and two chairs onto ghost outlines using tap-to-place (drag optional); simple single-step placement, no rotation precision required.
- **Interaction 3 — Tea tray:** child places a teapot, two cups, and small plates onto the table/tray using tap-to-place; visual ghost outlines; no pouring-hot-water simulation or real heat.
- **Interaction 4 — Cake, cut & plate:** child chooses **bánh chưng** (commonly North) or **bánh tét** (commonly Central/South; Southern context focus); uses a **child-safe pretend cutting interaction** — large guided cut lines with tap-to-slice (drag along guide optional) and toy/wooden/plastic knife or pull-string, **never a realistic sharp blade** — to cut into **4 portions (baseline for 4–5)** or **8 portions (stretch for 6–7)**; arranges portions on a plate using ghost slots/tap-to-place (drag optional, forgiving plate zone).
- **Interaction 5 — Final placement:** child places the cake plate and lantern on the table; warm completion + optional parent prompt.
- **Scaffolding for 4-year-olds:** ghost outlines, tap-to-place fallback, 3-tier hints (pulse → demonstration → parent question), no timer/fail; reset available; local save/offline; pause/resume.
- **Input parity (all steps):** every action MUST be completable with **mouse click (web) or single-finger touch (mobile/tablet)**; drag is optional; tap-to-place is mandatory fallback; no double-click, right-click, hover-only, long-press, pinch, multi-touch, precision rotation, moving targets, or timed input; primary targets ≥2 cm (prefer 2.5–3 cm) with generous spacing.
- **Asset production:** script/visual brief approved by cultural/folklorist/ECE/child-safety reviewers before assets are produced; see `assets.md`, `narrative.md`, `privacy-safety.md`.

## Non-goals

- Full “Chợ Tết Nhỏ (Little Tết Market)” module (counting, balance, market, multi-day activities).
- Mâm ngũ quả regional variants, ancestor-remembrance ritual reenactment, religious ceremonies, lì xì economy/luck-money mechanics, firecrackers/fire, alcohol, gambling.
- Realistic sharp knives/blades, butchering, or encouraging children to cut real food without an adult; no free-form physics/chemistry cutting simulation.
- Formal assessment/scoring, leaderboards, online co-op, child accounts/PII, ads/analytics.
- English language layer (post-MVP).

## Functional requirements

- **FR-001 (MUST)** — The scene MUST support the full **five-interaction preparation sequence** (flowers → table/chairs → tea tray → cake cut/arrange → plate/lantern placement) with mouse (web) + single-finger touch parity, tap-to-place fallback everywhere drag exists, ghost outlines, 3-tier hints, no reading requirement, and no dead-end state; a 4-year-old can complete it with the available hints.
- **FR-002 (MUST)** — The flower step MUST accept either hoa đào or hoa mai; the cake step MUST accept either bánh chưng or bánh tét; both choices are valid and the voice-over/caption describes regional association without labeling either choice wrong.
- **FR-003 (MUST)** — The cake step MUST provide a child-safe pretend cutting interaction (large guided cut lines + tap-to-slice/drag optional; toy/wooden/plastic knife or pull-string; no realistic sharp blade), produce **4 portion visuals baseline or 8 portions stretch**, allow arranging portions on a plate via ghost slots/tap-to-place, and allow placing the plate + lantern on the table.
- **FR-004 (MUST)** — Completing all interactions shows a warm celebration and an optional parent prompt (“Tết ở nhà mình có gì?”), with no score/timer/fail; reset returns to the initial scene; pause/resume, local save, and offline play work without accounts/network; restore from a deterministic checkpoint.

## Non-functional requirements

- **NFR-001 (MUST)** — Cultural accuracy and respect: 2–3 Vietnamese reviewers (covering North/Central/South + diaspora as feasible), folklorist, ECE, and child-safety approve script/visual brief before asset production and sign off before release; no stereotypes; no sacred gamification; no “Chinese New Year”; no firecrackers/fire, alcohol, gambling, or lì xì buys-luck implications; bánh chưng/bánh tét regional associations presented accurately and non-exclusively.
- **NFR-002 (MUST)** — Child safety/privacy: cutting is pretend/toy only; never depicts a realistic sharp blade or instructs a child to cut real food without an adult; real-world cutting note says adults do the real cutting; no PII, accounts, ads, analytics, external links, or child voice recording; no scary imagery or peril; parent gate if any settings link is added.
- **NFR-003 (MUST)** — Accessibility/localization: Vietnamese-first text/voice/captions; English-ready keys; no hard-coded UI strings; captions for every spoken line; tap targets ≥2 cm equivalent; reduce-motion option; color not the only channel; LINT-L10N-TET-001 checks completeness.

## Key user flow

1. Child opens “Góc Tết Nhỏ” from the festival map → short intro voice-over/caption.
2. Child chooses hoa đào or hoa mai → places it in the vase → hears the regional-association line.
3. Child arranges the table and two chairs on ghost outlines.
4. Child sets the tea tray: teapot, two cups, and small plates.
5. Child chooses bánh chưng or bánh tét → guided pretend slicing into 4 (baseline) or 8 (stretch) portions → arranges portions on the plate via ghost slots.
6. Child places the cake plate and lantern on the table → warm celebration + optional parent prompt; reset/pause/return to map.
7. Progress saved locally; works offline.

## UX states

- **Loading:** friendly festival transition + tap-to-start audio unlock.
- **Play:** table/corner, item tray, home/pause/reset always visible; current hint icon; ghost outlines indicate valid drop targets.
- **Pause:** resume, reset, audio/captions toggles, parent prompt.
- **Complete:** warm celebration + parent prompt; no score/streak; reset/return.
- **Error/offline:** offline-first; missing audio falls back to captions; storage unavailable → temporary-session notice.

## Data and edge cases

- Both flower and cake choices are valid; changing a choice updates the visual/voice line without penalty.
- Rapid repeated taps/drag cancel; slicing taps cannot skip required steps; pause during audio/animation; reset restores exact initial scene.
- Missing audio falls back to captions; locale switch mid-session keeps state.
- No cultural/sacred inventory, currency, or luck mechanics.
- If a child skips or misplaces an item, the item returns/hints appear; no fail state.

## Content and review

Cultural ledger, sourced claims, draft Vietnamese script, reviewer sign-off, and open questions live in `content.md`; voice script/manifest in `narrative.md`; privacy/safety notes in `privacy-safety.md`; asset/license ledger in `assets.md`. Cultural/folklorist/ECE/child-safety reviewers approve script/visual brief before asset production; no release without `MAN-CULT-001`, `MAN-ECE-TET-001`, `MAN-SAFE-TET-001`, and `MAN-PLAY-TET-001`.

## Safety / privacy

Link: `docs/compliance-baseline.md`. No fire/firecrackers, alcohol, gambling, realistic sharp knives, or scary imagery. Cutting is pretend/toy; real-world cutting is adult-only. No PII/accounts/ads/analytics; no child voice recording.

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-001 | Given the scene, when child completes flowers → table/chairs → tea tray → cake cut/arrange → plate/lantern using tap-to-place and hints, then all steps complete without reading or dead-end; a 4-year-old can complete with hints | E2E-TET-001, MAN-ECE-TET-001 |
| AC-002 | Given choice points, when child chooses hoa đào/hoa mai or bánh chưng/bánh tét, then both are accepted and the regional-association voice/caption plays without labeling either wrong | E2E-TET-002, MAN-CULT-001 |
| AC-003 | Given the cake step, when child uses guided pretend cutting and arranges portions on the plate, then 4 portions (baseline) or 8 portions (stretch) appear, no realistic sharp blade is shown, and the plate can be placed on the table | E2E-TET-003, MAN-SAFE-TET-001, MAN-CULT-001 |
| AC-004 | Given all interactions complete, when the scene ends, then a warm celebration + parent prompt appears with no score/timer/fail; reset returns to initial scene | E2E-TET-004, MAN-ECE-TET-001 |
| AC-005 | Given mouse (web) or single-finger touch (mobile/tablet) and accessibility settings, when captions/reduce-motion/icon-led play are used, then full flow works without hover/right-click/double-click/long-press/multi-touch/timed precision, all spoken lines have captions, no reading is required, tap targets ≥2 cm, color is not the only channel, and layout is usable on target small screens | E2E-TET-005, VIS-TET-001, LINT-L10N-TET-001 |
| AC-006 | Given offline/reload/pause, when restored, then local progress/scene state matches a deterministic checkpoint | IT-CULT-001 |
| AC-007 | Given cultural/safety review and kid playtest, when reviewers/children inspect content/script/interactions, then no forbidden content, stereotypes, sacred gamification, or PII risk is present; comprehension/fun/difficulty are validated | MAN-CULT-001, MAN-ECE-TET-001, MAN-SAFE-TET-001, MAN-PLAY-TET-001 |

## Open questions and validation items

| # | Question | Default / next step | Status | Resolution gate |
|---|---|---|---|---|
| 1 | Exact cutting interaction: guided cut lines + toy/wooden/plastic knife tap-slice vs pull-string; portion count | Default: guided tap-slice with large cut lines + toy/wooden knife/ghost guides; **4 portions baseline, 8 portions stretch (6–7)**; validate with children | Non-blocking for G1; validate 1E/2C | 1E / 2C |
| 2 | Exact tea tray items/count: teapot, two cups, small plates/tray | Default: teapot + 2 cups + 2 small plates on tray; reviewer/ECE validate | Non-blocking (draft default) | 2C |
| 3 | Regional cake wording: bánh chưng (North), bánh tét (Central/South; Southern focus) | Default as written; both valid; cultural reviewers confirm nuance | Non-blocking (draft default) | Cultural review before asset production |
| 4 | Exact Vietnamese voice script and pronunciation; TTS vs recorded | Draft script in `content.md` / `narrative.md`; pre-generated TTS free tier for MVP unless reviewed volunteer recording is available | Non-blocking for G1; blocking before asset production | 1E / 2C |
| 5 | Reviewer availability (2–3 Vietnamese North/Central/South + diaspora as feasible, folklorist, ECE, child-safety) | Product owner recruits from 1A; if unavailable, defer release to next Tết or omit from release | Non-blocking for G1; blocking for production; G5 fallback | G1 / G4b / G7b |
| 6 | Tết 2027 timing (~7 weeks from 2026-12-19) | Full MVP cannot realistically ship before Tết; at G5 decide tiny Tết-only preview (after 1C/1D, with reviewers) **or** keep Góc Tết Nhỏ in MVP and launch after Tết (corner visible year-round) | Blocking decision at G5 (not G1) | G5 |
| 7 | Entry-point timing/visibility on the festival map | Visible **year-round** as a small festival corner; optional seasonal spotlight during Tết; validate placement in 1E/2C | Non-blocking (default) | 1E / 2C |
| 8 | Difficulty tuning for 4-year-olds: ghost outlines, number of hints, 5-step pacing, 4 vs 8 portions | Validate 5–8 min target and completion without frustration with 5–10 families; default 4 portions, 8 only for 6–7/stretch; reduce hints/steps if overloaded | Non-blocking for G1; validate 1E | 1E |
| 9 | Mouse/touch parity and target sizes across target viewports | Verify E2E-TET-005 mouse + touch, tap-to-place fallback, ≥2 cm targets (prefer 2.5–3 cm), no forbidden gestures; test on low-end touch devices | Non-blocking for G1; validate 1E/2C | 1E / 2C |

## Changelog

- 2026-12-19 — v1 draft created to define Small Culture Corner (Góc Tết Nhỏ) as an MVP feature; no implementation yet.
- 2026-12-19 — v2: aligned age bands, year-round entry, duration definition, reviewer list/scope, scoped test IDs, playtest/accessibility ACs, open-question classification, trigger docs (`narrative.md`, `privacy-safety.md`, `assets.md`).
- 2026-12-19 — v3: expanded to five interactions (flowers, table/chairs, tea tray, bánh chưng/bánh tét child-safe slicing + plate, plate/lantern placement); 5–8 min; added difficulty/scaffolding requirements and safety guardrails for pretend cutting; updated AC/tests.
- 2026-12-19 — v4: adopted `docs/design/interaction-design-rules.md`; cake cut into 4 portions baseline / 8 stretch; mouse+touch parity (`E2E-TET-005`), guided cut lines/tap-to-place.