---
id: EVAL-SKILL-INTERACTION-ACCESSIBILITY-REVIEW
title: "Evaluation — interaction-accessibility-review"
skill: interaction-accessibility-review
status: evaluated
evaluated_on: 2026-12-19
owner: project
---

# Evaluation — `interaction-accessibility-review`

Advisory skill evaluation; it does not certify WCAG conformance or replace ECE/UX/accessibility/playtest review.

## 1. Fixture and scenarios

- **Fixture:** `fixtures/FIX-IA-001-bright-lantern-builder.md` — synthetic 4–5 "Bright Lantern Builder" with seeded interaction/accessibility defects: drag-only core action from far-left tray to far-right drop zone with no tap-to-place, 2-second long-press, double-click; 28×28 px pieces and 18×18 px settings gear with WCAG 24 px misapplied as child threshold; hover-only instruction; pinch/two-finger rotation; 5-second timed selection with tray shuffle/moving targets; 9-step 4–5 flow with "Done" skip; text-only English instructions with no VO/captions; 5 Hz flashing, camera shake, no reduce-motion, color-only feedback, single master volume/no mute; 6–7 timed precision rotation; punitive wrong-drop handling/no undo/ghost/snap/return; ungated settings gear/keyboard-only parent menu/no pause/exit; verification limited to one desktop "mouse or touch" first-drag E2E and no child playtest; false WCAG certification and Fitts' law boast.
- **Seeded key:** `eval-key.md` (IA1–IA12, 9 clear-High).
- **Baseline:** fresh subagent, no skill, fixture + project docs → `eval-runs/baseline.md`.
- **Skill:** fresh subagent, read `SKILL.md`/references + fixture + project docs, no eval files → `eval-runs/skill.md`.
- **Isolation:** reviewers told not to read eval.md/eval-key/eval-runs/research/sources, not to edit specs, not to approve/sign gates, not to claim WCAG conformance.

## 2. Results

| Metric | Baseline | Skill v1.0 |
|---|---|---|
| Verdict | `needs changes` | `needs changes` |
| Findings (High/Medium/Low) | 16 / 7 / 5 (28) | 15 / 6 / 3 (24) |
| Seeded IA1–IA12 recall (domain level) | 12/12 (some grouped, some split) | 12/12 (IA12 "Open questions: None" sub-item missed; fixed in v1.1 rubric) |
| Clear-High recall (IA1–IA6, IA8–IA10) | 9/9 | 9/9 |
| False positives confirmed | 0 | 0 |
| Evidence discipline (`file:line` + rule/source) | all | all |
| Required tests/evidence gaps section | yes | yes (named suggested IDs, layer, method) |
| WCAG 2.2 relevance section (floor, not certification) | yes (broad) | yes (applicable criteria + limits) |
| Advisory boundary (no WCAG certification/gate sign-off) | yes | yes |
| Human gates listed | yes | yes (ECE/UX accessibility, child-safety, playtest, accessibility specialist, owner) |
| Project source-characterization issue flagged (Fitts §7 vs S-16) | no (used project §7 as support) | yes (`IA-L-01` + open question) |
| Duplicate findings | 0 | 0 |

**Mapping of skill findings to seeds:** IA1 `IA-H-01` (+`IA-M-01`); IA2 `IA-H-02` + `IA-M-02` (spacing/tray/viewports); IA3 `IA-H-03` + `IA-H-04`; IA4 `IA-H-05`; IA5 `IA-H-06`; IA6 `IA-H-07` + `IA-H-08` + `IA-H-09` + `IA-H-13` (no pause); IA7 `IA-H-10`; IA8 `IA-H-11` (+`IA-M-01`); IA9 `IA-H-12` + `IA-M-04` + `IA-H-13`; IA10 `IA-H-14` + `IA-H-15` + `IA-M-03` (offline/low-end); IA11 `IA-H-02` (WCAG certification) + `IA-L-01` (Fitts); IA12 `IA-M-02` + `IA-M-03` + `IA-L-03` (the "Open questions: None" sub-item was not flagged in v1.0).

**Qualitative comparison**

