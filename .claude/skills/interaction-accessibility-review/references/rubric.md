# Interaction & Accessibility Review — Detailed Rubric

Load on demand. Project rules win over this rubric and external sources.

## A. Input parity and forbidden interactions

| Check | MUST/SHOULD | Evidence to look for | Flag if |
|---|---|---|---|
| IA-A1 Mouse + touch parity | MUST | Every core action has click and single-finger tap path; E2E for both | "mouse or touch", one path only, hover/drag-only step |
| IA-A2 Tap-to-place fallback | MUST | Tap item → tap target works everywhere drag exists; drag optional | Drag-only placement or drag-only task |
| IA-A3 Forbidden gestures | MUST | No double-click, right-click, hover-only info, long-press, pinch/zoom, multi-touch, precision rotation, pressure, moving targets, timed reactions, tiny icons, long drag, finger occlusion | Any required gesture from the list; timer; moving target; tiny close/settings icon |
| IA-A4 Drag pattern (if offered) | MUST | Ghost outline/preview, large handle, magnetic snap, forgiving overlap, return-to-origin + gentle hint, cancel/undo/reset | No preview/snap/return; penalty; item trapped |
| IA-A5 Placement/arrangement | SHOULD | Tray near drop zone; consistent positions; ghost slots; generous plate zone; auto-arrange/simplify if struggling | Long travel; crowded tray; neatness judged; no forgiving multi-piece zone |
| IA-A6 Pause/reset/cancel | MUST | Large controls; no double-click; pause/undo/reset; child not stuck | Tiny icons; hidden pause; no reset/undo; double-click confirm |

## B. Target size, spacing, layout

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| IA-B1 Minimum target | MUST | ≥2 cm × 2 cm equivalent (~76 CSS px at 96 dpi) for child targets; prefer 2.5–3 cm primary/handles; hit area ≥ visual | "24 px" as child threshold; tiny icons; hit area smaller than visual |
| IA-B2 Spacing/layout | MUST | ~1 cm or half target between adjacent targets; no edge-to-edge; tray close to drop; no occlusion | Overlap; finger/cursor hides target; long travel |
| IA-B3 Viewport/DPI | SHOULD | Target viewports/devices named; small-viewport layout checked; target audit method described | No viewport; only desktop; no DPI method |
| IA-B4 Predictability | SHOULD | Fixed tray/drop positions; visible affordances; no hover-to-discover | Positions shuffle; hidden controls; hover tooltip sole instruction |

## C. Transformation chains and age bands

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| IA-C1 Chain/verb | MUST | Observe/choose → prepare → transform → arrange → present where content supports; one verb/step; visible state change | One-tap shortcut replaces expected chain; multi-verb step |
| IA-C2 Age band | MUST | 4–5: tap primary, tap-to-place mandatory, drag optional, ghost outlines, 3-tier hints, 4–5 steps max; 6–7: same motor rules, 8-portion/optional drag, short read-aloud; 8+ not core | 4–5 asked to drag/precision; 6–7 stretch adds motor precision or timer |
| IA-C3 Richness source | SHOULD | Richness via choices/detail/cause-effect/voice/visuals/story/parent prompts, not motor difficulty | Difficulty raised by smaller/faster/more precise input |
| IA-C4 Safe failure/restart | MUST | Reset/undo, no penalty, calm return, replay; no dead end | Stuck state; forced restart; penalty for wrong drop |

## D. Accessibility

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| IA-D1 No reading required | MUST | Voice-over + icon/visual demonstration; text optional; captions match voice; Vietnamese natural/concrete | Text-only instruction; reading-dependent AC |
| IA-D2 Captions/audio | MUST | Captions for all speech; instructions voiced; independent voice/music/SFX volume + mute; no essential info by sound alone | Captions omitted; single master volume only; audio-only cue |
| IA-D3 Motion/flashing | MUST | Reduce-motion option; no flashing >3/sec; no sudden zoom/shake; calm animation | Flashing >3/sec; mandatory shake/zoom; no reduce-motion |
| IA-D4 Contrast/color | MUST | High contrast for interactables; color not only channel (shape/icon/pattern/audio); background subordinate | Color-only distinction; low contrast; small text |
| IA-D5 Parent/child boundary | MUST | Parent gate before settings/purchases/external links/invites; parent menus support keyboard/gamepad; not required for child play | Gate blocks child play; parent settings unguarded; keyboard-only required for child |
| IA-D6 Offline/device | SHOULD | Works offline; autosave; low-end device/browser check; install/launch states | Online required; no save; no low-end check |

