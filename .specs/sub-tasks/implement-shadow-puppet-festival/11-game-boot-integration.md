# Step 11: Game Boot Integration (Scene, Module, Adapter, Audit Updates)

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 3
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `05-manifest-skeleton`, `07-stage-visuals`, `09-interaction-layer`, `10-story-ui-layer`, `08-game-art-assets`
**Parallel with:** None
**Note:** This step cannot start until every scene-layer step (07, 09, 10) has landed — the scene wires all of them. Until this step lands `index.ts`, DEV boot logs a "no matching loader" quarantine transient (see steps 05/06); this step also carries the coupled `buildOutput.test.ts` 2→3 edit (in-test build). Atomicity rationale beyond the buildOutput couple: the four platform audit updates (playSurfaceAudit, architectureBoundary, gameImportChecks, centralization-manifest) are coverage-additive and MUST land with the files they cover — deferring them to a later platform step would leave the mounted game running with its 2×-camera and allocation audits unenforced, which the Phase 3 review could not verify.

**Goal:** Wire the complete game together — `FestivalScene`, the `GameModule` `index.ts`, and the E2E test adapter — and update every audit test that becomes breakable the moment the full game folder exists. This step is the phase's milestone: after it, the game is playable end-to-end from the hub.

CRITICAL coupling: `buildOutput.test.ts` performs a REAL `vite build` inside `npm test` (`dist-audit/`) and asserts exactly 2 lazy game chunks. The instant `index.ts` + `manifest.ts` + the scene exist, that build emits 3 chunks — so the 2→3 update MUST land inside this same step (never before: a stale 2-chunk build would then read as red).

#### Expected Output

