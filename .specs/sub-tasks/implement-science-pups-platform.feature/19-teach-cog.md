# Step 19: Teach Cog

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 5
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `13-guide-ui`, `17-game-hosting`, `04-original-assets`, `05-content-validation`, `02-contract-types-geometry`
**Parallel with:** `18-volcano-lab`
**Note:** None

**Goal:** Implement the Teach Cog extension: drag-only teach → deterministic sometimes-wrong guess → correction → celebration, six declared words, no fail state, and full independence from Volcano Lab (BR-2, BR-7, BR-13; CK-16, CK-19, CK-21, CK-23).

Implement under `src/games/teach-cog/`:
- `manifest.ts` (pure data): `id: 'teach-cog'`, bilingual title/blurb, `icon: '/assets/games/teach-cog/icon.svg'`, accent, `version: 1`, `targetWordIds: ['robot','learn','shape','sort','color','toy']`.
- `content/lines.ts`, `content/steps.ts`, `content/targets.ts`: bilingual lines for teach, guess, correction, celebration; steps for dragging toys to bins (non-critical) and the correction (critical-lite: non-critical so the guide auto-advances, but the phase must still complete); target rects on the 1280×720 base.
- `classifier.ts` (pure, deterministic):
  - Input examples `{ shape: 'circle'|'square'|'triangle'|'star'|'hexagon'; color: 'red'|'blue'; bin: 'A'|'B' }[]` and a probe toy.
  - Rule: predict from the most recent example sharing the same shape; if none, fall back to the most recent example's bin; if no examples, default to bin A.
  - Designed to be confidently wrong on a fixed probe: after the scripted teach examples, a `triangle` probe with no triangle example predicts the last example's bin, which the scripted bin layout makes wrong.
  - `learn(examples, correction)` appends the corrected example so the next prediction flips; deterministic and pure (no randomness).
- `logic.ts` (pure): phase machine `teach → guess → correct → celebration`; `addExample` limits to 4-6 examples; `guess` returns the classifier output and whether it is designed-wrong; `correct` appends an example and completes; `replay` resets the phases; no fail/lives/timer fields.
- `index.ts`: default export `{ mount, unmount }`; own container + own Phaser instance (`Scale.FIT`, 1280×720); `unmount` destroys with `destroy(true)` and awaits `'destroy'`; exposes `host.test` state/targets/step completion.
- `scenes/TeachScene.ts` + `TeachPhase.ts`, `GuessPhase.ts`, `CorrectPhase.ts`:
  - Create all objects once in `create()`; `update()` only mutates (no `add.sprite`/`add.image`).
  - Teach: drag 4-6 shape/color toys into two bins; each drop records an example and plays a soft SFX; guide prompt per toy.
  - Guess: a new toy appears; Cog announces a bin (speech bubble + bilingual line); the prediction is designed to be wrong; no penalty.
  - Correct: the kid drags one more example into the correct bin; Cog "learns", celebrates; six words are surfaced through word moments (robot, learn, shape, sort, color, toy).
  - Drag-only input; no physics; no timers ending a phase.

Tests:
- `src/games/teach-cog/classifier.test.ts`: same inputs always produce the same output; the designed probe is wrong after the scripted teach examples; after `learn(correction)` the same probe predicts the corrected bin; no examples defaults deterministically.
- `src/games/teach-cog/logic.test.ts`: phase progression teach → guess → correct → celebration; a wrong guess does not fail or dead-end; correction completes; replay resets; 6 declared words.
- `src/games/teach-cog/content.test.ts`: bilingual completeness, line/word/target resolution, 6 target words.
- `src/games/teach-cog/independence.test.ts`: source scan proves no import of `../volcano` or any shell internal (also covered by step 22).

#### Expected Output

- `src/games/teach-cog/manifest.ts`
- `src/games/teach-cog/content/{lines,steps,targets}.ts`
- `src/games/teach-cog/classifier.ts` and `logic.ts`
- `src/games/teach-cog/index.ts`
- `src/games/teach-cog/scenes/{TeachScene,TeachPhase,GuessPhase,CorrectPhase}.ts`
- Tests: classifier, logic, content, independence

#### Success Criteria

- [ ] Teach Cog declares exactly 6 target words: robot, learn, shape, sort, color, toy
- [ ] Teach stage: dragging toys into two bins records 4-6 examples
- [ ] Guess stage: Cog produces the designed wrong guess deterministically (same result every run)
- [ ] Correction: one more example flips the prediction; celebration plays; game completes
- [ ] Drag-only input; no fail state or dead end
- [ ] The game remains fully playable when Volcano Lab is disabled
- [ ] Imports only `src/platform/contract/*` and its own files; update loops allocate nothing
- [ ] `npm test src/games/teach-cog` passes

#### Subtasks

- [ ] Write `manifest.ts` and `content/{lines,steps,targets}.ts`
- [ ] Implement the deterministic classifier and correction rule in `classifier.ts`
- [ ] Implement the phase machine in `logic.ts`
- [ ] Implement `index.ts` mount/unmount with its own Phaser instance and `host.test`
- [ ] Implement `TeachScene.ts` and the teach/guess/correct phase controllers with pre-created objects and drag input
- [ ] Wire guide prompts, word moments, and the celebration through `GameHost`
- [ ] Write `classifier.test.ts`, `logic.test.ts`, `content.test.ts`, and `independence.test.ts`
- [ ] Run `npm run typecheck` and `npm test src/games/teach-cog`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | "Sometimes wrong" becomes random or non-deterministic | High | High | Pure rule-based classifier with no randomness; scripted probe; tests pin exact outputs |
| Risk | The guess never looks wrong after scripted examples | High | Medium | Scripted teach examples omit the probe's shape; classifier fallback yields the wrong bin; test asserts |
| Risk | Drag targets too small or misaligned | High | Medium | 96 px+ bin/toy targets; geometry resolver; E2E touch and mouse |
| Risk | The game couples to Volcano or shell internals | High | Low | Independent folder + source audit; test |
| Risk | Wrong guess feels like a failure | High | Medium | Cog is cheerful; correction is one extra example; no penalty; guide auto-advances if stuck |
| Risk | Scene leaks on unmount | Medium | Medium | `destroy(true)` + await destroy; shutdown cleanup |