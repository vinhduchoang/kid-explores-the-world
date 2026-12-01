# Step 09: Interaction Layer (Story Kit, Prompts, Drag + Snap, Mission Controllers)

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 3
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `02-projection-science`, `03-content-modules`, `06-story-machine-save`
**Parallel with:** `10-story-ui-layer`
**Note:** Parallel-safe: this step creates `scenes/storyKit.ts`, `scenes/promptController.ts`, `scenes/dragControls.ts`, `scenes/missionStages.ts`, plus the pure `dragRules.ts` + `dragRules.test.ts` at the game root; step 10 creates the four UI files. Neither imports the other's new files — shared contracts are the machine's event/effect types (step 06), the content IDs (step 03), and `projection.detentFor` (step 02). The boot step (11) is the only consumer of both.

**Goal:** Build the scene's interaction spine: the story-machine seam, guide prompting, three-detent drag-and-snap input, and the per-mission controllers that turn drops into machine events — so the three missions become mechanistically completable.

Follow `src/games/volcano/scenes/{stageKit,promptController,stepWait}.ts` and adapt `src/games/teach-cog/scenes/dragInput.ts:42-105` (add the detent snap + wobble at `DRAG_END`). All guide traffic flows through `host.guide`; the game renders no text.

#### Expected Output

- `src/games/shadow-puppet/scenes/storyKit.ts` — THE one scene-facing seam (follow `volcano/scenes/stageKit.ts:69-97`): holds pure `StoryState`, `apply(event)` runs `storyMachine.advance` and dispatches typed effects — `say(lineId)` → `host.guide.say`; `word(wordId)` → `host.guide.word(wordId)` (honor its returned card-collected/cancel result); `awardStar(mission)` → `host.progress.awardStar(3)`; `save` → `storySave.commit` awaited exactly once per commit; `celebrate` → celebration trigger; plus reset/replay, `viewportRect`, `completeStep`
- `src/games/shadow-puppet/scenes/promptController.ts` — follow volcano's: `prompt()` wrapping, `gameRectToViewport` target rects, `completeStep`, `activeStepIds`; critical flags come from `content/steps.ts` (critical steps wait indefinitely; non-critical auto-advance after the guide's ghost-hand demo)
- `src/games/shadow-puppet/scenes/dragControls.ts` — scene-level `DRAG_START`/`DRAG`/`DRAG_END` installed once in `create()`, removed on teardown; one active object, `bringToTop`, non-active made non-interactive, custom hit areas in texture px = design px × `SURFACE_RENDER_SCALE`. On `DRAG_END`: correct home rail → snap-tween to the nearest detent (via `projection.detentFor`) then emit the committing machine event; wrong rail → wobble-and-return tween + guide re-prompt (`wrongDrop`, animated by the scene, machine state unchanged); a `dragTo` guard lets the guide's ghost-hand demo animate without emitting commits
- `src/games/shadow-puppet/scenes/missionStages.ts` — one controller per mission: step waits, drop → machine event via the kit, missionDone + quest stamp, and the mission-specific rules:
  - M1 lamp-first: placing Mr. Moon before the lamp leaves the moon hanging with NO shadow and the lamp prompt active (critical: lamp, first shadow)
  - M2 rack: rabbit and bird start in the rack, each drags to its rail at the default middle detent; three medium shadows at three heights
  - M3 sizes + bell: ghost outlines show the target composition; sliding to the matching detent fills the outline gold; all three matched → bell glows; premature bell tap → wobble, size-match stays active (critical: first size match, bell)
- `src/games/shadow-puppet/dragRules.ts` + `dragRules.test.ts` — PURE drop-decision rules (no Phaser imports): home-rail → `snap` + nearest detent via `projection.detentFor(x)`; wrong rail → `wobble-return` with state unchanged; the `DRAG_END` handler in `dragControls.ts` consumes these rules so the decision itself is unit-testable (CK-14)

#### Success Criteria

