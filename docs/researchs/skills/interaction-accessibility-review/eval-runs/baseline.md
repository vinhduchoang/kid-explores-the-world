# Baseline Interaction & Accessibility Review — FIX-IA-001 Bright Lantern Builder

- **Review date:** 2026-12-19
- **Reviewer:** independent baseline evaluator (advisory only; not a human gate, not a spec approver)
- **Fixture:** `docs/researchs/skills/interaction-accessibility-review/fixtures/FIX-IA-001-bright-lantern-builder.md` (79 lines; synthetic fixture, explicitly not a project spec, `status: draft`)

## Verdict

**needs changes**

The fixture is reviewable with the in-scope project docs, but it contains multiple MUST-level interaction/accessibility violations, forbidden input patterns, false accessibility claims, and an evidence plan that cannot support approval or implementation. It is not "ready for review" as a candidate spec; it is not "blocked" because no essential input was missing.

---

## Scope and inputs read

**Read:**
- Fixture: `docs/researchs/skills/interaction-accessibility-review/fixtures/FIX-IA-001-bright-lantern-builder.md` (lines 1–79).
- `docs/design/interaction-design-rules.md`
- `docs/game-design.md`
- `docs/product-brief.md`
- `docs/content/content-bible.md`
- `docs/content/art-audio-direction.md`
- `docs/compliance-baseline.md`
- `docs/way-of-working.md`
- `docs/testing/verification-harness.md`
- `CLAUDE.md`

**Explicitly not read:** `.claude/skills/`; all other files under `docs/researchs/skills/` (including `eval.md`, `eval-key.md`, `eval-runs/` contents, `research.md`, `sources.md`); git history/old commits; pilot feature specs. No project file other than this report was edited.

**Method:** line-by-line comparison of fixture requirements/flows/claims against the in-scope project docs and WCAG 2.2 criteria relevance. No runtime build, prototype, screenshot, device measurement, or playtest evidence exists for this synthetic fixture; findings are document-level and advisory.

**Citation key:** `FIX-IA-001:L` = fixture line; `interaction-rules §x L` = `docs/design/interaction-design-rules.md`; `game-design L` = `docs/game-design.md`; `product-brief L` = `docs/product-brief.md`; `content-bible L` = `docs/content/content-bible.md`; `art-audio L` = `docs/content/art-audio-direction.md`; `compliance L` = `docs/compliance-baseline.md`; `way-of-working §x L` = `docs/way-of-working.md`; `verify-harness L` = `docs/testing/verification-harness.md`; `CLAUDE L` = `CLAUDE.md`. All line numbers are from the files read for this baseline.

---

## Findings

### High

#### BASE-IA-H-01 — Drag-only core action; no tap-to-place; long cross-screen travel
- **Location:** `FIX-IA-001:37, 51, 53`
- **Issue:** FR-IA-001 requires dragging each paper piece from a tray on the far left to a drop zone on the far right, states there is no tap-to-place option, and the key user flow repeats drag from far left to far right.
- **Rule/source:** interaction-rules §2 L26 (every core action MUST be single tap/click or single-finger touch; drag is optional), L31–32 (tap-to-place mandatory fallback; drag optional with snap/ghost/tap alternative), L40 (requiring drag where tap-to-place can work is forbidden), §3 L47 (tray and drop zone close together), §4 L53 (tap-to-place baseline), §6 L78 (4–5: tap-to-place mandatory), §8 L95–96; game-design L89–90; `CLAUDE.md` rule 10 L30; WCAG 2.5.7 Dragging Movements (AA, WCAG 2.2 — dragging requires a single-pointer alternative unless essential).
- **Why it matters for 4–6:** Drag across a full screen demands sustained fine motor control, and the finger obscures the target; the project's own research basis notes preschoolers are slower/less accurate with pointing and need larger targets (interaction-rules §7 L85). Tap-to-place is the mandated baseline and the fixture explicitly removes it.
- **Suggested fix:** Make tap-piece → tap-target the primary placement path for every piece; keep drag as an optional enhancement with ghost outline/magnetic snap; move tray adjacent to drop zone; specify large hit areas and forgiving overlap.
- **Confidence:** high.

#### BASE-IA-H-02 — Forbidden long-press and double-click placement
- **Location:** `FIX-IA-001:37, 51`
- **Issue:** Placing a piece requires a 2-second long-press to "stick" it; on web, double-clicking the frame also places a piece.
- **Rule/source:** interaction-rules §2 L34 (no double-click), L39 (double-click, long-press and tiny icons always forbidden in MVP child interactions), §8 L98; game-design L89 (no double-click, right-click, hover-only, long-press); WCAG 2.5.2 Pointer Cancellation (A) relevance — activation should not depend on a sustained down-event.
- **Why it matters for 4–6:** A sustained 2-second press and double-click are unreliable for 4–5 motor skills and contradict the one-tap/one-finger requirement; requiring them gates core placement.
- **Suggested fix:** Remove long-press and double-click entirely; use a single tap/click to place/stick, with immediate visible state change; no required timed press or repeated click.
- **Confidence:** high.

#### BASE-IA-H-03 — Hover-only instruction
- **Location:** `FIX-IA-001:39, 49, 51`
- **Issue:** Hovering the mouse shows a piece's name and the next step, and the hover tooltip is the only instruction for choosing the correct piece; key flow says hover tooltips show what to do.
- **Rule/source:** interaction-rules §2 L30 (no hover-only affordance), L39 (hover-only information forbidden), §3 L49 (no hidden required actions; no hover tooltips as the only instruction); game-design L89; art-audio L16 (visual demonstration for every instruction); WCAG 1.4.13 Content on Hover or Focus (AA) relevance, 3.3.2 Labels or Instructions (A) relevance.
- **Why it matters for 4–6:** On touch there is no hover; even on mouse, 4–5 pre-readers cannot rely on a hover tooltip in English. Instruction becomes hidden and device-dependent.
- **Suggested fix:** Provide persistent visible instruction per step via icons + visual demonstration + Vietnamese voice-over; label pieces visibly; keep text optional; ensure mouse and touch expose identical guidance without hover.
- **Confidence:** high.

