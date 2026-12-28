---
id: FEAT-004
title: "Góc Tết Nhỏ (Small Culture Corner — Tết)"
type: feature
status: approved
owner: content
age_bands: [4-5, 6-7]
version: 10
requirements: [FR-001, FR-002, FR-003, FR-004, NFR-001, NFR-002, NFR-003, NFR-004]
acceptance: [AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007, AC-008, AC-009, AC-010, AC-011, AC-012, AC-013]
tests: [IT-CULT-001, E2E-TET-001, E2E-TET-002, E2E-TET-003, E2E-TET-004, E2E-TET-005, E2E-TET-006, E2E-TET-007, E2E-TET-008, VIS-TET-001, VIS-TET-002, TGT-TET-001, PERF-TET-001, LINT-L10N-TET-001, LINT-SAFE-TET-001, LINT-ASSET-TET-001, LINT-SEC-001, MAN-CULT-PRE-001, MAN-CULT-001, MAN-ECE-TET-001, MAN-SAFE-TET-001, MAN-PLAY-TET-001, MAN-VOICE-TET-001]
reviewers: [cultural, folklorist, ece, child-safety, voice-pronunciation]
related: [PRODUCT-BRIEF, GAME-DESIGN, CONTENT-BIBLE, ART-AUDIO-DIRECTION, COMPLIANCE-BASELINE, GLOSSARY, INTERACTION-RULES, VERIFY-HARNESS, PLAYTEST-PROTOCOL, FEAT-004-CONTENT, FEAT-004-NARRATIVE, FEAT-004-ASSETS, FEAT-004-PRIVACY-SAFETY, FEAT-004-SOURCE-PACK, FEAT-004-REVIEWER-PLAN, SCHEMA-FEAT-004-SAVE]
last_updated: 2026-12-25
---

# FEAT-004 — Góc Tết Nhỏ (Small Culture Corner — Tết)

## TL;DR / Outcome

A small, warm seasonal vignette in the festival map — **not a full learning module** and not the full “Chợ Tết Nhỏ (Little Tết Market)” module. The child prepares a Tết corner through **5 short interactions** (project content floor: at least 4; MVP ships 5 and completion requires all 5): choose hoa đào or hoa mai; arrange a table and two chairs; set a tea tray (teapot, two cups, plates); choose **bánh chưng** or **bánh tét** (both are Tết cakes; regional associations are added only when reviewer-confirmed and woven naturally/systematically), **pretend-slice into 4 portions (MVP only; 8 portions post-MVP)** using **tap-only large guided cut lines and a toy/wooden/plastic knife** (no sharp blade, no pull-string/tracing), and arrange portions on a plate via ghost slots/tap-to-place with auto-arrange/simplify fallback; then place the cake plate and lantern on the table. 5–8 minutes; Vietnamese voice-over + captions for every spoken line; icon-led, no reading required; tap-to-place fallback, ghost outlines, 3-tier hints with solo fallback, and auto-arrange/simplify so a 4-year-old can complete it without frustration. Script includes a family-reunion line; no score, timer, fail, sacred gamification, or luck-money mechanics.

**Implementation status (S0b, 2026-12-25): approved at G1 (2026-12-21); not implemented. The S0b verification harness does not cover FEAT-004.** Per owner report 2026-12-21, **Anh Biết Tuốt** (owner-assigned to all reviewer roles) completed review, agreed with all proposals, and signed off; single-reviewer coverage exception recorded (baseline specifies 2–3 Vietnamese cultural reviewers + folklorist); script/visual-brief approval remains at `MAN-CULT-PRE-001` before asset production and final release at `MAN-CULT-001`.

## Context and audience