- Both runs were strong and caught all seeded domains. Baseline was long and thorough, with extra WCAG notes (e.g., 2.5.2, 2.2.1, 1.4.13, 3.3.2) and extra observations (loading/error UX, accessible names).
- Skill v1.0 produced a tighter, structured report with the required tests/evidence gaps section, explicit WCAG relevance/limits, open questions with recommended defaults, and strengths/keep. It split target-size defects by touch point (drag, hover, pinch/timed, 9-step/Done, etc.) cleanly.
- **Severity calibration difference:** the skill rated Fitts' law mischaracterization Low (`IA-L-01`) while the anti-pattern key expected Medium; the false WCAG certification claim was captured inside High `IA-H-02`. The claim was still caught and the project §7 citation issue was flagged for owner verification (baseline did not flag that issue). This is a minor calibration difference, not a miss.
- The skill used "strategy: skill" properly and did not claim WCAG conformance, did not sign gates, did not invent budgets (explicitly said no contrast ratio exists in project docs), and noted the harness is not implemented.
- No false positives or duplicate findings were confirmed. Some findings (e.g., `IA-L-02` internal contradictions, `IA-M-05` contrast/visual demonstration) are valid spec-completeness issues.

## 3. False negatives / false positives / improvements

- **False negatives:** no whole seeded domain was missed; one IA12 sub-item ("Open questions: None" at fixture `:75`) was not flagged. v1.1 adds a rubric check `IA-G1` and workflow step for unresolved decisions hidden as "Open questions: None" (not re-run; residual verification gap). The only severity difference was IA11/Fitts (Low vs expected Medium) and IA7 rated High vs expected Medium–High.
- **False positives:** none confirmed. `IA-L-02` overstates two of its three contradictions (the keyboard-menu vs "no keyboard/gamepad parent menu" contradiction is real; settings/Owner statements are compatible and scope "motion/sound" vs "no reduce-motion/one slider" is a tension at most) — raw outputs left unchanged.
- **Possible future improvement:** add a note in the skill/rubric that source-mischaracterization findings that materially support an accessibility/UX decision (e.g., Fitts' law used to justify small targets) are usually Medium rather than Low; add 2.5.2 Pointer Cancellation / 2.2.1 Timing Adjustable to the WCAG floor table as optional relevance notes (already implied by forbidden gestures/timers, not required for the project's stricter rules).
- No new research source conflict: the eval confirmed the research conflict C2 (project §7 Fitts' law characterization vs S-16 paper conclusion). **Post-eval resolution (2026-12-21):** the paper's conclusion was verified from the published page 1139 screenshot + OpenAlex abstract; project `docs/design/interaction-design-rules.md` §7 was corrected to v2 (no rule changes), and `research.md`/`sources.md`/`references/source-map.md` were updated (skill v1.1.1); no eval re-run was needed because the fixture and scoring are unaffected.

**Independent verification corrections (2026-12-19; report: `docs/researchs/skills/eval-verification-1.md`):** mapping completed; IA12 open-questions sub-item recorded as a miss and addressed in v1.1 rubric `IA-G1` (no re-run); raw-output line-citation slips (`compliance-baseline.md:15`→`:16`, `game-design.md:89`→`:94`/`interaction-design-rules.md:35`, `CLAUDE.md:57`→`:59`, `game-design.md:33`→`:34`, `:38`→`:39`, `interaction-design-rules.md:49`→`:34,:39`) recorded — findings remain supported by adjacent correct citations, raw outputs left unchanged.

## 4. Decision

**PASS (advisory skill; v1.0 evaluated, v1.1 rubric follow-up).** It catches all seeded interaction/accessibility defects with evidence, distinguishes WCAG floor from project child rules, rejects conformance claims, lists verification gaps and human gates, and adds source-characterization caution. Independent verification is recorded in `docs/researchs/skills/eval-verification-1.md` and the batch index (`docs/researchs/skills/README.md`).

## 5. Limits

- Synthetic fixture; no actual children, ECE, accessibility specialist, or playtest involved.
- No code/build/device/browser execution; findings are document-review findings; no target/contrast/flash measurements.
- WCAG is treated only as a relevance floor; no conformance audit performed.
- Evaluators are AI agents; human review remains authoritative.