---
id: INTERACTION-RULES
title: "Interaction & Input Design Rules — Motorically Simple, Cognitively Rich"
status: approved
version: 4
owner: product
last_updated: 2026-12-21
---

# Interaction & Input Design Rules

> Applies to every scene, action, task, and module. It complements `docs/game-design.md` and must be reflected in each feature spec/AC/verification matrix. English is normative; Vietnamese child-facing copy/terms follow `docs/way-of-working.md`.

## 1. Core principle: motorically simple, cognitively rich

Children 4–6 should spend their effort on **thinking, noticing, choosing, sequencing, and storytelling**, not on fighting the input device.

- **Keep motor demand low:** large targets, one finger/click, short travel distance, tap-to-place fallback, forgiving drop zones, no timing pressure, no precision gestures.
- **Keep content rich and detailed:** multi-step transformation chains, visible state changes, choices, cause-effect, regional/cultural detail, voice-over, visual/audio feedback, parent prompts, and real-world transfer.
- **Do not confuse “rich” with “hard to control.”** Difficulty should come from observation/sequencing/decision-making, not from small targets, fast reactions, or tricky drags.
- **Prefer transformation chains over one-tap placement.** Example: cut a cake into **4 portions (MVP; 8 portions post-MVP)** → arrange portions on a plate → place the plate on the table — rather than “tap cake to place on table.”
- Each step has **one clear verb** (choose, place, cut, arrange, present), one primary target, and an immediately visible state change. Use 4–5 steps for a 4–5-year-old scene; 5–8 for 6–7 stretch; do not exceed the attention/session budget.

## 2. Input parity: mouse (web) + touch (mobile/tablet)

Every core action MUST be completable with **single tap/click** or **single-finger touch**; drag/mouse movement is an optional enhancement, never a requirement.

| Action | Mouse (web) | Touch (mobile/tablet) | Rule |
|---|---|---|---|
| Select/choose | Click | Tap | Primary; large hit area; no hover-only affordance |
| Place object | Click item → click target | Tap item → tap target | **Tap-to-place is mandatory fallback everywhere** |
| Drag object | Drag with generous drop zone | One-finger drag | Optional only; provide snap/ghost/tap alternative |
| Cut/slice | Click/tap on large guided cut line | Tap on large guided cut line | Guided + forgiving; tap-only baseline where specified (e.g., FEAT-004 MVP); drag optional only if spec allows; never free-precision cutting |
| Confirm/reset/pause | Click | Tap | Large buttons; no tiny icons; no double-click |
| Parent settings | Click/keyboard OK | Tap | Parent gate; not required for child play |

### Always forbidden in MVP child interactions

- Double-click, right-click, hover-only information, long-press, pinch/zoom, two-finger or multi-touch gestures, precision rotation, pressure sensitivity, cursor-chasing/moving targets, timed reactions, tiny close/settings icons, and drag across long distances.
- Requiring a drag where a tap-to-place alternative can work.
- Relying on the mouse pointer/finger obscuring the target (finger occlusion): keep drop targets visible and use ghost outlines/previews.

## 3. Target size, spacing, and layout

- **Minimum hit target: ≥2 cm × 2 cm equivalent** (≈76 CSS px at 96 dpi; verify on device); **prefer 2.5–3 cm** for primary actions and drag handles. Hit area ≥ visual size.
- Generous spacing: keep at least ~1 cm (or half a target width) between adjacent interactive targets; never pack targets edge-to-edge.
- Keep the object tray and drop zone **close together** (young children point more slowly and less accurately; 4–6-year-olds take almost twice as long with drag-and-drop as with tap — Yadav et al., 2021; see §7). Keep target positions consistent between attempts.
- Tray/items stay in fixed, predictable positions; drop zones have ghost outlines, labels/icons, and highlighted valid areas.
- No hidden required actions; no hover tooltips as the only instruction.

## 4. Drag, snap, and placement pattern

- **Tap-to-place is the baseline.** Drag is optional and must use: large drag handle, ghost outline, magnetic snap radius, forgiving overlap, and item return + gentle hint if dropped invalidly.
- No penalty for wrong drops: item returns to origin (or nearest valid slot) with a soft animation + voice hint.
- Allow cancel (tap empty area/again) and reset/undo; never trap an item in a bad state.
- For multi-piece arrangement (e.g., 4 cake slices on a plate in MVP; 8 post-MVP): use ghost slots or forgiving free-placement with a generous plate zone; auto-arrange/simplify if the child struggles; celebrate completion rather than judging neatness.

## 5. Transformation-chain pattern (content richness)

Use chains where the content naturally supports them:

**Observe/Choose → Prepare → Transform → Arrange → Present**

Examples:
- **Góc Tết Nhỏ:** choose hoa đào/hoa mai → arrange table/chairs → set tea tray → choose bánh chưng/bánh tét, guided pretend-cut into 4 portions (MVP; 8 post-MVP), arrange on plate with auto-arrange/simplify fallback → place plate + lantern on table.
- **Bến Thuyền Nổi:** choose/predict object → place in tank → observe float/sink → shape clay boat → load cargo → observe overload.
- **Rạp Bóng Đèn:** choose light/object → move light → observe shadow → change color/translucency → tell a shadow story.