- [X] The kit is the only scene-facing seam; effects are dispatched per the machine's typed effect list — scene code re-implements no machine rule (rubric `Story Shell Seam Quality`)
- [X] One `save` effect ⇒ exactly one awaited `storySave.commit` per committed action (rubric `Code Quality & Convention Adherence` contrast)
- [X] `word` effects route through `host.guide.word` and re-check cancellation when a card was skipped/collected
- [X] Drag ends on the correct rail snap to the nearest of `360/460/600`; wrong rail wobbles and returns with a guide re-prompt and unchanged machine state (HR-9)
- [X] M1 lamp-first rule holds; M2 and M3 flows reach missionDone with the pinned word moments firing through machine effects
- [X] `dragRules.test.ts` passes — wrong-rail → wobble-return and home-rail → snap-to-detent covered as pure cases (no Phaser imports; CK-14)
- [X] No allocations in `update()` bodies; input listeners are removable (teardown audit in step 11)
- [X] `npm run typecheck` and `npm run lint` green; full `npm test` stays green

#### Subtasks

- [X] Create `src/games/shadow-puppet/scenes/storyKit.ts` (state holder + typed effect dispatcher)
- [X] Create `src/games/shadow-puppet/scenes/promptController.ts`
- [X] Create `src/games/shadow-puppet/dragRules.ts` + `dragRules.test.ts` (pure drop/snap decisions)
- [X] Create `src/games/shadow-puppet/scenes/dragControls.ts` (snap/wobble/dragTo guard — consumes `dragRules`)
- [X] Create `src/games/shadow-puppet/scenes/missionStages.ts` (three controllers + mission rules)
- [X] Cross-check every effect type handled vs the machine's effect union (typecheck enforces exhaustiveness)
- [X] Run `npx vitest run src/games/shadow-puppet/dragRules.test.ts`, `npm run typecheck`, `npm run lint`

#### Discoveries & Deviations