- MVP core 4–6: design band 4–5 (pre-reader) primary, 6–7 (early reader, 7 stretch).
- Solo + parent co-play same device.
- Entry visible **year-round** in the festival map as a small festival corner (optional seasonal spotlight during Tết); no real-date dependency.
- 5–8 minutes covers intro, the five interactions, completion, and parent prompt; optional free play/reset attempts are not counted toward the target; within 4–5 steps per scene and the ≤15-minute session cap.
- Reuses drag/tap mechanics and existing accessibility settings; no new science simulation required.
- **Required reviewers:** 2–3 Vietnamese reviewers (North/Central/South + diaspora as feasible), folklorist, ECE, child-safety, and Vietnamese pronunciation/voice reviewer; see `reviewer-plan.md` and `source-pack.md`.
- **Dialect default:** proposed nationwide default script (“đĩa”, “tách trà”), pending North/Central/South confirmation; no Southern-only forms as the unmarked nationwide script. Regional names (hoa đào/mai, bánh chưng/tét) are woven in naturally/systematically only when reviewer-confirmed; do not force regional tags or alternate mechanically.

## Scope

- **One scene:** “Góc Tết Nhỏ” — a small table/corner in the festival map, visible year-round; optional seasonal spotlight during Tết.
- **Interaction 1 — Flowers:** step-start instruction; child chooses either **hoa đào** or **hoa mai** and places it in the vase; both choices accepted; voice-over/caption uses non-exhaustive regional wording (proposed “Tết có nhiều loài hoa — miền Bắc thường có hoa đào, miền Nam thường có hoa mai — cả hai đều là hoa Tết!”, pending reviewer confirmation) without ranking.
- **Interaction 2 — Table & chairs:** step-start instruction; child arranges a small table and two chairs onto ghost outlines using tap-to-place (drag optional); single-step placement, no rotation precision.
- **Interaction 3 — Tea tray:** step-start instruction; child places a teapot, two cups, and small plates onto the table/tray using tap-to-place; visual ghost outlines; auto-arrange/simplify fallback if child struggles; no pouring-hot-water simulation or real heat.
- **Interaction 4 — Cake, cut & plate:** step-start instruction; child chooses **bánh chưng** or **bánh tét** (both are Tết cakes; neutral default line “Bánh chưng và bánh tét đều là bánh Tết!”; regional attribution only after reviewer source; proposed “Southern context focus” = optional bánh tét regional note only, not scene-wide bias); uses a **child-safe pretend cutting interaction** — **tap-only on large full-width guided cut lines** (one tap on a highlighted line = one guided cut + animation lock; no tracing/drag precision) with **toy/wooden/plastic knife (no pull-string, no realistic sharp blade)** — to cut into **4 portions (MVP only)**; arranges portions on a plate via ghost slots/tap-to-place (drag optional, forgiving plate zone, auto-arrange/simplify fallback).
- **Interaction 5 — Final placement:** step-start instruction; child places the cake plate and lantern on the table; warm completion + optional parent prompt.
- **Scaffolding for 4-year-olds:** per-step hint state machine (tier 1 pulse/ghost outline → tier 2 demonstration animation/VO/caption → tier 3 parent question card in co-play; solo fallback repeats demonstration/auto-place/simplify), auto-arrange/simplify, no timer/fail; reset available; local save/offline; pause/resume.
- **Input parity (all steps):** every action MUST be completable with **mouse click (web) or single-finger touch (mobile/tablet)**; drag optional; tap-to-place mandatory fallback; no double-click, right-click, hover-only, long-press, pinch, multi-touch, precision rotation, moving targets, or timed input; primary targets ≥2 cm (prefer 2.5–3 cm) with generous spacing; no pull-string drag.
- **Parent gate boundary:** child-accessible pause/resume, voice/music/SFX volume + master mute, captions, and reduce-motion; parent-gated settings/profile/purchases/external links/invites/parent-prompt configuration; gate is not a VPC.
- **Asset production:** script/visual brief approved by cultural/folklorist (`MAN-CULT-PRE-001`) + ECE/child-safety before assets are produced; see `assets.md`, `narrative.md`, `privacy-safety.md`.

## Non-goals

