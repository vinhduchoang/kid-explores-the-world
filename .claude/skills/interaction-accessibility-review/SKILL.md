---
name: interaction-accessibility-review
description: Use when reviewing a feature spec, content flow, control layout, scene, interaction list, accessibility note, or verification plan for mouse/touch parity, motor access for ages 4–6, target size, tap-to-place fallback, forbidden gestures, transformation chains, WCAG 2.2 relevance, captions/reduce-motion, or parent gates in Kid Explores the World. Advisory; not WCAG certification or ECE/UX sign-off.
---

# Interaction & Accessibility Review

Advisory lens for whether a 4–6-year-old can operate the game with mouse or single-finger touch, without motor or sensory barriers, and whether the spec/verification proves it. It prepares findings for human UX/ECE/accessibility review and child playtest; it **cannot** certify WCAG conformance or sign gates.

Project documents are the source of truth. If this skill or a reference conflicts with `CLAUDE.md`, `docs/design/interaction-design-rules.md`, `docs/game-design.md`, `docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, an approved spec, or another current project document, **the project document wins**; report the conflict.

## When to use

Use for:

- Reviewing a feature spec, core-flow description, wireframe/control list, `content.md`, `ux.md`, or ACs for input parity, target sizes, drag/tap behavior, forbidden gestures, or transformation chains.
- Checking accessibility requirements: no-reading access, voice-over/captions, reduce motion/flashes, contrast/color-not-only, independent volume, pause/reset, parent gate boundary.
- Reviewing a verification plan for mouse E2E, touch E2E, target/hit-area audit, forbidden-gesture checks, and child playtest.
- Pre-review before human ECE/accessibility/UX review or a 4-year-old playtest.

Do not use as:

- A WCAG audit/certification, legal/accessibility compliance sign-off, or a substitute for ECE, child-safety, or playtest review.
- A test implementation or general spec-structure review (use `feature-spec-review` / `qa-traceability-review`).

## Inputs to read

**Required**

1. Target spec and linked UI/content/verification docs: `spec.md`, `content.md`, `ux.md`, `assets.md`, test/verification plan, playtest plan.
2. `docs/design/interaction-design-rules.md` (canonical parity, forbidden inputs, targets, drag, chains, age bands, §8 checklist, §9 verification).
3. `docs/game-design.md` (UX/accessibility principles, age bands, chains, sessions).
4. `docs/product-brief.md`, `docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, `docs/way-of-working.md`, `docs/testing/verification-harness.md`, `CLAUDE.md`.

**Optional / on demand**

- `references/rubric.md`, `references/output-contract.md`, `references/source-map.md`.
- Research dossier: `docs/researchs/skills/interaction-accessibility-review/research.md` + `sources.md`.

If required inputs are missing, state the limit; do not assume unlisted controls are accessible.

## Review workflow