- **M2 slide semantics decided (Phase-2 review note).** A puppet placed during mission 2 is locked: `isPuppetDraggable` arms only the two unplaced rack puppets, and a release on a placed puppet returns wobble-return without an event. Mission 2 therefore keeps the brief's three medium shadows, and the machine's permissive `m2-rack` detent guard stays unused by design. Pinned by `dragRules.test.ts` ("arms the two unplaced rack puppets in mission 2 and locks the placed moon", "wobbles a release of a puppet the state has not armed").
- **Placement vs slide detent rule refined.** The sub-task wording says "nearest detent" on every drop. A first placement always lands at the machine's `DEFAULT_DETENT` (middle), because `advancePuppetPlaced` sets the middle depth and the brief requires three medium M2 shadows; only a slide on an already-placed puppet snaps through `detentFor(x)`. This keeps the tween target, the committed state, and the projected shadow in agreement.
- **Rack-exit word moment reported at the commit.** `puppetLeftRack` (the M2 `puppet` card) fires just before the first committed rack placement, not at `DRAG_START`: the platform word card is a full-screen modal, so opening it mid-drag would interrupt the child's finger. The machine guards the moment and never replays it.
- **The flow stops at the `show` beat.** `runFestivalMissions` resolves true when the bell is accepted. Step 11 plays the celebration (step 10), applies `showFinished` (thanks, badge, third star, `celebrate` effect), and offers replay through the machine's `replayStart` event applied via `kit.apply`.
- **Guided/externally completed steps perform their authored action.** A guide auto-advance or an E2E `complete(id)` settles a step as `advance`; the flow then animates the authored drag and applies exactly one machine event, so the bridge cannot desync the machine. A guide demo takes ownership of a prop from an in-flight child drag (`active = null`), so the two motions never fight and no demo promise can hang.
- **File-size splits (200-line rule).** The named modules stay as the entry points; focused siblings were extracted: `dragTweens.ts` (snap/wobble/demo tweens), `propHitAreas.ts` (texture-px grab areas + draggable toggle), `storyPorts.ts` (effect ports + DEV-swallow logging), `shadowKitTypes.ts` (the seam contract), `missionSteps.ts` (step waits + demo/commit actions), and `stageSync.ts` (committed state → art/shadows/ghosts/bell). The pure effect dispatcher lives at the game root as `storyEffectDispatch.ts` so the save/word/cancellation discipline is unit-tested without Phaser (CK-14).
- **Recorded deviation: game-local viewport math.** `promptController.ts` restates volcano's canvas/sprite → viewport conversion because D3 freezes the contract and R15 freezes Volcano Lab; a game may not import another game's folder. When a future task opens the contract, this should move beside `gameRectToViewport` (same reasoning as the recorded `motionPreference` copy in step 07).
- **Save teardown safety.** `kit.reset()` is the SHUTDOWN cleanup and deliberately keeps the committed run state: a `save` effect still resolving when the child navigates must persist that state, never a fresh replacement. A transition queued behind a word card is skipped once the kit is disposed, so it cannot touch a torn-down stage.
- **Extra unit test.** `storyEffectDispatch.test.ts` (6 cases) proves one save effect → one awaited save, a skipped card still reaches the save, and navigation keeps the star and the save — the kit-side halves of HR-5/HR-6 that scene code cannot unit-test (CK-14).
- **Verification.** `npx vitest run src/games/shadow-puppet` 223 passed (18 new interaction cases); `npm run typecheck` and `npm run lint` green; full `npm test` 145 files / 1361 tests green; `npm run build` green.
- **Phase-3 review iteration 1 fix.** The superseded-demo promise now settles: the token bookkeeping moved into the pure `demoGate.ts` (`begin` settles a pending demo with `false` before the new demo takes over; `complete` ignores stale tokens; `cancel` settles on dispose), and `dragControls.dragTo` consumes it, making the seam doc true. The unused `ShadowKitOptions.initialState` option and the redundant `ShadowStoryKit.replay()` alias were deleted — the real restore path stays `kit.restore(save)` and the loop replays through `kit.apply({ type: 'replayStart' })`. `demoGate.test.ts` adds 5 pure cases (CK-14). Verification after the fix: `npx vitest run src/games/shadow-puppet` 265 passed; `npm run typecheck`, `npm run lint`, and full `npm test` (151 files / 1409 tests, including the in-test build and platform audits) green.
- **Phase-3 review iteration 3 fix.** Split the two oversized factories into module-level functions: `scenes/dragMount.ts` now owns the drag mount state, the three pointer handlers, and listener install/removal; `scenes/storyKitState.ts` owns the kit core, layer construction, serialized apply queue, and effect dispatch. `dragControls.ts` and `storyKit.ts` keep the public seams; the largest touched file is 178 lines (under the 200-line cap) and every function is ≤31 lines (under the 50-line rule). The unread `ShadowStoryKit.host` / `reducedMotion` fields were removed (zero consumers; `reducedMotion` still reaches the decorative layers through `ShadowKitOptions`). Behavior, export names, and test titles are unchanged. Verification: `npx vitest run src/games/shadow-puppet` 25 files / 271 tests; `npm run typecheck`, `npm run lint`, full `npm test` (153 files / 1418 tests), and `npm run build` green.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Save fires per input tick instead of per commit (rubric contrast failure) | High | Med | `commit` is reachable ONLY via the `save` effect after `advance` returns a committing event; add a code comment naming the discipline |
| Risk | Continuous drag sneaks in (D7 bans it) | Med | Low | Free drag during `DRAG` is fine; POSITION only ever commits on `DRAG_END` via detent snap — never free placement |
| Risk | Premature-bell or wrong-drop advances state (HR-9) | High | Low | Machine returns state unchanged for both; the scene only animates the wobble — assert this in step 06 tests already |
| Risk | Ghost-hand `dragTo` emits commits (double-counts saves/words) | Med | Med | The `dragTo` guard routes guide-driven motion around the commit path |
| Risk | Guide API misuse (completing the wrong step, critical flags dropped) | Med | Med | Follow `promptController.ts`/`stepWait.ts` call shapes; `completeStep` on the step handle only after the committing event |
| Risk | Concurrent sibling (step 10) creates adjacent UI files mid-step; neither imports the other, but repo-level test runs may see a transient state | Low | Med | This step's OWN `dragRules.test.ts` + typecheck runs are authoritative; wiring verification happens in step 11; the full green gate lands at step 15 |

The UI layer (step 10) consumes the same machine state for stamps/badges — do not duplicate state in either layer; the kit is the single owner of runtime state.