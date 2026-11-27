# Step 17: Game Hosting and Failure Containment

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 4
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `14-shell-splash`, `13-guide-ui`, `09-extension-registry`, `08-stores-wordbank`, `07-storage-layer`, `04-original-assets`
**Parallel with:** `15-clubhouse-hub`, `16-parent-gate-area`
**Note:** This step replaces ONLY `src/shell/screens/GameSlot.tsx` (created as a placeholder by step 14) with a re-export of the real `GameScreen`. It MUST NOT edit `src/shell/Shell.tsx` or the other two slot files. It also MUST NOT import `src/platform/testing/bridge.ts`; it consumes `getHostTest` from `src/platform/testing/bridgeRegistry.ts` (step 14), which step 20 later populates.

**Goal:** Mount a lazily loaded game into its own container with a capability-limited `GameHost`, catch mount and runtime failures into the friendly "this game is napping" screen with a working home route, and guarantee a clean unmount so the hub and other games stay fully playable (BR-2, BR-3; CK-2, CK-4, CK-44).

Implement:
- `src/shell/useGameMount.ts`:
  - Effect keyed by `gameId`; cancellation token for StrictMode/route changes.
  - Steps: `registry.loadGame(id, enabledIds)` → create `const root = document.createElement('div')` with a stable data attribute → compose `GameHost`:
    - `storage`: `createGameStorage(backend, id)`.
    - `narration`: context `NarrationApi`.
    - `guide`: context `GuideApi`.
    - `progress`: `getStars()` / `awardStar(max)` bound to `profileStore`.
    - `assetUrl(path)`: `${import.meta.env.BASE_URL}assets/games/${id}/${path}`.
    - `fail(error)`: set napping state and log.
    - `exit()`: navigate to hub.
    - `test`: `getHostTest(id)` from `src/platform/testing/bridgeRegistry.ts`. It returns the bridge's stable per-game adapter record only in `VITE_E2E === '1'` builds after step 20 registers a provider; otherwise it is `undefined`. The record is the same object the bridge exposes through `getGameState(id)`. This step never imports `bridge.ts`, so there is no 17 <-> 20 cycle.
  - `try { await module.mount(host) } catch (error) { fail(error) }`.
  - While mounted, listen to `window` `error` and `unhandledrejection`; any uncaught error calls `fail` (once) but does not tear down the shell.
  - Cleanup: remove listeners; `await module.unmount()` in a try/catch; remove `root`; clear state; ignore completion after cancellation.
- `src/shell/GameErrorBoundary.tsx`: React error boundary for render-time errors inside `GameScreen`; fallback is the napping screen with a home button.
- `src/shell/GameScreen.tsx`:
  - Shows a bilingual loading state while mounting.
  - On napping: renders the bilingual "this game is napping" title, a friendly image, and a 96 px home button calling `navigateToHub`; unmounts the game module and removes its container.
  - On unknown/disabled game: returns to hub without mounting.
- `src/shell/screens/GameSlot.tsx`: replace the step-14 placeholder with a one-line re-export of the real `GameScreen`. Do not touch `Shell.tsx`.
- `GameHost` surface must expose exactly the contract fields; no shell internals are passed.

Tests:
- `src/shell/useGameMount.test.tsx`: a rejected `mount` produces napping state with a working exit; a runtime `window` error after mount produces napping; listener cleanup on unmount; `unmount` is called once; container is removed; a cancelled mount after route change does not call `fail`.
- `src/shell/GameScreen.test.tsx`: home button calls navigation; disabled/unknown ID returns to hub without loading; the host object contains only contract keys; with no registered bridge provider the host's `test` key is `undefined`, and with a registered provider it is the adapter returned by `getHostTest`.
- `src/platform/hostContract.test.ts`: static assertion that the host composition imports only contract types for games and the bridge registry module — never `src/platform/testing/bridge.ts` (in addition to step 22's raw source scan).

#### Expected Output

- `src/shell/useGameMount.ts`
- `src/shell/GameErrorBoundary.tsx`
- `src/shell/GameScreen.tsx`
- `src/shell/screens/GameSlot.tsx` (placeholder replaced with the real screen export)
- `src/shell/{useGameMount.test.tsx,GameScreen.test.tsx}`
- `src/platform/hostContract.test.ts`

#### Success Criteria

- [ ] Each game mounts into its own container; unmount removes the container and calls `unmount` once
- [ ] A mount rejection shows the napping screen with a working home button
- [ ] A runtime error while mounted shows the napping screen without damaging the hub
- [ ] The host exposes only contract capabilities (storage, narration, guide, progress, assetUrl, fail, exit, test)
- [ ] `test` comes from `getHostTest(id)`: `undefined` without a registered provider, the adapter with one; the step imports no `bridge.ts`
- [ ] `GameSlot.tsx` exports the real game screen and `Shell.tsx` is unchanged by this step
- [ ] Failure of one game leaves other games and the hub playable
- [ ] StrictMode double-mount cannot double-mount a game or leak listeners
- [ ] Late async mount completion after navigation is ignored
- [ ] `npm test src/shell/useGameMount.test.tsx src/shell/GameScreen.test.tsx` passes

#### Subtasks

- [ ] Implement the mount lifecycle and host composition in `src/shell/useGameMount.ts`
- [ ] Implement `src/shell/GameErrorBoundary.tsx`
- [ ] Implement `src/shell/GameScreen.tsx` with loading, napping, and home states
- [ ] Replace the placeholder in `src/shell/screens/GameSlot.tsx` with the real `GameScreen` export; leave `Shell.tsx` untouched
- [ ] Wire `test: getHostTest(id)` from `bridgeRegistry.ts` in `useGameMount.ts`
- [ ] Write `useGameMount.test.tsx` for mount failure, runtime failure, cleanup, and cancellation
- [ ] Write `GameScreen.test.tsx` and `src/platform/hostContract.test.ts` for home/unknown-game behavior, host surface, and the no-`bridge.ts` rule
- [ ] Run `npm run typecheck` and `npm test src/shell src/platform/hostContract.test.ts`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | React error boundaries do not catch async/event/Phaser errors | High | High | Add window `error`/`unhandledrejection` listeners while mounted and a mount try/catch; E2E forces both paths |
| Risk | StrictMode double effects mount twice | High | High | Cancellation token + full cleanup; test double-invoke |
| Risk | `unmount` throws after a failed mount | Medium | Medium | Wrap unmount in try/catch; always remove the container |
| Risk | Host leaks shell internals to games | High | Medium | Compose a fresh object with only contract keys; test asserts key set; step 22 scans game imports |
| Risk | Napping screen has no route home | High | Medium | Home button always present, 96 px, calls navigation; E2E checks |
| Risk | Late mount after navigation shows a ghost game | Medium | Medium | Check cancellation before and after `await mount`; if cancelled, immediately unmount |
| Risk | Importing the test bridge here recreates the 17 <-> 20 cycle | High | Medium | Import `bridgeRegistry.ts` only; the host test adapter arrives through the registered provider from step 20; static test forbids importing `bridge.ts` |
| Risk | The game slot is not replaced and Phase 4 ships a placeholder | High | Medium | Replace `GameSlot.tsx` in this step; Phase 4 review greps for `data-screen-placeholder` |