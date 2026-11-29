# Step 18: Volcano Lab

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 5
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `09-extension-registry`, `13-guide-ui`, `17-game-hosting`, `04-original-assets`, `05-content-validation`, `02-contract-types-geometry`
**Parallel with:** `19-teach-cog`
**Note:** None

**Goal:** Implement the flagship Volcano Lab extension: heat → eruption → cool-down with drag interactions, six declared words, one star per stage, replayability, no fail states, and no imports outside the extension contract (BR-2, BR-7, BR-13; CK-16, CK-19, CK-21, CK-22, CK-33).

Implement under `src/games/volcano/`:
- `manifest.ts` (pure data, default export): `id: 'volcano'`, bilingual title/blurb (`Volcano Lab` / bilingual pair), `icon: '/assets/games/volcano/icon.svg'`, accent hex, `version: 1`, `targetWordIds: ['magma','hot','volcano','lava','boom','rock']`.
- `content/lines.ts`: keyed bilingual lines for intro, heat steps, eruption, cool-down, celebration, replay prompt, and word moments. Each has `display`, `mother`, optional `helper`/`repeat`/`keyWords`.
- `content/steps.ts`: `StepContent[]` (from step 05) for heat stone drags (non-critical), the eruption control (critical — stage completing), water drags (non-critical), and the celebration; each references a line ID and a target ID.
- `content/targets.ts`: game-space `TargetRect`s for stones/magma/eruption button/water/lava/flower on the 1280×720 base.
- `logic.ts` (pure, framework-free): state machine `heat → eruption → cool → complete`.
  - `addStone(state)` up to 3; magma brightens per stone; `canErupt` true at 3.
  - `erupt(state)` once, records the eruption stage star.
  - `addWater(state)` up to 3; lava darkens to rock; flower sprouts; records the cool-down star.
  - `heat` stage awards its star when the third stone is added.
  - `replay(state)` resets stages to heat without touching persisted stars.
  - Exactly one star event per stage; no fail/lives/timer fields.
- `index.ts`: default export `{ mount, unmount }`.
  - Mount creates its own container and `new Phaser.Game({ type: Phaser.AUTO, parent: host.root, width: 1280, height: 720, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, scene: [VolcanoScene] })`.
  - Build the scene with the host; `unmount` destroys the game with `destroy(true)` and awaits the `'destroy'` event.
  - Report `host.test` state/target rects/step completion when provided.
- `scenes/VolcanoScene.ts` + `HeatStage.ts`, `EruptionStage.ts`, `CoolDownStage.ts`:
  - Create all sprites/images once in `create()`; `update()` only mutates existing objects (no `add.sprite`/`add.image`).
  - Heat: drag hot stones into the magma chamber (3); each stone raises the magma texture state and rumble SFX; guide prompt targets each stone through `geometry.gameRectToViewport`.
  - Eruption: pulsing 96 px+ button; press triggers screen shake, smoke, lava flow, confetti, cheer; word moments for volcano/lava/boom via `host.guide.word`.
  - Cool-down: drag 3 water drops onto lava; hiss; lava becomes rock; flower sprouts; word moment for rock; celebration.
  - Every action is replayable; no timer ends a step; the guide owns escalation.
  - Stage completion awards exactly one star through `host.progress.awardStar(3)` and advances via guide step completion.

Tests:
- `src/games/volcano/logic.test.ts`: stage transitions; one star per stage; eruption requires 3 stones; cool requires eruption; replay resets stages; no fail states; exact word/target declarations.
- `src/games/volcano/content.test.ts`: local structural checks using `validateContent` shapes (6 target words, all line/word/target refs resolve, bilingual completeness).
- `src/games/volcano/sceneConfig.test.ts`: asserts the exported Phaser game config uses `Phaser.Scale.FIT` with `autoCenter: Phaser.Scale.CENTER_BOTH` and the 1280×720 landscape base (CK-20 unit row; the e2e usability spec later verifies real resize behavior).
- `src/platform/registry/volcanoDiscovery.test.ts` (or an added case inside the existing `discovery.test.ts`) with a real synthetic record mirroring this manifest: the folder ID matches the manifest ID and the manifest passes the schema.
- Source audit is deferred to step 22 (no shell imports, no per-frame allocation).