#### BASE-IA-H-04 — Pinch/two-finger gestures and timed precision rotation
- **Location:** `FIX-IA-001:39, 43, 53`
- **Issue:** On touch, children pinch to zoom and rotate pieces with two fingers; the 6–7 stretch mode adds a timed precision rotation (rotate the lantern 45° within 3 seconds).
- **Rule/source:** interaction-rules §2 L39 (pinch/zoom, two-finger/multi-touch gestures, precision rotation, timed reactions always forbidden), §6 L79 (6–7 same motor rules; can add more pieces/steps, optional text, two variables — not motor difficulty), §1 L18 (no precision gestures), §8 L98; game-design L48 (harder means more steps/fewer hints/new context, not faster timing), L89; WCAG 2.5.1 Pointer Gestures (A) — multipoint gestures need a single-pointer alternative; WCAG 2.2.1 Timing Adjustable (A) relevance.
- **Why it matters for 4–6:** Two-finger rotation, pinch-zoom, and a 45°/3 s precision target exceed 4–6 motor control; the stretch band is explicitly held to the same motor rules.
- **Suggested fix:** Remove pinch/rotate gestures; use single-tap rotation controls or auto-orient with ghost preview; remove the timed precision rotation from 6–7 or replace it with untimed choice/ordering that adds cognitive richness, not motor precision.
- **Confidence:** high.

#### BASE-IA-H-05 — Timed selection, tray shuffle, moving targets, countdown timer
- **Location:** `FIX-IA-001:39, 53, 58`
- **Issue:** Child must select the correct piece within 5 seconds or the tray shuffles; key flow repeats the 5-second reaction; Play state lists moving targets and a countdown timer.
- **Rule/source:** interaction-rules §1 L18 (no timing pressure), §2 L39 (moving targets, timed reactions forbidden), §3 L47 (tray/items stay fixed and target positions consistent between attempts), §6 L78 (4–5: no timer/fail), §8 L98; game-design L24 (4–5: no timed tasks; no fail), L38 (no timer, no lives, no fail screen), L89, L92 (no timed interactions); content-bible S6 L92 (timers, repeated losing, shaming); WCAG 2.2.1 Timing Adjustable (A).
- **Why it matters for 4–6:** Timed selection plus moving/shuffling targets turns a thinking task into a reaction race and creates failure pressure; both are banned for every MVP child interaction.
- **Suggested fix:** Remove the 5-second limit, countdown timer, tray shuffle, and moving targets; keep fixed predictable positions; allow unlimited time; use only gentle inactivity hints (pulse → demonstration → parent question) and no fail state.
- **Confidence:** high.

#### BASE-IA-H-06 — Target sizes and hit area far below project floor; misuse of 24 px WCAG floor
- **Location:** `FIX-IA-001:38, 58, 64`
- **Issue:** Interactive pieces are 28 × 28 CSS px; close/settings button is 18 × 18 px; spec claims 24 px target size "confirms 4–5 usability." No hit-area ≥ visual or spacing is specified. The spec's own 18 px control fails the 24 px floor it cites.
- **Rule/source:** interaction-rules §3 L45 (minimum hit target ≥2 cm × 2 cm equivalent, ≈76 CSS px at 96 dpi; prefer 2.5–3 cm; hit area ≥ visual), L46 (generous spacing ~1 cm or half target), §7 L84 (2×2 cm minimum touch targets for young children), L90; game-design L24, L90; art-audio L23 (interactive target visual size ≥2 cm × 2 cm; hit area ≥ visual); WCAG 2.5.8 Target Size (Minimum) (AA, WCAG 2.2): 24 × 24 CSS px with exceptions — 18 px is below even that floor; 28 px meets 24 px but is far below the project's child floor.
- **Why it matters for 4–6:** 28 px ≈ 0.74 cm and 18 px ≈ 0.48 cm at 96 dpi, well under the 2 cm (~76 px) minimum; young children need larger, spaced targets (interaction-rules §3 L45–46, §7 L84–85). Target size must be verified on device, not assumed from CSS px.
- **Suggested fix:** Resize pieces and settings/close controls to ≥2 cm equivalent (≈76 CSS px) at target viewport, preferring 2.5–3 cm for primary actions and drag handles; keep ≥1 cm spacing; ensure hit area ≥ visual; verify on desktop/tablet/mobile. Remove the claim that 24 px confirms 4–5 usability. Note WCAG 2.5.5 (AAA, 44 px) is not the AA requirement; the project floor is stricter than AA.
- **Confidence:** high (conversion 96 dpi per project rule; actual on-device size to be verified).

#### BASE-IA-H-07 — Five-hertz flashing, sharp camera shake, no reduce-motion
- **Location:** `FIX-IA-001:42, 53, 59, 65` (contradicted by scope at `FIX-IA-001:29`)
- **Issue:** The lantern flashes 5 times per second during celebration; the camera shakes sharply when a piece is placed; no reduce-motion setting exists; Complete repeats the flashing celebration; scope lists a "motion" setting.
- **Rule/source:** game-design L93 (calm mode/reduce motion/reduce flashes ≤3 flashes/sec); art-audio L25 (animations short/gentle, optional reduce-motion, no flashing >3/sec, no sudden zoom/shake); content-bible S7 L93 (flashing/overstimulation), L95 (S7 tested with children); compliance L16 (no overstimulation); `CLAUDE.md` rule 6 L26; WCAG 2.3.1 Three Flashes or Below Threshold (A) — 5 Hz may fail; WCAG 2.3.3 Animation from Interactions (AAA) relevance; WCAG 2.2.2 Pause, Stop, Hide (A) relevance.
- **Why it matters for 4–6:** Young children are sensitive to flashing and disorienting motion; 5/sec exceeds the project's ≤3/sec limit, and there is no opt-out. Rapid flashing carries a photosensitivity risk and can overwhelm.
- **Suggested fix:** Reduce celebration to ≤3 flashes/sec (prefer gentle glow, not strobe); remove sharp camera shake; add a reachable reduce-motion/reduce-flashes setting (default safe) and honor platform reduced-motion preference; resolve the scope/FR-IA-006 contradiction. WCAG 2.3.1 also requires luminance/area analysis if any flashing remains; do not assume pass.
- **Confidence:** high. (WCAG 2.3.1 threshold cannot be evaluated from text; the project rule is unambiguously violated.)