Each chain step should:
1. Have one clear verb and one primary interaction;
2. Produce an obvious visual/audio state change;
3. Allow reset/undo and safe failure;
4. Be operable without reading (voice + icon + visual demonstration);
5. Fit a 5–8 minute activity (or 5–8 minutes for a multi-step culture corner).

## 6. Age-band implications

- **4–5 (pre-reader):** tap/click primary; tap-to-place mandatory; drag optional; ghost outlines; 3-tier hints; 4–5 steps max per scene; no timer/fail; targets ≥2 cm (prefer 3 cm).
- **6–7 (early reader, stretch):** same motor rules, but can add more pieces/steps (e.g., 8 cake portions post-MVP), optional drag, short optional text/read-aloud, two variables.
- **8+:** not MVP core; challenge cards only, still follow accessibility rules.

## 7. Research basis (references)

- NN/g — *Design for Kids Based on Their Stage of Physical Development*: 2×2 cm minimum touch targets for young children; accept tap where drag is requested; generous spacing. https://www.nngroup.com/articles/children-ux-physical-development/
- Hourcade, Bederson, Druin & Guimbretière (2004), *Differences in pointing task performance between preschool children and adults using mice* (ACM ToCHI): preschoolers are slower/less accurate with mice; larger targets help disproportionately. https://dl.acm.org/doi/pdf/10.1145/1035575.1035577
- Anthony et al. (2013), *Designing Smarter Touch-Based Interfaces for Educational Contexts*: young children struggle with drag-and-drop on touchscreens; design alternatives. https://lisa-anthony.com/wp-content/uploads/2013/04/anthony-et-al-jpuc2013.pdf
- Nacher et al. (2015), *Touch interaction for children aged 3 to 6 years*: touch performance improves with age; 4-year-olds need larger/forgiving targets. https://mintviz.usv.ro/publications/ijhcs2015.pdf
- Yadav, Chakraborty, Meena, Yadav & Mittal (2021), *Children's interaction with touchscreen devices: Performance and validity of Fitts' law* (30 children aged 4–10 using smartphones): ID–MT correlation was not strong or statistically significant (−.142 ≤ r ≤ .292), and the authors concluded that 4–10-year-old children's smartphone interaction does not obey Fitts' law; 4–6-year-olds took almost twice as long for drag-and-drop vs tap, so apps for this age should not require dragging icons and, where drag is used, targets should be larger and/or distances shorter. https://onlinelibrary.wiley.com/doi/abs/10.1002/hbe2.305
- Hiniker et al. (2015), *Touchscreen Prompts for Preschoolers*: developmentally appropriate gesture prompts (video/demonstration) help young children. https://dl.acm.org/doi/pdf/10.1145/2771839.2771851
- WCAG 2.2 — Target Size (Minimum) 2.5.8 and Pointer Gestures 2.5.1: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html · https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html
- Game Accessibility Guidelines — motor/input guidance: https://gameaccessibilityguidelines.com/full-list/

## 8. Checklist for every feature spec / review

- [ ] Can every core action be done with **one tap/click** and with **one-finger touch**?
- [ ] Is tap-to-place available everywhere drag exists? Are ghost outlines/snap/return-to-origin present?
- [ ] Are primary targets ≥2 cm (prefer 2.5–3 cm), spaced, and not under a finger/cursor?
- [ ] Is there **no** double-click/right-click/hover-only/long-press/pinch/multi-touch/precision-rotation/timed reaction requirement?
- [ ] Does the scene use a **multi-step transformation chain** where content supports it (not just one-tap placement)?
- [ ] Is richness delivered through detail/choice/cause-effect/voice/visuals/story/parent prompts rather than motor difficulty?
- [ ] Does the flow work mouse-only and touch-only on target viewports, offline, with captions/reduce-motion?
- [ ] Are completion/error/frustration and mouse-vs-touch parity tested in verification + kid playtest?

## 9. Verification requirements

- Each feature with UI interactions includes at least one **mouse E2E** and one **touch E2E** path (or a documented pointer-equivalence test) for the full core flow.
- Automated checks: target-size/hit-area audit, no hover-only required controls, tap-to-place fallback path, drag optional path.
- Human checks: 4-year-old can complete with hints, no reading; no frustration; parent co-play; no precision/timing complaints.
- Any exception requires an ADR/spec note and human UX/ECE approval.

## Changelog

- 2026-12-21 — v3 reworded §3 proximity rationale to remove the leftover unqualified Fitts's-law parenthetical; cites child pointing research (Yadav et al., 2021); aligned all examples with owner decision that MVP uses 4 cake portions (8 post-MVP); keeps all interaction rules unchanged.
- 2026-12-21 — v2 corrected the Yadav et al. (2021) citation in §7 to match the paper conclusion (ID–MT correlation not strong/significant; 4–10-year-olds' smartphone interaction does not obey Fitts' law; 4–6-year-olds slower with drag-and-drop than tap). No interaction-rule changes; the ≥2 cm rule remains independently supported.
- 2026-12-19 — v1 created from user feedback + child motor/input research; applies to all scenes/modules.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