1. **Frame the review.** Identify target age band (4–5 primary, 6–7 stretch), input surfaces (mouse web + touch mobile/tablet), viewports/DPI, scene/flow duration/steps, docs reviewed with status. State scope limits. Flag unresolved decisions hidden as "Open questions: None" (e.g., target viewports/DPI/device list, verification method, parent-gate boundary) and list them with recommended defaults.
2. **Map the interaction flow.** List every child-facing action and its input path: select, place, drag, cut/slice, confirm/reset/pause, parent settings. Check it forms a coherent transformation chain (observe/choose → prepare → transform → arrange → present) with one verb per step; no one-tap shortcut where a chain is required; richness is not motor difficulty.
3. **Check parity and fallback.** Every core action completable by click OR single-finger tap; tap-to-place fallback everywhere drag exists; drag optional (ghost outline, large handle, magnetic snap, forgiving overlap, return-to-origin + gentle hint, cancel/undo/reset); multi-piece arrangement has generous zone/ghost slots/auto-arrange fallback; no finger/cursor occlusion.
4. **Check forbidden inputs and layout.** No double-click, right-click, hover-only info, long-press, pinch/zoom, multi-touch, precision rotation, pressure, moving targets, timed reactions, tiny icons, long drags, or required drag. Targets ≥2 cm × 2 cm (prefer 2.5–3 cm primary/handles), hit area ≥ visual, spacing ~1 cm/half target, tray near drop zone, consistent positions. Check age bands: 4–5 taps primary, 4–5 steps max; 6–7 same motor rules with 8 portions/optional drag.
5. **Check accessibility.** Voice-over for every instruction/feedback; captions for all speech; core flow completable without reading; reduce-motion and reduce-flash/flashing ≤3/sec; high contrast; color not the only channel; independent voice/music/SFX volume + mute; pause/undo/reset; keyboard/gamepad for parent menus; parent gate before protected settings (not required for child play); low-end device/small viewport/offline/save.
6. **Check WCAG 2.2 relevance as a floor.** Note applicable criteria (2.5.8 target minimum 24×24 CSS px; 2.5.7 dragging alternative; 2.5.1 pointer gestures; 1.2.2 captions; 1.4.2 audio control; 2.2.2 pause/stop/hide; 2.3.1 flashes; 2.3.3 animation-from-interactions AAA) and applicability/limits. Project child rule (≥2 cm) is stricter and governs; WCAG is never a substitute for child-motor evidence or playtest. State no conformance claim.
7. **Check verification evidence.** Require ≥1 mouse E2E and ≥1 touch E2E for full core flow (or documented pointer-equivalence test), automated target-size/hit-area audit, no-hover-only controls, tap-to-place fallback, drag optional path, captions/reduce-motion/flashing checks, offline/save, low-end viewport/device, and 4-year-old no-reading/no-frustration playtest. Planned harness/tests are not evidence; flag missing IDs/methods.
8. **Validate findings.** Re-open lines; cite exact `file:line`, project rule/source ID; describe impact for 4–6; suggest a concrete interaction/test fix; state confidence; distinguish Fact / Inference / Recommendation.
9. **Write the report** with the output contract; deduplicate; list human gates, required tests, open questions, and limits.

## MUST checks

- [ ] Every core action completable with mouse click and single-finger touch; tap-to-place fallback everywhere drag exists; drag optional.
- [ ] No forbidden gestures (double-click, right-click, hover-only, long-press, pinch, multi-touch, precision rotation, pressure, moving targets, timed reactions, tiny icons, long drag, finger occlusion, required drag).
- [ ] Targets ≥2 cm × 2 cm (prefer 2.5–3 cm), hit area ≥ visual, generous spacing, tray near drop zone, predictable positions.
- [ ] Drag pattern (if offered): ghost outline, large handle, snap, forgiving overlap, return-to-origin + hint, cancel/undo/reset; multi-piece plate zone forgiving.
- [ ] Transformation chain/one verb per step; no one-tap shortcut where a chain is expected; 4–5 steps max for 4–5; 8-portion stretch only for 6–7; richness not motor difficulty.
- [ ] Accessibility: voice-over, captions for all speech, no reading required, reduce motion/flashes (≤3/sec), high contrast, color-not-only, independent volume/mute, pause/reset, keyboard/gamepad parent menus, parent gate for protected settings.
- [ ] WCAG 2.2 applicability checked as floor (not certification); project stricter rule wins; no conformance claim.
- [ ] Verification: mouse E2E + touch E2E full core flow (or documented equivalence), target/hit-area audit, forbidden gesture/hover check, tap/drag paths, captions/reduce-motion/flash evidence, offline/save, low-end viewport/device, child playtest 4yo.
- [ ] Every finding cites `file:line`, rule/source, impact for 4–6, concrete fix, confidence; no invented standards/budgets.

## SHOULD checks