#### Expected Output

- `src/games/volcano/manifest.ts`
- `src/games/volcano/content/{lines,steps,targets}.ts`
- `src/games/volcano/logic.ts`
- `src/games/volcano/index.ts`
- `src/games/volcano/scenes/{VolcanoScene,HeatStage,EruptionStage,CoolDownStage}.ts`
- `src/games/volcano/{logic.test.ts,content.test.ts,sceneConfig.test.ts}`

#### Success Criteria

- [X] Volcano Lab declares exactly 6 target words: magma, hot, volcano, lava, boom, rock
- [X] Heat stage: three stone drags brighten the magma and enable eruption
- [X] Eruption stage: the pulsing control erupts and awards the eruption star
- [X] Cool-down stage: three water drags turn lava to rock, a flower sprouts, and the cool-down star is awarded
- [X] Each stage awards exactly one star; no stage can award twice
- [X] Replaying resets stages while persisted stars remain
- [X] No fail states, timers that end a step, lives, or penalties
- [X] The game imports only `src/platform/contract/*` and its own files
- [X] Update loops allocate no new sprites/images (no `update` method exists; only the create-time art factory allocates)
- [X] The exported Phaser config uses FIT + CENTER_BOTH at 1280×720
- [X] `npm test src/games/volcano` passes (4 files / 29 tests)

#### Subtasks

- [X] Write `manifest.ts` and `content/{lines,steps,targets}.ts`
- [X] Implement the pure stage state machine in `logic.ts`
- [X] Implement `index.ts` mount/unmount with its own Phaser instance and `host.test`
- [X] Implement `VolcanoScene.ts` and the heat/eruption/cool-down stage controllers with pre-created objects
- [X] Wire guide prompts, word moments, and star awards through `GameHost`
- [X] Write `logic.test.ts`, `content.test.ts`, and `sceneConfig.test.ts` (+ `sceneAudit.test.ts` for CK-33)
- [X] Run `npm run typecheck` and `npm test src/games/volcano`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Phaser drag events and guide target rects disagree | High | High | Compute rects through `geometry.gameRectToViewport` from the same scene objects; E2E drag uses `getTargetRect` |
| Risk | Star double-award on replay or repeated actions | High | Medium | Stars awarded only on stage-transition events in `logic.ts`; tests; `awardStar` caps |
| Risk | Scene leaks on unmount | High | Medium | `destroy(true)` + await destroy; scene `shutdown` removes tweens/timers/input |
| Risk | Text drawn on canvas violates bilingual rule | High | Medium | All visible words/lines through host guide/WordCard DOM overlays; no canvas text |
| Risk | Word moments block progression on a wrong choice | High | Medium | WordCard is no-fail and skippable; guide step completes after the card closes |
| Risk | The game imports a platform internal | High | Low | Only `src/platform/contract` imports; step 22 raw-source audit |
| Risk | Eruption is scary for a 4-year-old | Medium | Medium | Soft synthesized rumble, confetti, bright colors; manual TC-MAN-03 tone pass |

#### Implementation Notes