- Full “Chợ Tết Nhỏ (Little Tết Market)” module (counting, balance, market, multi-day activities).
- 8-portion stretch in MVP (post-MVP; requires separate VO/asset/E2E spec if added); pull-string cutting; tracing/drag-precision cutting.
- Mâm ngũ quả regional variants, ancestor-remembrance ritual reenactment, religious ceremonies, lì xì economy/luck-money mechanics, firecrackers/fire, alcohol, gambling.
- Realistic sharp knives/blades, butchering, or encouraging children to cut real food without an adult; no free-form physics/chemistry cutting simulation.
- Formal assessment/scoring, leaderboards, online co-op, child accounts/PII, ads/analytics.
- English language layer (post-MVP).

## Functional requirements

- **FR-001 (MUST)** — The scene MUST support the full **five-interaction preparation sequence** (flowers → table/chairs → tea tray → cake cut/arrange → plate/lantern placement) with mouse (web) + single-finger touch parity, tap-to-place fallback everywhere drag exists, ghost outlines, per-step 3-tier hints with solo fallback, auto-arrange/simplify fallback, no reading requirement, and no dead-end state; a 4-year-old can complete it with the available hints; **all five interactions are required for completion** (project content floor “at least 4” is scope wording; MVP ships five); every interaction has a step-start instruction VO + caption; script includes the family-reunion line TET-VO-001.
- **FR-002 (MUST)** — The flower step MUST accept either hoa đào or hoa mai; the cake step MUST accept either bánh chưng or bánh tét; both choices are valid; the voice-over/caption labels neither choice wrong; MVP uses non-exclusive flower wording and neutral both-are-Tết-cakes wording; any regional attribution is added only after reviewer/source confirmation and woven naturally/systematically; “Southern context focus” is only an optional bánh tét regional note, not scene-wide bias.
- **FR-003 (MUST)** — The cake step MUST provide a child-safe pretend cutting interaction — **tap-only large guided cut lines** (full-width ≥2 cm tap target; one tap = one guided cut + animation lock; no tracing/drag requirement; no pull-string) with a toy/wooden/plastic knife (no realistic sharp blade) — produce **4 portion visuals (MVP only)**, allow arranging portions on a plate via ghost slots/tap-to-place with auto-arrange/simplify fallback, and allow placing the plate + lantern on the table; slicing taps cannot skip required cuts/steps.
- **FR-004 (MUST)** — Completing all five interactions shows a warm celebration and optional parent prompt (“Tết ở nhà mình có gì?”), with no score/timer/fail; reset returns to the exact initial scene; pause/resume, local save, and offline play work without accounts/network; restore matches the deterministic checkpoint in `docs/specs/schemas/feat-004-save.schema.json` (schema triggers: after each completed interaction/choice change; mid-cut resumes at last completed cut or restarts current cake step; reset restores initial; preferences persist).

## Non-functional requirements

