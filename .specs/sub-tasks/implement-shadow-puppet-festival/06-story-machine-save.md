# Step 06: Story Machine and Story Save

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 2
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `03-content-modules`, `05-manifest-skeleton`
**Parallel with:** None
**Note:** Depends on `05-manifest-skeleton` because `storySave.test.ts` asserts `manifest.version === save.v` against the manifest file. Until step 11 lands `index.ts`, DEV boot may log a "no matching loader" quarantine transient for the game folder (expected; no vitest impact).

**Goal:** Build the two pure modules that ARE the Story Adventure seam — a data-driven three-mission state machine with named beats and typed effects, and the first game-state persistence module with version guards — fully unit-tested with no Phaser imports.

The machine must match the rubric's `Story Shell Seam Quality` score_4 contrast: beats and effects live in a pure module the scene consumes; nothing here is a scene callback (pitfall CK-15). The save module honors two project rules: `log-before-swallowing` (failed write → DEV log, play continues) and `immutable-snapshots` (snapshot accessors return `structuredClone` copies, never live references).

#### Expected Output

- `src/games/shadow-puppet/storyMachine.ts` — pure: `StoryState`, per-mission `Beat[]` tables with named beats + checkpoints + `critical` steps, `advance(state, event) => { state, effects }` with the pinned event/effect unions:
  - `StoryEvent`: `lampPlaced | puppetLeftRack | puppetPlaced | detentChanged | bellTapped | showFinished | wrongDrop | replayStart`
  - `StoryEffect`: `say(lineId) | word(wordId) | awardStar(mission) | save | celebrate`
  - `wrongDrop` and premature `bellTapped` return the state unchanged with no effects (the scene authors the wobble + guide re-prompt)
  - `replay()` clears run fields (`missionsDone: []`, placements/detents empty, lamp back to floor) but keeps `badgeEarned`; `restoreState(save)` reconstructs the exact beat + placements; `placementFor(puppet, rail)` predicate
- `src/games/shadow-puppet/storySave.ts` — `StorySave` `{ v: 1, mission, beat, lamp: 'floor'|'stand', placed, detents, missionsDone, badgeEarned, updatedAt }`; hand-rolled structural `parseStorySave` (unknown → corrupt → `undefined` → fresh); `toSave`; `commit(storage, save)` awaited under `game:shadow-puppet:*` relative key `story` (no `:` in the key); failure → DEV `console.warn('[shadow-puppet] save failed, continuing.', error)` and play continues; newer stored `v` → run without saving + DEV log + value left intact; snapshot accessors detach via `structuredClone`
- `src/games/shadow-puppet/storyMachine.test.ts` — beat/effect tables, event guards, word-moment mapping (HR-5 unit side), replay/restore semantics (HR-8 unit side), with injected schedulers/clock only (no real waits)
- `src/games/shadow-puppet/storySave.test.ts` — with an in-memory `StorageApi` fake: committed-action save shape (HR-6), newer-version no-overwrite, corrupt → fresh → overwritten, failed-write logs + continues, and `manifest.version === save.v` (imports `manifest` from `../manifest`, delivered by step 05)

#### Success Criteria

- [ ] `advance` is a pure `(state, event) => { state, effects }`; the module imports no Phaser/DOM (HR-20 machine half; CK-15)
- [ ] The six word moments fire at exactly the brief's actions: M1 `light` (lampPlaced), `shadow` (first shadow); M2 `puppet` (first puppetLeftRack), `block` (rabbit enters beam), `screen` (bird's shadow lands); M3 `stage` (show begins)
- [ ] `awardStar(mission)` fires once per completed mission (cap 3) and `save` follows every committed action
- [ ] `wrongDrop` / premature bell events leave state and effects unchanged
- [ ] Replay resets `missionsDone` + placements, keeps `badgeEarned`; `restoreState` round-trips a saved beat exactly (HR-8)
- [ ] All HR-6/HR-7 save-guard tests pass: exact shape, await, newer-`v` no-overwrite, corrupt-fresh, DEV log on failure, `manifest.version === save.v`
- [ ] `npx vitest run src/games/shadow-puppet/storyMachine.test.ts src/games/shadow-puppet/storySave.test.ts` green; `npm run typecheck` and `npm run lint` green

#### Subtasks

- [ ] Create `src/games/shadow-puppet/storyMachine.ts` (state, beats, `advance`, `replay`, `restoreState`, `placementFor`) referencing content line/word IDs
- [ ] Create `src/games/shadow-puppet/storySave.ts` (shape, `parseStorySave`, `toSave`, `commit`, version guards, clone-detached snapshots)
- [ ] Write `src/games/shadow-puppet/storyMachine.test.ts` (table-driven beats, guards, word moments, replay, restore)
- [ ] Write `src/games/shadow-puppet/storySave.test.ts` (guards + shape + equality test against `manifest.version`)
- [ ] Prove the guards can fail: temporarily neutralize the newer-version guard → red → revert (`verification-gates-must-fail`)
- [ ] Run both test files, `npm run typecheck`, `npm run lint`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | `storySave.test.ts` needs `manifest.ts` for the version-equality assertion | High | Low | Depends on step 05 (sequential in this phase) — resolved by ordering |
| Risk | Machine imports Phaser for tweens/timers → game-import audit + CK-15 pitfall | High | Low | The module is pure data + functions; the scene (step 09/11) owns all timing/visuals |
| Risk | Save writes on every input tick instead of committed actions (rubric `Code Quality` contrast) | Med | Med | `commit` is only reachable through a `save` effect emitted by `advance` on committing events — never from raw input |
| Risk | Snapshot accessor returns live nested references (project rule `immutable-snapshots`) | High | Med | `structuredClone` in `parseStorySave`/snapshot paths and in `advance` (treat state as immutable — return new objects, not mutations) |
| Risk | Word-moment mapping drifts from the brief's exact actions | High | Low | The six moments are pinned per action in the success criteria — encode them as a case table in the test |
| Risk | `updatedAt` uses wall clock, making tests flaky | Low | Med | Inject the clock/now function; the test supplies a fixed timestamp |
| Risk | DEV-only "no matching loader" quarantine record at runtime boot until step 11 lands `index.ts` (manifest exists, loader does not yet) | Low | High | Expected transient (see Note): no vitest impact; resolved in step 11 |

This module pair is the rubric `Story Shell Seam Quality` core evidence — the scene (step 09's `storyKit`, step 11's boot) must remain a consumer, never re-implementing these rules.