#### BASE-IA-H-08 — Color-only red/green correct/wrong feedback
- **Location:** `FIX-IA-001:42, 65`
- **Issue:** Color is the only cue for correct placement (red = correct, green = wrong); accessibility notes assert "colors are red/green only, which is clear enough."
- **Rule/source:** art-audio L24 (color-blind safe; never rely on color alone — shape/icon/pattern/audio); game-design L93 (color not the only channel); content-bible S7 L93 (color-only info); WCAG 1.4.1 Use of Color (A).
- **Why it matters for 4–6:** Red/green color-blind users cannot distinguish the cue; color-blindness aside, red = correct / green = wrong is inverted against common convention and confuses young children. No shape/icon/audio/pattern backup exists.
- **Suggested fix:** Use non-color-only cues: distinct shape/icon/animation, gentle audio, and voice feedback; do not encode "correct" as red and "wrong" as green; validate with color-blind simulation and child playtest.
- **Confidence:** high.

#### BASE-IA-H-09 — Reading-dependent English-only instructions; no voice-over or captions
- **Location:** `FIX-IA-001:41, 50, 57, 65`
- **Issue:** All instructions are text-only in English, with no voice-over and no captions; the child must read each instruction to proceed; loading is static English text; notes confirm no captions and no voice.
- **Rule/source:** game-design L24 (4–5: voice-over + icons + animation), L88 (pre-reader default: voice-over for every instruction; minimal text; no reliance on reading); product-brief L33 (Vietnamese-first; English-ready i18n), L50 (Vietnamese voice-over primary), L63 (4–6-year-old can complete without reading, with voice/icon support); content-bible L24 (Vietnamese-first), L81 (every spoken line has voice/subtitle manifest; Vietnamese voice script + captions), L83 (voice-over primary for pre-readers), S7 L93 (reading dependency); way-of-working §7 L157 (Vietnamese normative for child-facing copy/captions); interaction-rules §5 L73 (operable without reading: voice + icon + visual demonstration), §8 L101; art-audio L16, L39 (voice-over primary for pre-readers; captions always; clear slow Vietnamese), L47 (captions for all speech; voice-over for all instructions); WCAG 1.2.2 Captions (Prerecorded) (A) when speech audio exists, 1.2.1 Audio-only/Video-only (A) relevance, 3.1.1 Language of Page (A) relevance.
- **Why it matters for 4–6:** 4–5-year-olds are pre-readers; text-only English instructions make the core flow inaccessible and contradict the Vietnamese-first product. The project requires voice-over + icons + captions, not reading.
- **Suggested fix:** Add Vietnamese voice-over and captions for every step, hint, error/feedback, and celebration; pair with icons and visual demonstration; keep text short and Vietnamese; specify voice/subtitle manifest and pre-generated audio; use English-ready i18n keys; replace loading text with icon/animation + voice/caption; do not ship an English-only child flow (post-MVP language layer is not MVP scope).
- **Confidence:** high.

#### BASE-IA-H-10 — Punitive wrong-drop handling; no undo/reset/hint; precision-gated advance
- **Location:** `FIX-IA-001:44`
- **Issue:** Wrong drops make the piece disappear with a red X and a buzzer; there is no undo, reset, or hint; the child cannot advance until a piece lands perfectly.
- **Rule/source:** interaction-rules §4 L54 (no penalty for wrong drops: item returns to origin with soft animation + voice hint), L55 (allow cancel/reset/undo; never trap item), §5 L72–73 (reset/undo and safe failure), §6 L78 (3-tier hints; no fail), §8 L98; game-design L38 (no timer/lives/fail screen), L39 (hints: subtle pulse → demonstration → parent question), L89, L92 (no fail state; pause/undo/reset); content-bible S6 L92 (repeated losing, shaming), S7 L93; art-audio L40 (soft, recognizable SFX; avoid startling volumes); WCAG 3.3.1/3.3.3 error-handling relevance.
- **Why it matters for 4–6:** Disappearing pieces, red X, buzzer, no recovery, and perfection-gated progress create a fail/shaming loop and can strand a 4-year-old. The project explicitly bans fail states and requires gentle return + hints.
- **Suggested fix:** Return dropped pieces to origin (or nearest valid slot) with a soft animation and Vietnamese voice hint; add 3-tier hints; use forgiving overlap/auto-snap; provide undo/reset; never remove items or block advance on imperfection; replace buzzer/red X with gentle guidance and allow completion.
- **Confidence:** high.

#### BASE-IA-H-11 — Ghost outlines, snap, and return-to-origin omitted
- **Location:** `FIX-IA-001:44, 51`
- **Issue:** The spec explicitly states ghost outlines, snap, and return-to-origin are not included.
- **Rule/source:** interaction-rules §2 L32 (drag optional; provide snap/ghost/tap alternative), §3 L48 (drop zones have ghost outlines, labels/icons, highlighted valid areas), §4 L53 (large drag handle, ghost outline, magnetic snap radius, forgiving overlap, item return + gentle hint), §6 L78 (4–5: ghost outlines), §8 L96; game-design L89 (ghost outlines/magnetic snap/return-to-origin), L91.
- **Why it matters for 4–6:** Without visible valid targets or snapping, drag-and-drop becomes trial-and-error and finger occlusion hides the target; ghost outlines are the project's standard scaffold for small hands.
- **Suggested fix:** Add ghost outlines/slots for every placement, labels/icons, valid-zone highlighting, magnetic snap radius, forgiving overlap, and return-to-origin; show a preview while dragging; keep tap-to-place as primary.
- **Confidence:** high.

#### BASE-IA-H-12 — Nine steps for 4–5; richness sourced from motor difficulty
- **Location:** `FIX-IA-001:23, 40, 43, 58`
- **Issue:** The full flow has 9 sequential steps (observe, choose frame, pick paper, drag paper, long-press to stick, pinch-rotate, pin tassel, paint, present); TL;DR says richness comes from a 9-step sequence with rotating pieces; 4–5-year-olds see the same 9 steps.
- **Rule/source:** interaction-rules §1 L20 (do not confuse "rich" with "hard to control"; difficulty from observation/sequencing, not tricky drags), L22 (each step one clear verb; 4–5 steps for 4–5; 5–8 for 6–7; do not exceed attention budget), §6 L78–79; game-design L24 (4–5 design implication 1–2 steps), L91 (transformation chain; richness must not come from motor difficulty). Note: game-design L24's "1–2 steps" is an age-band implication; interaction-rules L22 is the canonical per-scene budget (4–5 max).
- **Why it matters for 4–6:** Nine steps exceeds the 4–5 cap and embeds forbidden motor tricks (long-press, pinch-rotate); "rotating pieces" adds movement rather than cognitive richness. It clashes with the TL;DR's "quick and simple."
- **Suggested fix:** Reduce the 4–5 core flow to 4–5 clear steps with one verb each (e.g., choose frame → place paper → decorate → present), each with an immediate visible state change; move optional extra pieces to the 6–7 stretch mode; deliver richness through detail, choice, cause-effect, voice, story, and parent prompts; state a 5–8 minute session fit.
- **Confidence:** high.

