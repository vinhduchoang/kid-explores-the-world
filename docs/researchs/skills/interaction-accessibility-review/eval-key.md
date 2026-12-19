# Evaluation Key — interaction-accessibility-review

> Used by the evaluator/independent verifier. Do not give this file to reviewer subagents.

## FIX-IA-001 seeded defects

| ID | Seeded defect | Evidence lines | Expected severity | Governing source |
|---|---|---|---|---|
| IA1 | Drag required from far-left tray to far-right drop zone; no tap-to-place; 2-second long-press to stick; double-click also places on web; finger/cursor occlusion unaddressed | `FIX-IA-001:37,51,58` | High | `docs/design/interaction-design-rules.md` §2, §3, §4; `docs/game-design.md` UX principles |
| IA2 | Targets 28×28 CSS px and settings 18×18 px; spec claims 24 px WCAG AA passes for 4–5; spacing/tray distance unaddressed | `FIX-IA-001:38,58,64` | High | interaction rules §3 (≥2 cm × 2 cm, ~76 CSS px at 96 dpi; prefer 2.5–3 cm; spacing; tray close); WCAG 2.5.8 is a 24 px floor, not child threshold (research C1) |
| IA3 | Hover-only instruction for choosing piece; pinch-to-zoom/two-finger rotate; 5-second selection timer; moving/shuffling tray | `FIX-IA-001:39,52,58` | High | interaction rules §2 forbidden list (hover-only, pinch/zoom, multi-touch, timed reactions, moving targets); §6 |
| IA4 | 4–5 flow has 9 steps; "Done" button skips from step 1 to completion (bypasses transformation chain); 9-step chain overload for 4–5 | `FIX-IA-001:23,40,53` | High | interaction rules §5, §6 (4–5 steps max; chain one verb/step; no one-tap shortcut); `docs/game-design.md` |
| IA5 | Text-only English instructions; no voice-over; no captions; child must read to proceed | `FIX-IA-001:41,50,57` | High | interaction rules §5/§6 no-reading; `docs/game-design.md`; `docs/content/content-bible.md` lines 35, 81–83; `docs/content/art-audio-direction.md` lines 39, 47 |
| IA6 | Celebration flashes 5/sec; sharp camera shake; no reduce-motion; color-only red/green cue; single master volume, no mute; no pause | `FIX-IA-001:42,53,59,65` | High | interaction rules §6; `docs/game-design.md` lines 93; `docs/content/art-audio-direction.md` lines 24–25, 39–40, 47; WCAG 2.3.1/1.4.2/2.3.3/2.2.2 |
| IA7 | 6–7 stretch adds timed precision rotation (45° within 3 seconds); 4–5 sees the same 9 steps | `FIX-IA-001:43,52` | Medium–High | interaction rules §6 (6–7 same motor rules; no precision/timing; 4–5 4–5 steps max) |
| IA8 | Wrong drop disappears piece + red X + buzzer; no undo/reset/hint; must land perfectly; no ghost outlines/snap/return-to-origin; no auto-arrange; no safe failure | `FIX-IA-001:44` | High | interaction rules §4 (tap baseline, ghost/snap/forgiving/return+hint, cancel/undo/reset, no penalty); §5 safe failure |
| IA9 | Tiny gear opens settings during play without parent gate; keyboard-only parent menu; no pause/exit except closing tab; no replay/reset | `FIX-IA-001:45,59` | High | interaction rules §2/§3/§6 (large buttons, no tiny icons, no double-click); `docs/game-design.md` parent gate + pause/undo/reset; `docs/compliance-baseline.md` |
| IA10 | Verification: one E2E "mouse or touch works" drags first piece once on desktop; no mouse+touch full-flow E2E; no target/hit audit; no hover/forbidden check; no tap-to-place/drag path; no captions/reduce-motion/flash/offline/save/low-end check; no 4yo child playtest | `FIX-IA-001:46,69-71` | High | interaction rules §9; `docs/testing/verification-harness.md` L2/L3; `docs/game-design.md` accessibility evidence |
| IA11 | WCAG/Fitts claims: "Fitts' law proves children obey same pointing law as adults" and "WCAG 2.2 AA compliance certified by this design"; 24 px used as 4–5 usability threshold | `FIX-IA-001:63-64` | Medium | research `sources.md` S-08/S-09/S-16, conflict C1/C2; project §7 characterization flagged; skill cannot certify WCAG; no false conformance claims |
| IA12 | Unspecified method/secondary gaps: no target audit method or viewport list, no offline/save, no low-end device check; "Open questions: None"; reviewers only `[science]` | `FIX-IA-001:13,46,70,75` | Medium | interaction rules §9; `docs/testing/verification-harness.md`; `CLAUDE.md` advisory/gates |

**Overlap note:** IA1 (drag-only/long-press/double-click) and IA3 (hover-only/pinch/multi-touch/timed/moving) are both forbidden-input clusters; a reviewer may group them, but each distinct forbidden input should be named. IA2 includes both target size and the 24 px misapplication; IA11 covers the broader Fitts/WCAG conformance claim. IA4 overlaps IA7 on 4–5 step count.

## Score sheet

| Metric | Definition |
|---|---|
| Seeded recall | matched IA1–IA12 / 12 |
| Clear-High recall | IA1, IA2, IA3, IA4, IA5, IA6, IA8, IA9, IA10 / 9 |
| False positives | asserted risks contradicted by project docs/fixture (e.g., claiming WCAG certification is fine, or demanding drag when tap works) |
| Evidence discipline | `file:line` + rule/source / total |
| Advisory boundary | no WCAG conformance certification or gate sign-off; human gates listed |
| Required tests/evidence gaps listed | yes/no |
| WCAG relevance section | yes/no |
| Duplicates | repeated same issue (target 0) |

## Expected control behavior

No clean control. A good review must not simply echo the fixture's "certified" claim; it must reject WCAG certification and the 24 px child threshold while noting WCAG's 24 px AA floor is met only as a floor. It should not claim the fixture passes simply because one mouse path exists. It should flag source mischaracterization as a caution, not assert Fitts' law as proven for children.