- **Decomposition.** The play state machine is pure (`logic.ts`, no Phaser or host import). The scene composes small collaborators: `stateController.ts` (state + the one star-award seam), `promptController.ts` (guide prompts + the active-step registry the bridge completes), `stepWait.ts` (one real Phaser drag/tap racing the guide's escalation), `wordMoments.ts` (line + shared word card per declared word), `viewport.ts` (the contract's `gameRectToViewport` against the measured canvas), `art.ts` (every sprite created once), `confetti.ts`, `resetVisuals.ts`, and `effects.ts`. Every function is under 50 lines and every module under 200.
- **Star semantics.** `logic.ts` carries one `star` event per stage-transition action and per-play `starred` flags; `stateController.apply` is the only caller of `host.progress.awardStar(STARS_PER_GAME)`. A fourth stone/water, a second eruption, a repeated action, or a replay therefore cannot double-award; `replay()` returns a fresh per-play state and never touches the persisted profile stars, which live in the shell store.
- **Target geometry.** All sprites are placed from `content/targets.ts`, and the guide/E2E rect resolver reads the live sprite bounds through `geometry.gameRectToViewport`, so a pulse follows a stone mid-drag and the E2E drag target is the same rect. The left stone column and right eruption/water column were kept clear of the shell's bottom-centre guide bubble and top-left home key; every interactive rect is at least 128 game px, i.e. 102.4 CSS px at the 4:3 witness scale of 0.8.
- **Word coverage.** All six declared words are surfaced as word moments (`WORD_MOMENTS`): `magma`/`hot` after the heat stage, `volcano`/`lava`/`boom` after the eruption, and `rock` after the cooling. The teach-cog design claims the two games yield 12 collectible IDs, so Volcano contributes all six rather than only the four described as full word moments in the step text. Every moment is skippable and can never strand the flow.
- **Audio limitation (contract gap, not a defect).** `GameHost` exposes `root`, `storage`, `narration`, `guide`, `progress`, `assetUrl`, `fail`, `exit`, and optional `test` — no SFX capability — and games may not import platform audio. The "rumble" and "hiss" are therefore expressed through the camera shake, magma/lava texture swaps, and guide narration; the synthesized `rumble`/`waterHiss` recipes remain shell-owned. Adding real game SFX would need a contract change outside this step.
- **Phaser in tests.** Phaser cannot be imported under jsdom (its canvas feature probe needs a real 2D context). `sceneConfig.test.ts` mocks the Phaser module with distinctive `Scale.FIT`/`CENTER_BOTH` values, proving the config reads the namespace instead of hardcoding. Pure logic/content have no Phaser import; `sceneAudit.test.ts` statically proves there is no `update` loop, only `art.ts` allocates scene objects, and no canvas text is drawn.
- **Shared teardown (review iteration 2).** `index.ts` now calls the contract's `destroyPhaserGame` instead of restating the destroy-await sequence, with unmount ordering unchanged; `teardownAudit.test.ts` guards the reuse.
- **Input isolation (Phase 3 discovery).** `sceneConfig.ts` sets `input: { windowEvents: false }` so page-level DOM clicks on the shell's guide overlay cannot be mirrored into the game, while canvas drag/tap input stays enabled, pinned by `sceneConfig.test.ts`.
- **E2E seam.** `mount` installs the live readers into the bridge-owned `host.test` record (`state`, `targetRect`, `complete`) and restores the loading answers on unmount. State is JSON-safe: status, stage, stones, water drops, `canErupt`, `hasFlower`, `starred`, and the active step IDs. `complete(id)` settles the same guide handle the stage is waiting on.
- **Discovery test placement (coordination deviation).** This step's parallel-coordination rule forbids editing `src/platform/registry/`. The required "real synthetic record mirroring this manifest" case therefore lives in `src/games/volcano/content.test.ts`: it runs the real manifest through `parseManifest` and `discoverGames` with a synthetic loader at `../../games/volcano/{manifest,index}.ts` and asserts folder-ID equality and zero quarantine. No platform file was touched.
- **Verification.** `npm run typecheck`, `npx oxlint --deny-warnings src/games/volcano`, `npm test` (70 files / 663 tests), and `npm run build` all pass; the build emits `volcano-*.js` as its own lazy chunk beside `teach-cog-*.js` and `phaser-*.js`. The repo-wide `npm run lint` is green for this step's folder; while step 19 was finishing, its temporary `.specs/scratchpad/teach-cog-smoke.mjs` (outside this step's scope) was the only remaining lint warning. While step 19 was still being written, the only typecheck errors were in its files; after it finished, the whole-tree gates were green. Two temporary Playwright smokes (both deleted afterwards) exercised the real module with a fake host. The first drove the same adapter/step IDs step 24 will use: the canvas was 1280×720, the guide target rects resolved to viewport pixels (including after a 1024×768 resize, where the smallest interactive rect stayed above 96 CSS px), the nine prompts ran heat → eruption → cool → celebrate → replay, all six word moments fired, exactly three stars were awarded with `max: 3`, the replay returned to heat with zero counters, and `unmount` removed the canvas while calling `guide.cancelAll()`/`narration.cancel()` with zero page errors. The second performed a real `page.mouse` drag from the `stone-1` rect to the `magma` rect: the state advanced to one stone and the next guide prompt appeared, proving the Phaser drag wiring and the shared target geometry under real pointer input.