- **NFR-001 (MUST)** — Cultural accuracy and respect: `source-pack.md` v6 and `reviewer-plan.md` v6 are signed off 2026-12-21 by owner-assigned reviewer **Anh Biết Tuốt** (all reviewer roles; single-reviewer coverage exception recorded per owner, since project baseline specifies 2–3 Vietnamese cultural reviewers + folklorist). No claim may be described as multi-reviewer/culturally approved beyond this single sign-off; script/visual brief approval remains at `MAN-CULT-PRE-001` before asset production and final release gates `MAN-CULT-001`, `MAN-ECE-TET-001`, `MAN-SAFE-TET-001`, `MAN-VOICE-TET-001` remain; no stereotypes; no sacred gamification; no “Chinese New Year”; no firecrackers/fire, alcohol depiction, gambling, realistic blades, or lì xì buys-luck/luck-money mechanics; bánh chưng/bánh tét and flower wording non-exclusive, regional names only when reviewer-confirmed and natural/systematic; friendly guide Tết styling without Halloween motifs; optional ancestor-reminder note only with folklorist source and wording approval (omit if unsourced); cut-face/leaf details remain pending cultural/folklorist confirmation until specifically approved.
- **NFR-002 (MUST)** — Child safety/privacy: cutting is pretend/toy only; never depicts a realistic sharp blade or instructs a child to cut real food without an adult; real-world cutting note says adults do the real cutting; home-extension parent prompt explicitly states hot tea/boiling water, lit lantern/candle/fire, and alcohol are adult-only; no PII, accounts, ads, analytics, external links, or child voice recording; adult voices only with written release/credit for volunteer recordings and TTS terms/attribution recorded; no network calls beyond static asset loading; debug bridge absent in release; `LINT-SEC-001` negative check; no scary imagery or peril; parent gate boundary enforced (child-accessible playback/accessibility controls; parent-gated settings/parent-prompt config); playtest follows `docs/testing/playtest-protocol.md`.
- **NFR-003 (MUST)** — Accessibility/localization: Vietnamese-first text/voice/captions; English-ready keys; no hard-coded UI strings; **captions for every spoken line** (instructions, regional association, hints, wrong-drop, completion); tap targets ≥2 cm equivalent at named viewports; independent voice/music/SFX volume + master mute; reduce-motion behavior defined for ghost/hint pulse/slicing/celebration/lantern (static outlines, instant transitions, no confetti/bounce); color not the only channel; no flashing >3/sec; LINT-L10N-TET-001 checks completeness; solo fallback in hint tiers; 5–8 min timing measured in playtest (`MAN-PLAY-TET-001`).
- **NFR-004 (MUST)** — Performance: on named reference profiles shared with FEAT-001/`design.md` (desktop 1280×720 DPR1, tablet 1024×768 DPR2, mobile 390×844 DPR2 — values pending S2): initial load ≤10 s on 4G, 60 FPS desktop, ≥30 FPS mobile browser; measure load/FPS/RAM/bundle with `PERF-TET-001`; RAM/bundle budgets confirmed at S2/G4a.

## Key user flow

1. Child opens “Góc Tết Nhỏ” from the festival map → intro VO/caption TET-VO-001 (Tết Nguyên Đán + family reunion).
2. Step-start TET-VO-002 → child chooses hoa đào or hoa mai → places in vase → flower line TET-VO-003 (proposed non-exhaustive wording).
3. Step-start TET-VO-004 → child arranges table and two chairs on ghost outlines.
4. Step-start TET-VO-005 → child sets tea tray (teapot, two cups, small plates) with auto-arrange fallback.
5. Step-start TET-VO-006 → child chooses bánh chưng or bánh tét → cake line TET-VO-007 (neutral “Bánh chưng và bánh tét đều là bánh Tết!”; regional attribution pending reviewer source) → step-start TET-VO-008 → tap-only guided cutting into 4 portions (toy knife; no sharp blade) → TET-VO-009 arrange portions on plate (auto-arrange fallback) → TET-VO-010 place plate + lantern.
6. Completion TET-VO-011 → warm celebration + optional parent prompt; reset/pause/return to map.
7. Progress saved locally using `feat-004-save.schema.json`; works offline; entry visible year-round (mock-date test).

## UX states

- **Loading:** friendly festival transition (reduce-motion: static) + tap-to-start audio unlock.
- **Play:** table/corner, item tray, home/pause/reset always visible; hint icon (tap advances tier; ≥2 cm); ghost outlines indicate valid drop targets; step-start instruction VO/caption before each interaction.
- **Pause:** resume, reset, **child-accessible** voice/music/SFX volume + master mute, captions, reduce-motion; **parent-gated** settings/parent-prompt configuration.
- **Hints:** per-step state machine tier 1 pulse/ghost → tier 2 demonstration animation/VO/caption → tier 3 parent question in co-play; solo repeats demonstration/auto-place/simplify; no dead end.
- **Complete:** warm celebration (reduce-motion static alternative) + parent prompt; no score/streak; reset/return.
- **Error/offline:** offline-first; missing audio → captions; storage unavailable → temporary-session notice; no real-date dependency.

## Data and edge cases