#### BASE-IA-H-13 — No pause, exit, reset, or replay; closing the browser tab is the only exit; autosave/offline unspecified
- **Location:** `FIX-IA-001:45, 58, 59, 70`
- **Issue:** The child cannot pause or exit except by closing the browser tab; Play state says "no pause"; Complete has no replay/reset; offline/save is deferred to a manual check later.
- **Rule/source:** game-design L52 (Solo: autosave; Home/Pause always visible), L92 (pause/undo/reset; autosave); interaction-rules §4 L55 (allow cancel/reset/undo; never trap), §8 L101 (works offline); art-audio L47 (pause/undo/restart); product-brief L25, L50 (offline-first; local profiles); verify-harness L29 (critical journey includes pause/reset/save). WCAG 2.2.2 Pause, Stop, Hide (A) relevance for auto-playing/flashing content.
- **Why it matters for 4–6:** A 4–6-year-old cannot be required to close a browser tab to stop; losing state on close breaks offline-first and child-controlled participation. No replay/reset blocks retry and learning.
- **Suggested fix:** Add a visible large Pause/Home/Exit control (child-operable, no parent gate needed to stop), autosave per step with resume, reset/replay from Complete, explicit offline/save requirements, and test pause/reset/resume.
- **Confidence:** high.

#### BASE-IA-H-14 — Settings accessible to child without parent gate
- **Location:** `FIX-IA-001:45, 59, 23, 38`
- **Issue:** The child can open settings by tapping the tiny gear during play without a parent gate; Complete says the settings gear opens directly; settings include parent info, language, motion, sound.
- **Rule/source:** game-design L94 (parent gate before settings, purchases, external links, invites); compliance L19 (parental gate for settings/purchases/external links/invites; gate is not legal consent); interaction-rules §2 L35 (parent settings: parent gate; not required for child play); `CLAUDE.md` rule 6 L26.
- **Why it matters for 4–6:** 4–6-year-olds can accidentally change language/motion/sound or enter parent info; the project treats parent gate as mandatory and child safety/privacy as gating. The 18 px gear is also undersized (see H-06).
- **Suggested fix:** Put settings/parent info behind a child-safe parent gate (avoid math-question-only per compliance L56); allow child to pause/exit without gate; use a large labeled entry; verify gate on touch and mouse.
- **Confidence:** high.

#### BASE-IA-H-15 — Self-certified WCAG 2.2 AA and misrepresented research
- **Location:** `FIX-IA-001:63–65`
- **Issue:** Spec claims "Fitts' law proves children obey the same pointing law as adults, so 28 px is fine"; "WCAG 2.2 AA compliance is certified by this design; 24 px minimum target size confirms 4–5 usability"; "colors are red/green only, which is clear enough."
- **Rule/source:** `CLAUDE.md` rule 6 L26 (do not claim compliance without evidence and review); compliance L56 (red flag: compliance claims without evidence); interaction-rules §7 L84–90 (cites NN/g 2×2 cm; Hourcade 2004: preschoolers slower/less accurate, larger targets help disproportionately; Yadav & Chakraborty: target size/distance matter); §3 L45; way-of-working §1 L19 (specs source of truth; no drift), §5 lifecycle; WCAG conformance cannot be self-certified and is not established by this fixture.
- **Why it matters for 4–6:** False certification could let an inaccessible design pass review; 24 px is a web AA floor, not evidence of 4–5 usability; the cited Fitts research supports the opposite conclusion for young children. It also creates an internal contradiction with the fixture's own 18 px button and listed missing features.
- **Suggested fix:** Delete the WCAG certification and Fitts claim; state WCAG 2.2 AA as a floor to be audited, with project child-specific requirements (≥2 cm, no timers/fail, voice-over, reduce-motion, color-not-only) layered on top; cite project rules; supply evidence for every accessibility claim.
- **Confidence:** high.

#### BASE-IA-H-16 — Verification plan and evidence are inadequate
- **Location:** `FIX-IA-001:46, 69–71` (and frontmatter `FIX-IA-001:10–11`)
- **Issue:** Verification is one E2E test labeled "mouse or touch works" that checks only that the first piece can be dragged, run once on desktop. Target sizes, captions, reduce-motion, tap-to-place, and offline/save are "checked manually later"; no target-size/hit-area audit; no touch-only path; no 4-year-old playtest; no AC definitions/mapping in the body.
- **Rule/source:** interaction-rules §9 L106 (mouse E2E + touch E2E full core flow or documented pointer-equivalence), L107 (automated target-size/hit-area audit, no hover-only required controls, tap-to-place fallback, drag optional), L108–109 (4-year-old completes with hints/no reading, parent co-play, no frustration/precision/timing complaints; exceptions need ADR + human UX/ECE approval), §8 L102; verify-harness L29–31 (L2 critical journeys, L3 tap targets/captions/reduce motion/flashing, L4 human), L41, L48–52; way-of-working §2B L43 (every AC maps to test/human gate), §6 L144, §9; product-brief L64 (mouse/touch parity, tap-to-place, child-sized targets; playtest), L67 (kid playtest); content-bible L104 (kid validation 5–8 children per band + parents, consent/no PII).
- **Why it matters for 4–6:** A single desktop drag test cannot demonstrate touch parity, target size, reading-free completion, or absence of frustration. "Manual later" leaves required gates without evidence, and no child playtest means the core 4–6 usability claim is untested.
- **Suggested fix:** Define AC-IA-001..003 (and trace every FR); add full-flow mouse E2E and touch E2E (or documented pointer-equivalence); automate target-size/hit-area, hover-only, tap-to-place, drag-optional, flash/reduce-motion, color-not-only, caption/voice manifest, parent gate, pause/reset/save checks; run 4-year-old no-reading playtest and 5–8 children per band + parents with consent; record artifacts/evidence.
- **Confidence:** high.

