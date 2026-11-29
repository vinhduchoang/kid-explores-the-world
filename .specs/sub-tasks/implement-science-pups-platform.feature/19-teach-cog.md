# Step 19: Teach Cog

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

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

- [X] Teach Cog declares exactly 6 target words: robot, learn, shape, sort, color, toy
- [X] Teach stage: dragging toys into two bins records 4-6 examples
- [X] Guess stage: Cog produces the designed wrong guess deterministically (same result every run)
- [X] Correction: one more example flips the prediction; celebration plays; game completes
- [X] Drag-only input; no fail state or dead end
- [X] The game remains fully playable when Volcano Lab is disabled
- [X] Imports only `src/platform/contract/*` and its own files; update loops allocate nothing
- [X] `npm test src/games/teach-cog` passes

#### Subtasks

- [X] Write `manifest.ts` and `content/{lines,steps,targets}.ts`
- [X] Implement the deterministic classifier and correction rule in `classifier.ts`
- [X] Implement the phase machine in `logic.ts`
- [X] Implement `index.ts` mount/unmount with its own Phaser instance and `host.test`
- [X] Implement `TeachScene.ts` and the teach/guess/correct phase controllers with pre-created objects and drag input
- [X] Wire guide prompts, word moments, and the celebration through `GameHost`
- [X] Write `classifier.test.ts`, `logic.test.ts`, `content.test.ts`, and `independence.test.ts`
- [X] Run `npm run typecheck` and `npm test src/games/teach-cog`

#### Implementation Notes

- **Decomposition:** the pure core is `classifier.ts` + `logic.ts`; authored data lives in `content/`. The scene is split to honour the 200-line/50-line limits: `scenes/TeachScene.ts` (lifecycle, input router, phase host, test getters), `scenes/board.ts` (the one creation pass), `scenes/boardMotion.ts` (event-driven tweens only), `scenes/dragInput.ts` (one hit area + scene-level drag events), `scenes/phaseContext.ts` + `phaseContextAdapter.ts` (the narrow controller surface), `scenes/testAccess.ts` + `sceneTestProbe.ts` (E2E projections), and `scenes/feedbackTone.ts`. No extra public entry points; `index.ts` remains the only extension export.
- **Deterministic script:** four toys teach star-red→bin A, circle-red→A, square-blue→B, circle-blue→B (last bin B). The probe is a red triangle (bin A) with no triangle example, so the fallback predicts B and is wrong by design; the correction appends triangle-red→A, and the backward shape scan then predicts A. Randomness/clock use is asserted absent in `classifier.test.ts`.
- **Word moments:** `toy`, `shape`, `color`, `sort` after teach drops 1–4, `learn` after the guess, `robot` after the correction — exactly the six declared IDs. The scene records them in `wordsShown` for the E2E state.
- **No fail path:** a missed drop slides the toy home; every guide step is non-critical, and the auto-advance path calls the same acceptance method as a real drop, so the lesson always completes. No lives, penalties, timers, or star awards (the game's design defines no star count).
- **Layout:** toys sit in a 2x2 grid left of the bins and the bins are raised, keeping every interactive target clear of the bottom-centre DOM guide bubble (verified visually in Chromium; the earlier bottom toy row was covered by the bubble). Toys are 130 game px (104 CSS px at the 0.8 4:3 fit), bins 280x220, probe 180, replay 160 — all above the 120 game px needed for 96 CSS px at 4:3.
- **Scene efficiency:** no `update()` method exists; all images, bins, the probe, and the replay star are created once in `create()`, and phases only tween or show existing objects (CK-33). All game assets resolve through `host.assetUrl`; no text is drawn on the canvas.
- **`host.test`:** the game registers `state`, `targetRect`, and `complete` on the host-provided adapter record (the stable bridge-owned object). State exposes `phase`, `examples`, `exampleCount`, `probe`, `predictionBin`, `correctBin`, `designedWrong`, `completed`, `activeTargetId`, and `wordsShown`; target IDs cover each toy, both bins, `guess-toy`, `cog`, and `replay`.
- **Audio contract gap:** `GameHost` has no audio capability, so `scenes/feedbackTone.ts` synthesizes two very short original Web Audio tones for the drop and the correction. It is not a second effect table (no shared recipe data), imports no platform internals, and is silent when audio is unavailable. Both recipes are registered in `assets-src/provenance.json` `audioRecipes[]` (IDs `teachCogDropTone` and `teachCogLearnTone`; source `src/games/teach-cog/scenes/feedbackTone.ts`) and the limitation is recorded in `docs/game/teach-cog/design.md` §Feedback audio. A future host audio port could replace it.
- **Review iteration 2:** `index.ts` now reuses the shared contract `destroyPhaserGame` helper (the local destroy-await copy is deleted, unmount ordering unchanged); `independence.test.ts` pins the shared-helper call and the absence of the restated implementation. Swallowed audio failures now warn in DEV with the caught error (production stays silent), pinned by `scenes/feedbackTone.test.ts`. `audioProvenance.test.ts` scopes the exact SFX recipe set to recipes owned by `sfx.ts` and requires every recipe to come from an explicit reviewed source list; global recipe-ID uniqueness is unchanged. The provenance audio schema is strict (`id`, `sourceFile`, `description`, `license`, `date` only), so `origin`/`author` are not permitted fields for `audioRecipes[]`; `LicenseRef-Synthesized` carries that meaning.
- **Verification:** `npm run typecheck`, `npm run lint`, `npm test` (85 files / 715 tests), and `npm run build` are green; the build emits a lazy `teach-cog` chunk (18.14 kB / 5.89 kB gzip). A real Chromium smoke completed teach → wrong "blue bin" guess → correction → replay with the guide bubble/hub intact.
- **Out-of-scope finding:** the hub scene logs a `pageerror` on every game launch: `ClubhouseScene.handleShutdown` calls `station.disableInteractive()` after Phaser has destroyed `scene.sys`. Navigation and the hub survive, and this step's own teardown is guarded; the fix belongs to the hub owner (step 15).
- **Defense-in-depth input isolation:** `sceneConfig.ts` (called by `index.ts`) sets `input: { windowEvents: false }` so DOM guide clicks cannot be mirrored into the scene, and `sceneConfig.test.ts` pins the flag with mouse, touch, and keyboard left enabled.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | "Sometimes wrong" becomes random or non-deterministic | High | High | Pure rule-based classifier with no randomness; scripted probe; tests pin exact outputs |
| Risk | The guess never looks wrong after scripted examples | High | Medium | Scripted teach examples omit the probe's shape; classifier fallback yields the wrong bin; test asserts |
| Risk | Drag targets too small or misaligned | High | Medium | 96 px+ bin/toy targets; geometry resolver; E2E touch and mouse |
| Risk | The game couples to Volcano or shell internals | High | Low | Independent folder + source audit; test |
| Risk | Wrong guess feels like a failure | High | Medium | Cog is cheerful; correction is one extra example; no penalty; guide auto-advances if stuck |
| Risk | Scene leaks on unmount | Medium | Medium | Shared `destroyPhaserGame` contract helper + shutdown cleanup |