## E. WCAG 2.2 floor (not certification)

Check relevance and evidence; project rules are stricter for 4–6.

| SC | Level | What it covers | Note |
|---|---|---|---|
| 2.5.8 Target Size (Minimum) | AA | 24×24 CSS px pointer targets with exceptions | Project ≥2 cm (~76 px at 96 dpi) is stricter; do not use 24 px as child threshold |
| 2.5.7 Dragging Movements | AA | Single-pointer non-dragging alternative unless dragging essential | Supports tap-to-place; project forbids required drag more broadly |
| 2.5.1 Pointer Gestures | A | Multipoint/path gestures need single-pointer alternative unless essential | Project forbids pinch/multi-touch in child flow |
| 2.3.1 / 2.3.3 | A / AAA | Three flashes or below threshold; animation from interactions (AAA) | Project requires reduce-motion and ≤3 flashes/sec |
| 1.2.2 Captions | A | Captions for prerecorded audio | Project requires captions for all speech |
| 1.4.2 Audio Control | A | Mechanism to pause/stop/adjust audio that plays automatically | Project requires independent volume/mute |
| 2.2.2 Pause, Stop, Hide | A | Moving/blinking content can be paused/stopped/hidden | Aligns with reduce-motion |

## F. Verification evidence

| Check | MUST/SHOULD | Evidence | Flag if |
|---|---|---|---|
| IA-F1 Mouse E2E | MUST | Full core flow with mouse; test ID/method | Only touch; no test |
| IA-F2 Touch E2E | MUST | Full core flow with single-finger touch (or documented pointer-equivalence test); test ID/method | Only mouse; no doc |
| IA-F3 Target/hit audit | MUST | Automated/viewport target-size/hit-area audit with method | No measurement; visual only |
| IA-F4 Forbidden/hover check | MUST | No hover-only required controls; forbidden gesture scan | Hover-only control; no check |
| IA-F5 Tap/drag paths | MUST | Tap-to-place baseline path + optional drag path | Drag-only; no fallback test |
| IA-F6 Accessibility evidence | SHOULD | Captions, reduce-motion/flash, contrast/color-not-only, volume, parent gate checks | None planned |
| IA-F7 Child playtest | MUST | 4-year-old can complete with hints, no reading, no frustration; parent co-play; precision/timing complaints | No playtest or wrong/too-old sample |
| IA-F8 Exception handling | SHOULD | Any exception has ADR/spec note + human UX/ECE approval | Silent exception |

## G. Open questions / hidden decisions

| Check | MUST/SHOULD | Evidence to look for | Flag if |
|---|---|---|---|
| IA-G1 Decisions recorded | SHOULD | Unresolved viewports/DPI, verification method, parent-gate boundary, age-band step caps, or source-conflict choices listed as open questions with recommended defaults | "Open questions: None" while material interaction/accessibility decisions are unresolved |

## H. Common false positives (avoid)

- Do not flag a **friendly non-essential animation** as mandatory; check whether reduce-motion is offered and whether it blocks play.
- Do not require WCAG AAA everywhere; cite applicability and level.
- Do not call **24 px** the project's child target minimum; project rule is ≥2 cm.
- Do not demand **drag** where tap-to-place is already provided and sufficient; drag is optional enhancement.
- Do not assert Fitts' law holds for young children as settled fact; flag source characterization if the spec repeats it (see `source-map.md`).
- Do not treat **absent harness implementation** as proof the design is bad; report missing test IDs/methods honestly.
- Do not invent numeric budgets (FPS, load ms, contrast ratios) unless they exist in project docs/tests; flag absence as an open question.