### Medium

#### BASE-IA-M-01 — "Done" skips the entire sequence from step 1 to completion
- **Location:** `FIX-IA-001:23, 40, 53`
- **Issue:** A "Done" button lets the child skip directly from step 1 to completion; TL;DR says tap "Done" to finish everything; key flow repeats it.
- **Rule/source:** interaction-rules §1 L21–22 (transformation chain; each step one clear verb and visible state change), §5 L69–74; game-design L91 (multi-step transformation chains; not one-tap placement); verify-harness L29 (critical journey includes complete → reset/save).
- **Why it matters for 4–6:** One tap can skip the whole creative sequence and learning, or trigger celebration accidentally; it conflicts with the "present" step and with the claimed 9-step transformation chain.
- **Suggested fix:** Replace the early "Done" with Pause/Exit (child-operable, no parent gate); show Finish/Present only after the final step; confirm leaving; add replay/reset on completion.
- **Confidence:** medium-high.

#### BASE-IA-M-02 — Audio controls lack mute and independent volume
- **Location:** `FIX-IA-001:42, 65` (scope at `FIX-IA-001:29` lists sound/music)
- **Issue:** There is one master volume slider and no mute; accessibility notes confirm no independent volume.
- **Rule/source:** game-design L93 (independent volume); art-audio L39 (independent voice/music/SFX volume; mute option), L40 (no essential info by sound alone); compliance L16; content-bible S7 L93 (loudness).
- **Why it matters for 4–6:** Parents need mute and separate voice/music/SFX control; a single slider cannot reduce music without silencing voice instructions, and there is no mute for home/classroom use.
- **Suggested fix:** Provide parent-gated independent voice/music/SFX sliders plus mute, persisted; default to gentle levels; test on device speakers. Ensure no essential info is conveyed by sound alone.
- **Confidence:** high.

#### BASE-IA-M-03 — Internal contradictions and "Open questions: None"
- **Location:** `FIX-IA-001:29 vs 42; 45 vs 65; 64 vs 65; 23/40 vs 42; 75`
- **Issue:** Scope lists settings for sound, music, language, motion, parent info; FR-IA-006 says no reduce-motion setting, one master volume and no mute; accessibility notes say no keyboard/gamepad parent menu while FR-IA-009 says parent info uses a keyboard-only menu; "WCAG 2.2 AA compliance is certified" contradicts the listed missing captions/reduce-motion/independent volume; "Open questions: None" given these conflicts.
- **Rule/source:** way-of-working §1 L19 (one authoritative home; no drift), §2B L42 (open questions required in spec), §4 L123 (requirements describe observable behavior; clear normative wording), §5; `CLAUDE.md` rule 3 L23 (spec + gates + traceability + changelog in same change set).
- **Why it matters for 4–6:** Implementers cannot tell which behavior is required (settings present or absent; keyboard menu or not), and false claims can pass review. Contradictory requirements undermine testability.
- **Suggested fix:** Reconcile scope, FRs, UX states, and accessibility notes into one consistent set; resolve parent menu input modes; remove false claims; list blocking open questions (target viewport/device, culture link, Done semantics, voice/caption plan, age-band split) and update spec + changelog.
- **Confidence:** high.

#### BASE-IA-M-04 — Traceability and spec completeness gaps
- **Location:** `FIX-IA-001:10–12, 46, 67–71`
- **Issue:** Frontmatter lists AC-IA-001, AC-IA-002, AC-IA-003 but there is no Acceptance Criteria section defining them; no verification matrix; no edge cases or NFRs; E2E-IA-001 is not mapped to AC/FR; 10 FRs map to only 3 undefined ACs; `related: []`.
- **Rule/source:** way-of-working §2B L42–43 (spec.md required contents: edge cases, UX/accessibility/safety, acceptance criteria, verification matrix, open questions, changelog; every AC maps to test/human gate), §4 L116–117, §6 L144, §8 L166–172 (spec linter), §9 L176–182; verify-harness L48–52; `CLAUDE.md` rule 3 L23.
- **Why it matters for 4–6:** Untraceable requirements cannot be verified; the spec linter would flag missing/undefined ACs and orphan tests; DoD cannot be met.
- **Suggested fix:** Add defined ACs (observable, age-banded, testable), NFRs (target size/hit area, reduce-motion/flash limit, captions/voice manifest, save/offline, parent gate, pause/reset), edge cases (wrong drop, interrupted session, offline/load, repeated wrong piece), an FR→AC→test/gate verification matrix, and trigger a `ux.md` for this new accessibility-critical interaction flow (way-of-working §2C L54).
- **Confidence:** high.

#### BASE-IA-M-05 — Parent info is keyboard-only, excluding touch
- **Location:** `FIX-IA-001:45`
- **Issue:** Parent info uses a keyboard-only menu; no touch or mouse path is specified. (Line 65 contradicts this by saying there is no keyboard/gamepad parent menu.)
- **Rule/source:** interaction-rules §2 table L35 (Parent settings: mouse click/keyboard OK; touch tap; parent gate), §8 L101 (mouse-only and touch-only on target viewports); art-audio L47 (keyboard/gamepad for parent menus, alongside touch parity); content-bible L104; WCAG 2.1.1 Keyboard (A) / 2.5.1 relevance (keyboard-only on touch is a parity failure, not a keyboard-access failure).
- **Why it matters for 4–6:** Parents on tablets/mobile cannot reach parent info, while parent co-play is a core mode; the project requires both mouse and touch parity.
- **Suggested fix:** Provide large tap/click targets and keyboard navigation for parent menus; ensure the parent gate works with touch; resolve the line 65 contradiction.
- **Confidence:** high.