- [ ] Parent gate boundary: accessibility toggles vs protected settings; child can pause/exit; no required reading in child flow; parent menu may use keyboard/gamepad.
- [ ] Small-screen/viewport layout has no overlap, occlusion, or edge traps; fixed tray/drop positions; no hidden required controls.
- [ ] Any exception has ADR/spec note and human UX/ECE approval (interaction rules §9).
- [ ] Source characterization is accurate (e.g., do not assert Fitts' law applies to young children without verified source; see source map note).

## MAY checks

- [ ] Suggest a simpler interaction alternative (tap-to-place, guided cut line, larger hit area, closer tray, auto-arrange).
- [ ] Propose a concrete test case/viewport/hit-area method or split a compound AC into testable checks.

Detailed checks and examples: `references/rubric.md`.

## Severity rubric

| Severity | Meaning | Examples |
|---|---|---|
| **High** | Blocks 4–6 usable access or violates a MUST interaction/safety rule. | Required drag/hover/long-press/multi-touch/timed reaction; target <2 cm or tiny icon; no tap-to-place where drag exists; no captions/voice or reading required; no reduce-motion/flash limit; parent gate missing/blocking child play; no mouse or touch verification path for core flow; one-tap shortcut replacing required chain or precision cutting; missing required child playtest. |
| **Medium** | Material gap in layout, scaffolding, accessibility, or verification to fix before approval. | Spacing/tray distance unclear; target size unspecified; ghost/snap/return hint incomplete; reduce-motion preference behavior undefined; parent-menu keyboard/gamepad unspecified; low-end/small-viewport evidence missing; 6–7 stretch adds motor demand; WCAG relevance not addressed. |
| **Low** | Clarity/consistency or optional improvement. | Minor wording, optional test suggestion, source-citation precision. |

Rules: severity reflects impact on a 4–6 child and approval, not reviewer effort; merge duplicates; unimplemented tests are not automatically High, but missing verification for a MUST/AC is; record unresolved product trade-offs as open questions with a recommended default.

## Output contract

```markdown
## Interaction & Accessibility Review — <FEAT-ID / artifact>

**Verdict:** ready for review | needs changes | blocked
**Scope:** <age band, input surfaces, viewports, files/status, steps/duration>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- [IA-H-01] `file:line` — **Issue:** ... **Rule/source:** ... **Why it matters for 4–6:** ... **Suggested fix:** ... **Confidence:** high|medium|low

### Medium / Low
- ...

### Required tests / evidence gaps
- <test ID or missing check, layer, method, expected evidence>

### WCAG 2.2 relevance (floor, not certification)
- <criterion → applicability/evidence/limit; project rule status>

### Human gates needed
- ECE/UX accessibility / child-safety / playtest — why; this review does not sign.

### Open questions / human decisions
- ...

### Limits of this review
- <not read/verified; no WCAG conformance claim; no playtest/ECE sign-off; advisory only>
```

Verdict: `ready for review` = no High/Medium findings in scope, ready for next human/reviewer gate (not approved); `needs changes` = one or more High/Medium; `blocked` = required input missing, normative conflict needs owner decision, or safe review impossible without human ruling.

## Evidence and confidence

- Cite exact `file:line` and governing project rule or verified source ID from `references/source-map.md`.
- Do not invent accessibility standards, WCAG criteria text, budgets, or study findings. Distinguish Fact / Inference / Recommendation; state confidence honestly.
- External docs are supporting guidance; project rules and current approved specs win. Flag citation/characterization problems for owner verification.

## Human escalation / cannot approve

Escalate when a finding needs ECE/accessibility judgment, WCAG conformance testing, child-safety/privacy review (parent gate), or a child/parent playtest. This skill cannot approve a spec, sign `MAN-*` gates, certify WCAG/accessibility compliance, or replace an independent human/agent reviewer.

## Conflict rule

1. Current project docs (especially `CLAUDE.md`, `docs/design/interaction-design-rules.md`, `docs/game-design.md`, `docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, approved specs/ADRs) win over this skill and external guidance.
2. If project docs conflict (e.g., WCAG 24 px vs project ≥2 cm), the stricter child rule governs and the conflict is reported; if two project docs conflict, flag for the owner.
3. If an external source is weaker or from a different population, project rules win; record the limitation.

## Maintenance

- **Version:** 1.1.1
- **Owner:** project (interaction/accessibility review support)
- **Last reviewed:** 2026-12-19
- **Next review:** 2027-12-19
- **Cadence:** every 12 months, or when `docs/design/interaction-design-rules.md`, WCAG, project accessibility/UX rules, or engine input handling change; also after a playtest/UX finding or eval failure.
- **Research dossier:** `docs/researchs/skills/interaction-accessibility-review/research.md` + `sources.md`
- **Eval:** `docs/researchs/skills/interaction-accessibility-review/eval.md`
- **Change log:** `CHANGELOG.md`