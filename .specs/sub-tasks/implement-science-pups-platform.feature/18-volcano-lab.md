# Step 18: Volcano Lab

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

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

- [ ] Volcano Lab declares exactly 6 target words: magma, hot, volcano, lava, boom, rock
- [ ] Heat stage: three stone drags brighten the magma and enable eruption
- [ ] Eruption stage: the pulsing control erupts and awards the eruption star
- [ ] Cool-down stage: three water drags turn lava to rock, a flower sprouts, and the cool-down star is awarded
- [ ] Each stage awards exactly one star; no stage can award twice
- [ ] Replaying resets stages while persisted stars remain
- [ ] No fail states, timers that end a step, lives, or penalties
- [ ] The game imports only `src/platform/contract/*` and its own files
- [ ] Update loops allocate no new sprites/images
- [ ] The exported Phaser config uses FIT + CENTER_BOTH at 1280×720
- [ ] `npm test src/games/volcano` passes

#### Subtasks

- [ ] Write `manifest.ts` and `content/{lines,steps,targets}.ts`
- [ ] Implement the pure stage state machine in `logic.ts`
- [ ] Implement `index.ts` mount/unmount with its own Phaser instance and `host.test`
- [ ] Implement `VolcanoScene.ts` and the heat/eruption/cool-down stage controllers with pre-created objects
- [ ] Wire guide prompts, word moments, and star awards through `GameHost`
- [ ] Write `logic.test.ts`, `content.test.ts`, and `sceneConfig.test.ts`
- [ ] Run `npm run typecheck` and `npm test src/games/volcano`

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