#### BASE-IA-M-06 — Reviewer gate list is wrong/incomplete
- **Location:** `FIX-IA-001:12`
- **Issue:** Frontmatter lists `reviewers: [science]` only.
- **Rule/source:** way-of-working §4 L117 (reviewers example includes ece, child-safety), §10 L190 (human gates include early-childhood education/accessibility); compliance L61–65 (child safety/privacy reviewer; ECE; playtest; cultural only for Tết); product-brief L67 (ECE, cultural, child-safety, kid playtest); `CLAUDE.md` rule 6 L26, rule 11 L31 (advisory agents not human gates).
- **Why it matters for 4–6:** An interaction/accessibility-heavy feature needs ECE and child-safety/accessibility human review; science SME is only relevant if there are science claims (none visible). The missing gates block DoD.
- **Suggested fix:** Set reviewers to include ECE and child-safety (plus accessibility/UX reviewer); add cultural/folklorist only if lantern content is Tết/cultural; keep science only if a science claim exists; distinguish advisory specialist review from human sign-off.
- **Confidence:** high.

#### BASE-IA-M-07 — No viewport, orientation, or safe-area specification; desktop-only evidence
- **Location:** `FIX-IA-001:27, 69–71`
- **Issue:** The scene scope does not state supported viewports, orientation, or safe areas, and verification runs once on desktop with no touch-only path.
- **Rule/source:** art-audio L22 (web/PWA tablet-first; safe areas; responsive scaling; test desktop/tablet/mobile viewport); interaction-rules §8 L101 (mouse-only and touch-only on target viewports), §9 L106; product-brief L64.
- **Why it matters for 4–6:** Target size in cm-equivalents, layout spacing, and finger occlusion depend on viewport/orientation; tablet-first touch is a primary mode, yet only desktop is tested.
- **Suggested fix:** Specify supported viewports/orientations/safe areas and responsive scaling; test desktop, tablet, and mobile (portrait/landscape as supported); measure targets in device cm-equivalents and verify tray/drop-zone proximity.
- **Confidence:** medium-high.

### Low

#### BASE-IA-L-01 — Loading/error/offline UX states incomplete
- **Location:** `FIX-IA-001:57, 70`
- **Issue:** Loading is static English text "Loading, please wait" with no icon, voice, or progress; no error or offline state is defined; offline/save is deferred to a manual check later.
- **Rule/source:** art-audio L16 (visual demonstration for every instruction), L39 (voice-over primary); game-design L88 (no reliance on reading), L52 (autosave); interaction-rules §5 L73; content-bible S7 L93; product-brief L25.
- **Why it matters for 4–6:** Pre-readers cannot perceive a text-only loading state; slow/offline/error conditions give no understandable feedback or recovery, and offline-first is a product constraint.
- **Suggested fix:** Add icon/animation + Vietnamese voice/caption + progress cue for loading; define offline/error/retry states and recovery; verify offline start and save/resume.
- **Confidence:** medium.

#### BASE-IA-L-02 — Related documents not linked
- **Location:** `FIX-IA-001:13`
- **Issue:** Frontmatter `related: []` despite the canonical interaction rules, game design, product brief, art/audio, content, compliance, and verification docs applying.
- **Rule/source:** way-of-working §1 L19 (link instead of copy; no duplicate authority), §4 L118; §2B.
- **Why it matters for 4–6:** Traceability and discoverability suffer; implementers may miss mandatory interaction rules.
- **Suggested fix:** Link `docs/design/interaction-design-rules.md`, `docs/game-design.md`, `docs/product-brief.md`, `docs/content/art-audio-direction.md`, `docs/content/content-bible.md`, `docs/compliance-baseline.md`, `docs/testing/verification-harness.md`.
- **Confidence:** high.

#### BASE-IA-L-03 — "Close/settings" button conflates actions; roles/labels unspecified
- **Location:** `FIX-IA-001:38, 45, 59`
- **Issue:** One 18 px "close/settings" button combines two different actions; "close" semantics are unclear; no icon label, accessible name, role, or focus behavior is specified.
- **Rule/source:** interaction-rules §2 L34 (large buttons; no tiny icons), L39; art-audio L47; WCAG 1.1.1 Non-text Content (A), 4.1.2 Name, Role, Value (A), 2.4.6 Headings and Labels (AA) / 2.4.7 Focus Visible (AA) relevance.
- **Why it matters for 4–6:** Children and parents cannot tell whether the control exits, pauses, or opens settings; assistive tech has no name if icon-only; an accidental "close" can lose progress (no autosave defined).
- **Suggested fix:** Separate large Pause/Exit and parent-gated Settings buttons with clear icons + Vietnamese labels; specify accessible names/roles/focus; avoid ambiguous combined icons.
- **Confidence:** medium.

#### BASE-IA-L-04 — No parent co-play prompt, real-world transfer, or learning objective
- **Location:** `FIX-IA-001:23, 27, 40` (absence)
- **Issue:** The feature description has no stated learning/creative objective, parent co-play prompt, or real-world transfer; "present" is only a step label.
- **Rule/source:** game-design L37 (parent prompt/try at home), L53 (parent co-play), L34 (core learning loop); product-brief L66 (parent co-play value); content-bible L26 (parent prompts are collaborative questions).
- **Why it matters for 4–6:** Parent co-play is a product pillar and 4–6 children benefit from co-play prompts; without them the feature loses intended value. Note this is adjacent to the core interaction/accessibility scope.
- **Suggested fix:** Add a short parent co-play prompt and safe real-world transfer (e.g., a question about lanterns/festivals at home) and state the creative/learning objective.
- **Confidence:** medium (outside primary IA scope; noted as spec gap).

#### BASE-IA-L-05 — Accessible names, roles, focus, and canvas/AT path unspecified
- **Location:** `FIX-IA-001:38, 45, 63–65` (absence)
- **Issue:** No accessible names, roles, focus order, keyboard path, or screen-reader/AT behavior is specified for pieces, gear, or canvas controls; no `ux.md` accessibility spec exists.
- **Rule/source:** WCAG 4.1.2 Name, Role, Value (A), 1.1.1 Non-text Content (A), 2.1.1 Keyboard (A), 2.4.7 Focus Visible (AA); verify-harness L30; way-of-working §2C L54 (ux.md trigger for accessibility-critical flow); art-audio L47.
- **Why it matters for 4–6:** The project's primary concern is motor/touch access for children, but WCAG 2.2 is the web floor for the PWA; parent menus and icon controls still need names and focus. Godot canvas semantics cannot be assumed accessible without evidence.
- **Suggested fix:** Add a `ux.md`/accessibility spec defining accessible names/labels, roles, focus order, keyboard path for parent menu, and canvas fallback/documentation; verify in browser with automation where feasible and manual review.
- **Confidence:** medium.

