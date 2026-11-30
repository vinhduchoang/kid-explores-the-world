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

- [ ] `npm test` passes INCLUDING the in-test production build (3 lazy chunks, no fixture chunk) and every audit above
- [ ] The mount path try/catches into `host.fail`; window listeners are registered while mounted and removed on unmount (CK-19) — proven by `mountGuard.test.ts` with a fake host (mount throws → `host.fail(error)` called; listeners registered on mount, removed on unmount)
- [ ] The HR-12 unit audit passes: no Web Audio usage in the game's sources, no audio files under `public/assets/games/shadow-puppet/`
- [ ] The scene calls `applySurfaceCamera(this.cameras.main)` (playSurfaceAudit enforces it now that the file is listed)
- [ ] `FestivalTestSnapshot` matches the pinned JSON-safe shape exactly (the E2E spec in step 14 reads it)
- [ ] NO allocations in the scene's `update()` body; teardown removes tweens/events/input (the two new audits pass)
- [ ] Manual smoke: `npm run dev`, fresh profile (clear IndexedDB) → hub shows the third Cog station (even-row fallback) → the game opens, M1 can be played through the lamp + moon placement → the first shadow appears on the audience screen
- [ ] `npm run typecheck` and `npm run lint` green

#### Subtasks

- [ ] Create `src/games/shadow-puppet/scenes/FestivalScene.ts` (preload/create/update/shutdown + host.fail + bridge readers)
- [ ] Create `src/games/shadow-puppet/index.ts` (mount/unmount + window listeners + destroy lifecycle)
- [ ] Create `src/games/shadow-puppet/mountGuard.ts` + `mountGuard.test.ts` (CK-19 fake-host unit case: fail routing + listener lifecycle)
- [ ] Create `src/games/shadow-puppet/testAdapter.ts` (snapshot + bindings)
- [ ] Create `src/games/shadow-puppet/sceneAudit.test.ts` (incl. no-text HR-2 + no-Web-Audio HR-12 sections) and `teardownAudit.test.ts`
- [ ] Update `buildOutput.test.ts` (3 chunks + new entry + wording) — SAME change as index.ts
- [ ] Update `playSurfaceAudit.test.ts` (both scene lists + wording)
- [ ] Update `architectureBoundary.test.ts`, `src/test/gameImportChecks.ts`, `centralization.test.ts` (manifest loop)
- [ ] Run the full `npm test`, `npm run typecheck`, `npm run lint`; fix fallout within the game folder or these audit files only
- [ ] Manual smoke per the success criteria (dev server + fresh profile)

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