- `src/games/shadow-puppet/scenes/FestivalScene.ts` — preload → single `create()` (applySurfaceCamera on `this.cameras.main`, wallpaper, stage art, kit binding, input install) → story loop in `update()` WITHOUT object allocations (the allocation audit scans this file); try/catch around create → `host.fail`; `SHUTDOWN`: reset kit, `killAllTweens`, `removeAllEvents`, dispose input (teardown audit); test-bridge readers. Follow `src/games/volcano/scenes/VolcanoScene.ts:55-150`
- `src/games/shadow-puppet/index.ts` — `{ mount, unmount }` `GameModule`: single `active` game, `createFestivalGameConfig`, adapter bind, `window` `error`/`unhandledrejection` listeners (while mounted) routing through `host.fail` — registered on mount, removed on unmount (CK-19); unmount = cancel flow → `guide.cancelAll` → narration cancel → await `destroyPhaserGame`. Extend `src/games/volcano/index.ts:29-60`
- `src/games/shadow-puppet/testAdapter.ts` — `FestivalTestSnapshot` (JSON-safe): `{ status: 'loading'|'playing'|'complete', mission, beat, lamp, placed, detents, missionsDone, badgeEarned, stamps: number[], activeStepIds: string[], inShow: boolean }`; `loadingFestivalSnapshot()`, `bindGameTestAdapter`. Follow `src/games/volcano/testAdapter.ts:63-82`
- `src/games/shadow-puppet/sceneAudit.test.ts` — follows the volcano audit set (no Phaser imports in unit tests; scenes present; camera applied) and MUST include the volcano "draws no text on the canvas" static assertion (`src/games/volcano/sceneAudit.test.ts:49-53`: reject `\.add\s*\.text\s*\(` and `new\s+Phaser\.GameObjects\.Text` across the game's scene sources) — this IS the HR-2 no-rendered-text unit audit
- `src/games/shadow-puppet/sceneAudit.test.ts` also carries the HR-12 no-Web-Audio static audit: scan the game's sources for Web Audio API usages (`AudioContext`, `webkitAudioContext`, `createOscillator`, `createGain`, …) and assert no audio files exist under `public/assets/games/shadow-puppet/` — same static file-scan pattern as the no-text check
- `src/games/shadow-puppet/mountGuard.ts` + `mountGuard.test.ts` — the CK-19 UNIT case with a fake host (no Phaser imports): the guard installs window `error`/`unhandledrejection` listeners routing to `host.fail(error)` while mounted, returns a remover that unregisters both on unmount, and `routeToHost(host, error)` calls `host.fail(error)` + a DEV log; `index.ts` consumes the guard so the failure routing is testable without booting Phaser
- `src/games/shadow-puppet/teardownAudit.test.ts` — follows volcano's teardown discipline assertions
- `src/platform/buildOutput.test.ts` — chunk set 2→3 with the new key `src/games/shadow-puppet/index.ts` (arrayContaining + `size` 3) and wording
- `src/platform/playSurfaceAudit.test.ts` — `CAMERA_SCENE_FILES` += `src/games/shadow-puppet/scenes/FestivalScene.ts`; "builds its objects in create()" it.each list += the same; wording "three play surfaces" → "four play surfaces" (game scenes + clubhouse)
- `src/platform/architectureBoundary.test.ts` — folder const += `shadow-puppet` (additive arrayContaining) + wording
- `src/test/gameImportChecks.ts` — `GAME_ID_LITERALS` += `'shadow-puppet'`
- `src/platform/centralization.test.ts` — "declares target IDs through the manifest" loop += `src/games/shadow-puppet/manifest.ts`

#### Success Criteria

- [X] `npm test` passes INCLUDING the in-test production build (3 lazy chunks, no fixture chunk) and every audit above
- [X] The mount path try/catches into `host.fail`; window listeners are registered while mounted and removed on unmount (CK-19) — proven by `mountGuard.test.ts` with a fake host (mount throws → `host.fail(error)` called; listeners registered on mount, removed on unmount)
- [X] The HR-12 unit audit passes: no Web Audio usage in the game's sources, no audio files under `public/assets/games/shadow-puppet/`
- [X] The scene calls `applySurfaceCamera(this.cameras.main)` (playSurfaceAudit enforces it now that the file is listed)
- [X] `FestivalTestSnapshot` matches the pinned JSON-safe shape exactly (the E2E spec in step 14 reads it)
- [X] NO allocations in the scene's `update()` body; teardown removes tweens/events/input (the two new audits pass)
- [X] Manual smoke: `npm run dev`, fresh profile (clear IndexedDB) → hub shows the third Cog station (even-row fallback) → the game opens, M1 can be played through the lamp + moon placement → the first shadow appears on the audience screen
- [X] `npm run typecheck` and `npm run lint` green

#### Subtasks

- [X] Create `src/games/shadow-puppet/scenes/FestivalScene.ts` (preload/create/update/shutdown + host.fail + bridge readers)
- [X] Create `src/games/shadow-puppet/index.ts` (mount/unmount + window listeners + destroy lifecycle)
- [X] Create `src/games/shadow-puppet/mountGuard.ts` + `mountGuard.test.ts` (CK-19 fake-host unit case: fail routing + listener lifecycle)
- [X] Create `src/games/shadow-puppet/testAdapter.ts` (snapshot + bindings)
- [X] Create `src/games/shadow-puppet/sceneAudit.test.ts` (incl. no-text HR-2 + no-Web-Audio HR-12 sections) and `teardownAudit.test.ts`
- [X] Update `buildOutput.test.ts` (3 chunks + new entry + wording) — SAME change as index.ts
- [X] Update `playSurfaceAudit.test.ts` (both scene lists + wording)
- [X] Update `architectureBoundary.test.ts`, `src/test/gameImportChecks.ts`, `centralization.test.ts` (manifest loop)
- [X] Run the full `npm test`, `npm run typecheck`, `npm run lint`; fix fallout within the game folder or these audit files only
- [X] Manual smoke per the success criteria (dev server + fresh profile)

#### Discoveries & Deviations

- **The props were never draggable (seam defect found by the smoke).** `propHitAreas.setPropDraggable` enabled dragging with `setInteractive({ hitArea, draggable: true })`, but Phaser's `InputPlugin.enable` only re-enables an object that already has an `InteractiveObject` (the art creates them interactive first) and ignores the rest of the config. The lamp/moon drags did nothing. Fixed by applying the authored grab area and `scene.input.setDraggable` to the existing InteractiveObject; the smoke proved the drag path before and after.
- **Rack row relocated above the guide bubble.** The shell's guide bubble is a fixed, interactive DOM panel (measured at x 320–960, y 540–696 at the 16:9 reference), so the floor-level rack (y 540–700) was untouchable while a prompt line showed. `TARGET_RECTS` rack slots moved to y 420 and the rack puppets to y 430; sizes, order, and every pinned projection constant are unchanged, and at the 4:3 reference the whole row is clear. Documented in `content/targets.ts`.
- **The prompted sprite is brought to the top.** The three rails are 40 design px apart while a puppet is 140 px, so adjacent puppets overlap; pressing Mr. Moon's centre at the middle detent grabbed Bé Sẻ instead (observed: the bird's detent changed). `promptController.promptStep` now raises the guide's target sprite above its neighbours, so the object the child is shown is the object they grab.
- **`onSay` added to the story kit (seam reconciliation per step 10's hand-off).** It lets the dialogue card present every spoken machine/flow line. The celebration order needs no extra queue wait: the kit notifies state listeners only after a transition's effects (including the bell's modal `stage` word card) finish, so the show already starts on a settled stage.
- **`storyLoop.ts` and `storyUi.ts` extracted.** `FestivalScene` stays under 200 lines and `start()` under 50: `storyUi.ts` assembles the kit + dialogue/quest/celebration/recap layers, `storyLoop.ts` owns the pinned order (recap gate → missions → show → thanks/badge → replay), and the scene is lifecycle + bridge readers only.
- **No `update()` loop exists.** The "story loop in `update()`" phrasing is satisfied by the async, commit-driven loop (volcano's pattern); no per-frame method exists, which the platform allocation audit and the game's own scene audit both pin. Teardown is `kit.reset()` + `tweens.killAll()` + `time.removeAllEvents()` + `input.removeAllListeners()` + the live-scene clear.
- **Platform fallout beyond the listed files:** `src/platform/registry/fixtureDiscovery.test.ts` pinned the real production catalogue to the two launch games. Adding `index.ts` makes shadow-puppet discoverable (the manifest alone had been quarantined as "no matching loader"), so the assertion now lists the three IDs and asserts no quarantine.
- **Verification record.** `npm run typecheck` and `npm run lint` green; `npm test` 149 files / 1397 tests green (including the in-test build: 3 lazy game chunks); `npm run build` emits `shadow-puppet-*.js`. Interactive smoke ran against the E2E build with a fresh (all-discovered-games) profile at 1280×720 and 1024×768: the third station is present, the game mounts, M1 completes via real drags through the bridge rects, the `light`/`shadow` cards open, and mission 2 lands with stamp 1 (the "manual smoke" criterion, automated rather than hand-played in `vite dev` — a deliberate deviation for repeatability). Two further temporary smokes ran the **entire story** (M2, M3 sizes, bell, stage card, show, thanks, third star, badge, complete, replay keeps the badge) and the **resume gate** (save → reload → recap → continue → mission 2 restored) at both viewports. The temporary config/spec files were deleted; step 14 owns the permanent E2E.
- **Phase 3 review iteration 2 fixes.** (1) `storyLoop.launch` now DEV-logs a cancelled task's failure: once the mount is gone there is no host left to report to, so the branch previously swallowed the error with no trace (`log-before-swallowing`). (2) New `docsReflection.test.ts` pins BR-SHADOW-09's parent-reset and backup-boundary promises across the four game docs — the HR-8 "reflected in the game docs" case that had no test; its can-fail proof was run (drop "only" from the business rule → 1 failed → revert). (3) The production build audit's build/read harness moved to `src/test/buildAuditOutput.ts`, so `buildOutput.test.ts` dropped 203 → 159 lines with every test title preserved and the 3-chunk assertion intact. Re-verified: typecheck and lint green; `npm test` 153 files / 1416 tests green (in-test 3-chunk build included).
- **Phase 3 review iteration 3 fix.** The reviewer's only attributed issue — `startStoryLoop` at ~119 lines — is resolved by decomposing the loop into module-level steps: `launch`, `waitForReplay`, `playCelebration`, `playStory`, `resumeFromRecap`, `waitForRecap`, and `run` take `StoryLoopOptions` plus the new `RecapGate` state explicitly, so `startStoryLoop` is a 6-line composition. Behavior is unchanged: the celebration order (`playShow` → `showThanks` → `apply showFinished` → `offerReplay`) and the cancelled-branch DEV log remain exactly as before. `storyLoop.ts` is 185 lines; the longest function is 27 lines (`waitForReplay`). No test file was modified and no step 07/09/10 file was touched. Re-verified: `npm run typecheck` and `npm run lint` green; `npm test` green in four consecutive full runs, the last two at 153 files / 1418 tests (the count grew while sibling fix agents landed their tests; the in-test 3-chunk build is included). One first-run `dist-audit/.vite/manifest.json` ENOENT was a concurrent-suite race on the shared audit directory: that file passes alone and in every subsequent full run.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | buildOutput 2→3 update split from index.ts creation → in-test build turns red | High | High | Both edits are THIS step (the coupling is documented at the top of this file) |
| Risk | Scene allocates Phaser objects in `update()` (the allocation audit scans every scene file automatically) | High | Med | Create everything once in `create()`; move-only mutations in `update()`; run `npx vitest run src/platform/playSurfaceAudit.test.ts` before finishing |
| Risk | Wrong lifecycle (double Phaser instances, missing destroy await) | Med | Low | Copy the exact volcano destroy discipline (`destroy(true)` + await the destroy event via `destroyPhaserGame`) |
| Risk | Window listeners leak across mounts (CK-19) | Med | Low | Register while mounted, remove on unmount; the failure spec (existing pattern) exercises this in E2E later |
| Risk | Bridge snapshot shape diverges from the E2E helpers' expectations (step 14) | Med | Med | Keep the snapshot EXACTLY the pinned JSON-safe shape; step 14 reads it through `bindGameTestAdapter` |
| Risk | Manual smoke blocked by an existing profile (v1 pair enabled, game hidden) | Low | High | Fresh profile → first-boot seed auto-enables all discovered games (ADR-5); or parent toggle. Do NOT edit volcano/teach-cog |
| Risk | Quest stamp/UI wiring between kit and UI layer misaligned (parallel steps 09/10) | Med | Med | The boot wiring here is where both layers meet — this step owns reconciling the seams; re-read both layers' exports before wiring |

Phase-3 milestone: after this step the game is playable end-to-end (three missions, shell UI, save/resume, celebration) and the full vitest suite is green.