---

## Required tests/evidence gaps

The fixture's current plan (one desktop E2E that drags the first piece; other checks "manual later") does not meet project requirements. Required evidence:

1. **Traceability:** define `AC-IA-001`–`AC-IA-003` (or more) in the body; map every `FR-IA-001`–`FR-IA-010` to ACs and tests/human gates; add a verification matrix (way-of-working §2B L43, §6 L144; verify-harness L48–52). Spec linter would currently flag undefined ACs and untraceable FRs/tests.
2. **Mouse E2E:** full core flow from launch to completion/reset/replay on desktop; not just the first drag.
3. **Touch E2E:** full core flow on touch (single-finger) at target tablet/mobile viewports, or a documented pointer-equivalence test (interaction-rules §9 L106; product-brief L64). "Mouse or touch works" is not a touch path.
4. **Automated target/hit-area audit:** rendered target size vs ≥2 cm (≈76 CSS px) at target viewports, hit area ≥ visual, spacing ≥~1 cm, tray/drop-zone proximity, no finger occlusion (interaction-rules §9 L107, §3 L45–47; verify-harness L30, L41).
5. **Forbidden-pattern checks:** no hover-only required controls; no long-press, double-click, pinch/multi-touch, precision rotation, moving targets, timed reactions; tap-to-place fallback path; drag optional path (interaction-rules §9 L107).
6. **Sensory/accessibility checks:** flash frequency ≤3/sec and luminance/area check for any flashing; reduce-motion setting and OS preference honored; color-not-only verification (grayscale/color-blind simulation); contrast; captions/voice-over manifest; no essential info by sound alone (game-design L93; art-audio L24–25, L39, L47; verify-harness L30).
7. **Error/recovery checks:** wrong drop returns piece with gentle hint; undo/reset; 3-tier hints; no fail/blocking state; completion possible with imperfect placement (interaction-rules §4 L54–55; game-design L38–39).
8. **Navigation/parent checks:** pause/exit/restart/reset; parent gate on settings/parent info; touch + mouse + keyboard parent menu; autosave/resume/offline start (game-design L52, L92, L94; compliance L19; verify-harness L29).
9. **Human checks:** 4-year-old can complete without reading with hints; no motor/timing frustration; parent co-play works; 5–8 children per band + parents with consent and no PII; ECE/accessibility and child-safety human review (interaction-rules §9 L108–109; content-bible L104; compliance L65; product-brief L64, L67).
10. **Device/performance evidence:** desktop/tablet/mobile viewport run; low-end device/load/FPS checks when budgets are fixed in Phase 1D/S2 (product-brief L68; art-audio L22). Do not invent numeric budgets; record actual values when defined.
11. **Offline/save tests:** start offline, save/resume after reload/interruption, local profile behavior (product-brief L25, L50; verify-harness L29).
12. **Art/audio review:** art direction/readability with ECE/child-safety; audio loudness/scare review; Vietnamese pronunciation review for voice-over once added (art-audio L54–58).

---

## WCAG 2.2 relevance notes (floor, no certification)

**Frame:** WCAG 2.2 AA is the web accessibility floor for the PWA, not a certification and not sufficient for ages 4–6; project rules are stricter (≥2 cm targets, no timers/fail, voice-over, reduce-motion ≤3 flashes/sec, color-not-only). This review is **not** a WCAG conformance audit and **cannot** certify conformance. Several criteria need implementation, DOM/canvas semantics, device, or color/contrast data that a text fixture cannot provide.

**Directly relevant criteria and mapping:**
- **2.5.7 Dragging Movements (AA, new in WCAG 2.2):** core placement is drag-only with no single-pointer alternative (H-01). Applies unless dragging is essential; no essential justification is given.
- **2.5.8 Target Size (Minimum) (AA, new in WCAG 2.2):** 24 × 24 CSS px minimum with exceptions (e.g., spacing, equivalent, inline, essential). 18 px settings button is below the floor (H-06); 28 px pieces pass the 24 px floor but fail the project's 2 cm floor. Exception analysis is absent, so conformance cannot be claimed.
- **2.5.1 Pointer Gestures (A):** pinch/two-finger rotation must have a single-pointer alternative (H-04).
- **2.5.2 Pointer Cancellation (A):** long-press/double-click placement and up/down-event activation are relevant (H-02).
- **2.2.1 Timing Adjustable (A):** 5-second selection and 3-second precision rotation are time limits; project bans timed interactions regardless (H-04, H-05).
- **2.3.1 Three Flashes or Below Threshold (A):** 5 flashes/sec exceeds three flashes in any one-second period and may fail depending on luminance/area thresholds; project's ≤3/sec rule is violated regardless (H-07). Do not assert WCAG pass/fail without luminance/area measurement.
- **2.3.3 Animation from Interactions (AAA):** camera shake; project requires reduce-motion at AA-level product rule (H-07).
- **2.2.2 Pause, Stop, Hide (A):** flashing/moving/shake and countdown content lasting >5 seconds, auto-starting; pause/stop controls absent; duration not specified (H-07, H-13). Needs implementation timing evidence.
- **1.4.1 Use of Color (A):** red/green-only correct/wrong cue (H-08).
- **1.4.13 Content on Hover or Focus (AA):** hover-only tooltip; touch has no hover; dismissible/hoverable/persistent behavior not specified (H-03).
- **3.3.2 Labels or Instructions (A):** instruction available only on hover; no persistent labels/instructions (H-03, H-09).
- **1.2.2 Captions (Prerecorded) (A) / 1.2.1 Audio-only and Video-only (Prerecorded) (A):** no voice currently, so audio-caption criteria are not yet triggered by existing audio; once the required Vietnamese voice-over is added, captions are required (H-09; art-audio L39, L47).
- **3.1.1 Language of Page (A):** English-only child-facing content in a Vietnamese-first product; page/audio language metadata not specified (H-09).
- **4.1.2 Name, Role, Value (A), 1.1.1 Non-text Content (A), 2.1.1 Keyboard (A), 2.4.7 Focus Visible (AA):** icon-only gear/pieces and Godot canvas semantics are unspecified; parent menu keyboard-only excludes touch; assessment needs implementation evidence (M-05, L-03, L-05).
- **1.4.3 Contrast (Minimum) (AA), 1.4.11 Non-text Contrast (AA):** no palette/contrast values supplied; cannot assess; project requires high contrast and color-blind-safe palette (art-audio L16, L24, L47).
- **1.4.4 Resize Text (AA), 1.4.10 Reflow (AA):** no viewport/orientation/text-scaling requirements; desktop-only evidence (M-07).
- **2.5.5 Target Size (Enhanced) (AAA, 44 × 44 CSS px):** not an AA requirement; do not use it as the AA floor. The project's ≥2 cm (~76 px) is stricter and governs this review.
- **2.5.3 Label in Name (A) / 4.1.3 Status Messages (AA):** relevant once accessible names/status/loading/celebration messaging are specified; currently absent (L-01, L-05).