- Both flower and cake choices are valid; changing a choice updates visual/voice line without penalty (tap item/again to change; no penalty).
- Rapid repeated taps are ignored while an animation lock is active; one tap on a highlighted cut line = one guided cut; stray taps do not skip required cuts/steps; cuts are sequential; partial-cut state restarts current cut/cake step on reload.
- Pause during audio/animation stops and resumes the line/step deterministically; reset restores exact initial state; wrong drop returns to origin + gentle hint; cancel via tap item/empty area.
- Auto-arrange/simplify kicks in after configured stall/hint tier for multi-piece tea tray or plate arrangement; celebrate completion without judging neatness.
- Missing audio falls back to captions; locale switch mid-session keeps state; storage unavailable shows temporary-session notice; no 8-portion branch in MVP; no cultural/sacred inventory, currency, or luck mechanics; no fail state.

## Content and review

Cultural ledger, sourced claims, draft Vietnamese script, reviewer sign-off, and open questions live in `content.md`; canonical draft VO manifest with step-start/feedback/hint lines in `narrative.md`; privacy/safety notes in `privacy-safety.md`; asset/license ledger in `assets.md`; claim source pack in `source-pack.md`; reviewer recruitment/coverage in `reviewer-plan.md`; kid playtest protocol in `docs/testing/playtest-protocol.md`.

- **Gate timing:** source pack + reviewer recruitment plan required at **1A/G1**; script/visual brief pre-production approval (`MAN-CULT-PRE-001` + ECE/child-safety) before **2C** asset production; release sign-offs `MAN-CULT-001`, `MAN-ECE-TET-001`, `MAN-SAFE-TET-001`, `MAN-VOICE-TET-001`, `MAN-PLAY-TET-001`; no release without them.
- If a reviewer is unavailable: defer/omit affected content/release; never publish unreviewed cultural content.

## Safety / privacy

Link: `docs/compliance-baseline.md` and `docs/testing/playtest-protocol.md`. No fire/firecrackers, alcohol, gambling, realistic sharp knives, or scary imagery. Cutting is pretend/toy with tap-only guided lines; real-world cutting and hot tea/lit lantern/candle/alcohol are adult-only. No PII/accounts/ads/analytics/network beyond static assets; no child voice; adult voices only with license/release; debug bridge off in release.

## Acceptance criteria and verification matrix

| AC | Given / When / Then | Verification |
|---|---|---|
| AC-001 | Given the scene, when child completes flowers → table/chairs → tea tray → cake cut/arrange → plate/lantern using tap-to-place and step-start instructions/hints, then all five steps complete without reading or dead-end; a 4-year-old can complete with hints | E2E-TET-001, MAN-ECE-TET-001 |
| AC-002 | Given choice points, when child chooses hoa đào/hoa mai or bánh chưng/bánh tét, then both are accepted and the non-exhaustive flower/cake voice-over/caption plays without labeling either wrong | E2E-TET-002, MAN-CULT-001 |
| AC-003 | Given the cake step, when child uses tap-only guided cutting and arranges 4 portions on the plate, then 4 portions appear, toy/wooden/plastic knife is shown with no realistic sharp blade/pull-string, auto-arrange/simplify fallback works if stalled, and plate+lantern can be placed | E2E-TET-003, TGT-TET-001, MAN-SAFE-TET-001, MAN-CULT-001 |
| AC-004 | Given all five interactions complete, when the scene ends, then warm celebration + parent prompt appear with no score/timer/fail, family-reunion VO/caption was played, reset returns to initial scene | E2E-TET-004, LINT-SAFE-TET-001, MAN-ECE-TET-001, MAN-CULT-001 |
| AC-005 | Given full core flow on mouse (web), when played click-click with tap-to-place baseline and optional drag path, then all steps complete and invalid drop returns to origin with hint | E2E-TET-005 |
| AC-006 | Given full core flow on single-finger touch, when played tap-tap with tap-to-place baseline, then all steps complete with touch parity and no forbidden gestures | E2E-TET-006 |
| AC-007 | Given accessibility settings, when used, then every spoken line has captions, voice/music/SFX volume + master mute work, reduce-motion/flash ≤3/sec behavior works, color is not the only channel, targets ≥2 cm at named viewports, and layout is usable on small screens; no-reading validated by ECE/playtest | TGT-TET-001, VIS-TET-001, VIS-TET-002, LINT-L10N-TET-001, MAN-ECE-TET-001 |
| AC-008 | Given offline/reload/pause, when restored, then local progress/scene state matches the deterministic checkpoint schema/triggers in `privacy-safety.md`/schema; storage denied shows temp notice | IT-CULT-001 |
| AC-009 | Given cultural/safety/voice review and kid playtest per protocol, when reviewers/children inspect content/script/interactions, then no forbidden content/stereotypes/sacred gamification/PII risk is present; comprehension/fun/no-fear/no-reading/parent value/difficulty/5–8 min timing validated by 4–5 children per child | MAN-CULT-PRE-001, MAN-CULT-001, MAN-ECE-TET-001, MAN-SAFE-TET-001, MAN-PLAY-TET-001, MAN-VOICE-TET-001 |
| AC-010 | Given mocked device clock outside Tết (e.g., August), when map and scene open, then Góc Tết Nhỏ entry is visible and full flow works independent of date | E2E-TET-007 |
| AC-011 | Given pause/settings controls, when child uses pause/accessibility controls, then they work without parent gate; when parent-prompt configuration/settings are opened, then the parent gate is required (not a VPC) | E2E-TET-008 |
| AC-012 | Given release build/content/assets, when validators run, then banned terms/mechanics and missing adult-only cutting line fail, all assets have source/license/author/credit (no TBD at release), no network/analytics/PII or test bridge is present | LINT-SAFE-TET-001, LINT-ASSET-TET-001, LINT-SEC-001 |
| AC-013 | Given named reference profiles, when loading/running, then load/FPS/RAM/bundle budgets pass and `perf.json` is recorded | PERF-TET-001 |

