# Step 12: Audio Manager and Synthesized SFX

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 3
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `02-contract-types-geometry`
**Parallel with:** `10-guide-engine`, `11-narration-queue`
**Note:** None

**Goal:** Provide the app's single audio lifecycle — splash unlock, default hub music loop, original synthesized effects, parent volume control, and ducking while narration speaks — with no external audio files and no network (BR-9, BR-18; CK-34).

Implement:
- `src/platform/audio/AudioManager.ts`:
  - Injectable `AudioContext` factory for tests; lazy creation on `unlock()`.
  - `unlock()` — create/resume the context once; idempotent; called from the splash tap.
  - `startMusicLoop()` / `stopMusic()` — an original soft synthesized loop (oscillator + gain envelope, gentle arpeggio); repeats by scheduling notes while active; does not allocate a new node per frame.
  - `setMusicVolume(0..1)` / `setEffectsVolume(0..1)` — applied through gain nodes; safe before unlock (store the value and apply on unlock).
  - `duckMusic()` / `unduck()` — lower the music gain to a fixed duck level and restore the parent volume; idempotent nesting count.
  - `playSfx(name)` — trigger a synthesized one-shot effect.
- `src/platform/audio/sfx.ts`: original synthesized recipes, no files:
  - `tap`, `cheer`, `pop`, `whoosh`, `rumble`, `eruption`, `waterHiss`, `sprout`, `robotBeep`, `correct`, `napping`.
  - Each is a short oscillator/noise envelope definition; no sampled audio, no external URL.
  - Register every recipe ID in `assets-src/provenance.json` `audioRecipes[]` with `id`, `sourceFile: 'src/platform/audio/sfx.ts'` (or the module that owns it), a short `description`, `license: 'LicenseRef-Synthesized'`, and the creation date. This is the only audio inventory; do not create a second list, and do not list a recipe that has no source module.
- `src/platform/audio/AudioProvider.tsx`:
  - React context exposing `AudioManager` plus `unlock`, `startMusicLoop`, `stopMusic`, `duck/unduck`.
  - Accepts `musicVolume` and `effectsVolume` as props (wired from the settings store by `AppProviders` in step 14) and pushes changes to the manager; it does not import the store itself, so this step stays independent of step 08.
  - Starts hub music on hub entry and stops it on game entry (games may keep music off); cleans up on unmount.
  - Every browser audio call is guarded so a blocked/throwing AudioContext disables sound without crashing.

Tests `src/platform/audio/AudioManager.test.ts` with an injected fake AudioContext:
- `unlock` creates one context and is idempotent.
- Volumes set before unlock are applied after unlock.
- `duck` reduces the music gain; `unduck` restores the configured volume; nested duck/unduck is balanced.
- `playSfx` with a suspended/absent context does not throw.
- Music loop start/stop schedules and clears its timer/oscillators; no interval leaks after stop.
- `AudioProvider` passes prop volumes to the manager and imports neither the settings nor the profile store.
- No `fetch`, `Audio` element, or remote URL is used.
- Every `sfx` recipe ID is registered once in `assets-src/provenance.json` and every listed recipe resolves to a source module; the provenance test stays green after the manifest update.

#### Expected Output

- `src/platform/audio/AudioManager.ts`
- `src/platform/audio/sfx.ts`
- `src/platform/audio/AudioProvider.tsx`
- `src/platform/audio/AudioManager.test.ts`
- `assets-src/provenance.json` `audioRecipes[]` updated

#### Success Criteria

- [X] Splash-triggered `unlock()` resumes/creates the audio context once
- [X] Hub music loops by default and honors the parent music volume
- [X] Music ducks while narration speaks and restores afterward
- [X] Effects honor the parent effects volume
- [X] All music and effects are synthesized in code; no audio files or external URLs
- [X] Audio failure never crashes the shell
- [X] `AudioProvider` takes volumes as props and imports no store, preserving parallelism with steps 10/11
- [X] Every synthesized recipe is registered once in the provenance manifest and resolves to its source module
- [X] `npm test src/platform/audio/AudioManager.test.ts` passes

#### Subtasks

- [X] Implement `AudioManager.ts` with unlock, loop, volumes, ducking, and guarded context access
- [X] Implement the synthesized effect recipes in `sfx.ts`
- [X] Register every recipe ID in `assets-src/provenance.json` `audioRecipes[]`
- [X] Implement `AudioProvider.tsx` accepting `musicVolume`/`effectsVolume` (plus the active `screen`, so hub entry starts the loop and any other screen stops it) and driving the hub/game music lifecycle; it MUST NOT import the settings or profile store (step 14's `AppProviders` wires the store into these props)
- [X] Write `AudioManager.test.ts` with a fake AudioContext
- [X] Run `npm run typecheck`, `npm test src/platform/audio/AudioManager.test.ts`, and the provenance test
- [X] Add DEV-only `console.warn` evidence to every best-effort audio catch and pin it with `audioFailureLogging.test.ts` (phase 2 review fix, iteration 1)

> **Implementation note:** To honor the 200-line module limit, the audio runtime is split into `AudioManager.ts` (context/buses/volumes/ducking/SFX), `HubMusicLoop.ts` (loop timer and note release), and `synth.ts` (recipe-to-node scheduling); `sfx.ts` stays pure recipe data. Provider behaviour and the recipe/provenance audits live in focused sibling test files (`AudioProvider.test.tsx`, `audioProvenance.test.ts`) alongside the required `AudioManager.test.ts`; every listed case is implemented and passing (44 audio/provenance tests across 4 files).
>
> `AudioProvider` takes one additional required prop, `screen: Screen`, because hub-entry/game-entry music transitions need the shell's active screen; step 14's `AppProviders` passes it from the shell store together with the two volume props.
>
> **Phase 2 review fix (iteration 1):** every best-effort `catch` in `AudioManager.ts` and `HubMusicLoop.ts` now emits a DEV-only `console.warn` carrying the caught error (`import.meta.env.DEV` guard), so production stays silent and every fallback is unchanged; the new `audioFailureLogging.test.ts` pins the development warning and the production silence for both the SFX and music-bar failure paths.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Browser autoplay blocks audio until a gesture | High | High | Unlock only from the splash tap; all later calls degrade silently if still blocked |
| Risk | jsdom has no `AudioContext` | Medium | High | Inject a factory; unit tests use a fake; E2E only asserts unlock/gating |
| Risk | Per-note scheduling leaks timers/oscillators | Medium | Medium | Track scheduled nodes/timers; clear on stop/unmount; test stop clears |
| Risk | Synthesized music sounds unpleasant | Medium | Medium | Keep a simple, soft pentatonic loop at low gain; manual TC-MAN-03 tone check |
| Risk | Ducking fights volume changes | Medium | Low | Store base volume separately; duck applies a multiplier; test nested balance |