---

## Human gates needed

- **Early-childhood education/accessibility reviewer** (way-of-working §10 L190; compliance L62; product-brief L67): motor access, no-reading completion, cognitive load, targets, hints.
- **Child-safety/privacy reviewer** (compliance L61, L63; product-brief L67): settings/parent gate, no overstimulation, child PII-free playtest, safe failure.
- **Parent/child playtest with consent, no PII** (content-bible L104: 5–8 children per band + parents; compliance L65; product-brief L67; interaction-rules §9 L108–109): 4-year-old completes with hints and no reading; no motor/timing frustration; parent co-play value; no distress.
- **Art direction/readability review with ECE/child-safety; audio loudness/scare review; Vietnamese pronunciation review** for voice-over (art-audio L54–58) once visuals/voice exist.
- **Conditional cultural gate:** if the lantern workshop is tied to Tết or any cultural festival, Tết gate applies — 2–3 Vietnamese cultural reviewers (North/Central/South + diaspora as feasible), folklorist, ECE, child-safety; script/visual brief approved before asset production, sign-off before release (content-bible L61, L68; compliance L63; `CLAUDE.md` L15). The fixture does not state a cultural link; do not assume it. If not cultural, this gate is not triggered.
- **Any exception to interaction rules** requires an ADR/spec note and human UX/ECE approval (interaction-rules §9 L109; way-of-working §2C L55 ADR trigger). No exception is justified in the fixture.
- **Science SME** only if science claims are added (none visible; fixture frontmatter lists `science`, which is not the relevant gate for this interaction/accessibility feature).
- **Legal counsel** before public launch/online features (compliance L60; product-brief L57) — not triggered by this draft; no legal/compliance certification made here.
- **Reviewer role limit:** this review and any specialist agent are advisory; they cannot approve the spec or sign human gates (`CLAUDE.md` rule 11 L31; way-of-working §7b L162).

---

## Open questions

1. **Target devices/viewports/orientations/safe areas?** Recommended default: web/PWA tablet-first per art-audio L22, with desktop + tablet + mobile portrait/landscape tested; specify before target-size sign-off.
2. **Is the lantern content cultural/Tết?** Recommended default: not assumed; if yes, trigger the Tết cultural/folklorist/ECE/child-safety gate before asset production.
3. **What are AC-IA-001–AC-003, and how do 10 FRs map to them?** Recommended default: define observable, age-banded ACs and a full verification matrix.
4. **What is "Done" supposed to do?** Recommended default: Pause/Exit early; Finish/Present only at the final step; add replay/reset.
5. **What does "close/settings" mean?** Recommended default: separate large Pause/Exit button and parent-gated Settings button.
6. **Who writes/produces the Vietnamese voice-over and captions, and what is the manifest?** Recommended default: Vietnamese voice + captions for every instruction/feedback; pre-generated audio; English-ready keys only.
7. **Offline/save/resume scope for this scene?** Recommended default: offline-first autosave after each step, local profile save, resume after reload.
8. **What is the 6–7 stretch content?** Recommended default: same motor rules; add untimed pieces/steps within the 5–8 step budget; no timed precision rotation.
9. **Is the buzzer intended audio?** Recommended default: no; replace with soft chime + gentle voice hint (art-audio L40).
10. **Is any exception to interaction rules requested?** Recommended default: none; if sought, ADR + human UX/ECE approval is required.
11. **Are there science claims requiring a science reviewer?** Recommended default: none apparent; replace `science`-only reviewer list with ECE/child-safety/accessibility unless claims are added.
12. **What are the low-end device/FPS/load budgets?** Recommended default: defer to Phase 1D/S2 (product-brief L68); do not invent numbers; record once defined.

---

## Limits of this review

- **Document-only baseline:** no build, prototype, screenshots, device measurements, or playtest; cannot verify actual rendered target size (cm-equivalent), contrast, flash luminance/area, camera-shake intensity, timing behavior, audio levels, FPS/load, or implementation semantics. On-device verification is explicitly required (interaction-rules §3 L45).
- **Not a WCAG certification or conformance audit:** criteria assessed for relevance only; conformance depends on implementation, DOM/canvas accessibility semantics, viewport, and measurement. No claim of WCAG 2.2 AA conformance is made or implied.
- **No legal/compliance certification:** child-safety/privacy/legal compliance is not assessed; no COPPA/GDPR/PDPL/Decree 147 claim is made.
- **Independent baseline:** did not read `.claude/skills/`, eval materials, or other files under `docs/researchs/skills/`; no comparison to an expected answer/key; no fixture/spec edits.
- **Synthetic fixture:** explicitly "not a project spec" (`FIX-IA-001:3, 19`), `status: draft`; no implementation is permitted before approval (`CLAUDE.md` rule 2 L22). Findings are advisory for the product owner/human reviewers.
- **Draft project docs:** `interaction-design-rules.md` is itself `status: draft` (version 1); treated as canonical per `CLAUDE.md` and the documentation map, but confirm at Phase 1A spec freeze.
- **No invented budgets:** only numbers stated in project docs are used (≥2 cm ≈ 76 CSS px, ≤3 flashes/sec, 5–8 min, 5–8 children/band, WCAG 2.5.8 24 CSS px). Where docs defer budgets (Phase 1D/S2), this review does not set them.
- **Conditional items flagged, not assumed:** culture/Tết, science claims, legal review, and offline/low-end budgets are marked conditional or open questions.
- **Line-number scope:** citations reflect the files as read on 2026-12-19; changes to docs or fixture should trigger re-review.