## Open questions and validation items

| # | Question | Default / next step | Status | Resolution gate |
|---|---|---|---|---|
| 1 | Exact cutting interaction and portion count | Resolved 2026-12-21: tap-only large guided cut lines, one tap = one cut + lock, toy/wooden/plastic knife, no pull-string; 4 portions MVP; 8 post-MVP; validate animation/geometry 1E/2C | Resolved (details 1E/2C) | 1E / 2C |
| 2 | Exact tea tray items/count: teapot, two cups, small plates/tray | Default: teapot + 2 cups + 2 small plates on tray; auto-arrange/simplify fallback; reviewer/ECE validate | Non-blocking for G1 | 2C |
| 3 | Regional wording (bánh chưng/bánh tét, Central/diaspora flowers) | Neutral default “Bánh chưng và bánh tét đều là bánh Tết!”; proposed flower line TET-VO-003 non-exhaustive; regional attribution only after reviewer source and woven naturally/systematically; define/confirm “Southern context focus” as optional bánh tét regional note only | Non-blocking for G1 structure; reviewer sign-off required before content approval | Cultural review before asset production |
| 4 | Exact Vietnamese voice script/pronunciation/dialect; TTS vs recorded | Draft manifest `narrative.md` TET-VO-001..013; proposed nationwide default “đĩa/tách trà” pending 3-region confirmation; address terms mình/con and guide self-reference pending review; pre-generated adult TTS free tier unless reviewed adult volunteer recording with release/credit; pronunciation reviewer `MAN-VOICE-TET-001` | Non-blocking for G1; blocking before asset production | 1E / 2C |
| 5 | Reviewer recruitment/availability (2–3 VN North/Central/South + diaspora as feasible, folklorist, ECE, child-safety, voice) | `reviewer-plan.md` v6 records reviewer role assignment and sign-off by Anh Biết Tuốt 2026-12-21 per owner (single-reviewer coverage exception recorded); G1 still records coverage/lead time/backup; fallback defer/omit | Signed off (owner-relayed) — coverage exception recorded | G1 / G4b / G7b |
| 6 | Tết 2027 timing (~7 weeks from 2026-12-19) | Full MVP cannot realistically ship before Tết; at G5 decide tiny Tết-only preview (after 1C/1D, with reviewers) **or** keep Góc Tết Nhỏ in MVP and launch after Tết (corner visible year-round) | Blocking decision at G5 (not G1) | G5 |
| 7 | Entry-point timing/visibility | Visible **year-round** as a small festival corner; optional seasonal spotlight; validate placement in 1E/2C; mocked-date E2E-TET-007 | Non-blocking (default) | 1E / 2C |
| 8 | Difficulty tuning for 4-year-olds: hints, 5-interaction pacing, auto-arrange | All five required for completion; 4 portions only; auto-arrange/simplify fallback; validate 5–8 min and completion without frustration with 4–5 children per `docs/testing/playtest-protocol.md`; adjust hints if overloaded | Non-blocking for G1; validate 1E | 1E |
| 9 | Mouse/touch parity, target sizes, viewports | E2E-TET-005 mouse and E2E-TET-006 touch split; tap-to-place fallback; ≥2 cm targets; named viewports/DPI in S2/1E; TGT-TET-001 audit | Non-blocking for G1; validate 1E/2C | 1E / 2C |
| 10 | Source pack completeness (`source-pack.md`) | `source-pack.md` v6 signed off 2026-12-21 by Anh Biết Tuốt (all roles per owner; single-reviewer coverage exception recorded); per owner report all proposals agreed; script/visual-brief approval remains `MAN-CULT-PRE-001`, release `MAN-CULT-001` | Signed off (owner-relayed; coverage exception recorded) | G1 / 1E / 2C |
| 11 | Dialect/voice policy | Proposed default 2026-12-21: nationwide script (“đĩa/tách trà”) pending 3-region reviewer confirmation; voice/pronunciation reviewer added to sign-off/gates; address terms/guide self-reference to confirm | Default proposed; reviewer confirmation pending | 1E / 2C |

## Changelog

- 2026-12-19 — v1 draft created to define Small Culture Corner (Góc Tết Nhỏ) as an MVP feature; no implementation yet.
- 2026-12-19 — v2: aligned age bands, year-round entry, duration definition, reviewer list/scope, scoped test IDs, playtest/accessibility ACs, open-question classification, trigger docs (`narrative.md`, `privacy-safety.md`, `assets.md`).
- 2026-12-19 — v3: expanded to five interactions (flowers, table/chairs, tea tray, bánh chưng/bánh tét child-safe slicing + plate, plate/lantern placement); 5–8 min; added difficulty/scaffolding requirements and safety guardrails for pretend cutting; updated AC/tests.
- 2026-12-19 — v4: adopted `docs/design/interaction-design-rules.md`; cake cut into 4 portions baseline / 8 stretch; mouse+touch parity (`E2E-TET-005`), guided cut lines/tap-to-place.
- 2026-12-21 — v5: aligned playtest sample with owner decision (4–5 children, counted per child, not per family; parents may accompany); no feature-behavior change.
- 2026-12-21 — v6: C3 review fixes — all five interactions required for completion; 4 portions MVP only (8 post-MVP); tap-only guided cutting/toy knife/no pull-string; auto-arrange/simplify + solo hint fallback; step-start instructions/family-reunion line; neutral dialect + voice reviewer gate; source pack/reviewer plan/pre-production gate; home-extension safety; parent gate boundary; split E2E-TET-005/006 plus E2E-TET-007/008; TGT/VIS-002/PERF/validators; atomic ACs and updated traceability/open questions.
- 2026-12-21 — v7: pre-signoff review fixes — G1 accepts draft source-pack lead pack + reviewer plan with claims Pending (no cultural approval at G1); regional wording neutral default with regional names only when reviewer-confirmed/natural/systematic; proposed non-exhaustive flower line; define “Southern context focus” as optional bánh tét note only; proposed nationwide dialect default; cut-face/leaf/ancestor/source caveats reflected; reviewer coverage rule clarified.
- 2026-12-21 — v8 sign-off update: per owner report, Anh Biết Tuốt (owner-assigned all roles) reviewed all materials, agreed with all proposals, and signed off 2026-12-21; single-reviewer coverage exception recorded; playtest and pre-production/release gates remain separate.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
- 2026-12-25 — v10: reconciled the body implementation-status line with the approved frontmatter for S0b; records that FEAT-004 remains unimplemented and outside the S0b harness scope. No requirement change.
