# Step 14: E2E Suite (Seed, Spec Pins, Story Helpers, Kid Spec)

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 4
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `11-game-boot-integration`
**Parallel with:** `12-platform-test-integration`, `13-platform-docs-readme`
**Note:** This step owns `e2e/**` only (steps 12/13 own `src/**` and docs). Ride the EXISTING bridge/seed helpers — no fixed sleeps, no novel selectors (CK-18).

**Goal:** Prove the game end-to-end on the real platform: a story seed enabling all three games, the v1-pair pins that keep the extension-opt-out coverage honest, canvas-drag helpers, and a new kid spec covering the full loop.

#### Expected Output

- `e2e/support/kidFlow.ts` — ADD a story seed helper (e.g. `seedStoryProfileAndReload(page)` enabling `['volcano', 'teach-cog', 'shadow-puppet']` via `seedProfileAndReload(pages, { enabledGameIds: [...] })`); KEEP `LAUNCH_GAME_IDS` as the v1 pair (HR-18) with an updated comment explaining the two seeds
- `e2e/platform/extensions.spec.ts` — pin the existing toggle/opt-out lane assertions (the 5 `stationIds` spots per ADR-4) to the v1 pair so the spec keeps proving opt-out behavior regardless of discovery breadth (no behavioral weakening — the "all three" case is owned by the new kid spec's story seed)
- `e2e/support/kidShadowPuppet.ts` — story seed via kidFlow, canvas drag driving via the existing `pointerDrag`/`pointerGeometry` helpers, story snapshot reads via `getGameState`/`bindGameTestAdapter` (`FestivalTestSnapshot`), target-rect measurement via `kidTouchTargets`, reduced-motion emulation via the existing usabilty helper pattern (follow `kidVolcano.ts`)
- `e2e/kid/shadowPuppet.spec.ts` — bridge-signal-driven spec with behavior-stating names (no "and" names): three missions completed end-to-end (guide lines + `FestivalTestSnapshot` beats); each of the six word cards opens at its moment and is skipped via the word-card helper; resume recap restores stamps + beat; replay keeps badgeEarned + stars; wrong-rail wobble + premature bell leave state unchanged; the named targets (lamp, stand, puppets, rack slots, detents, bell, quest strip, recap continue) resolve to rects ≥96 CSS px at the 1024×768 reference; reduced motion keeps shadow scaling but kills flicker/sparkles; mount-failure route reuses the existing failure-spec pattern (CK-19 e2e half)

#### Success Criteria

- [ ] `npm run build:e2e` succeeds
- [ ] `npx playwright test e2e/kid/shadowPuppet.spec.ts e2e/platform/extensions.spec.ts` passes on every viewport project (run the projects script-level) — the third station shows for the story-seeded profile with the designed even-row fallback for the duplicate Cog host (HR-1)
- [ ] The existing kid volcano/teach-cog specs still pass unchanged (zero edits to them — HR-18)
- [ ] `shadow-puppet` is NOT in `LAUNCH_GAME_IDS`; the story seed enables all three (HR-18)
- [ ] The spec waits exclusively on bridge signals/guide snapshots/word-card helpers — no fixed sleeps (CK-18)
- [ ] `npm run lint` green

#### Subtasks

- [ ] Add the story seed to `e2e/support/kidFlow.ts` (keep `LAUNCH_GAME_IDS`)
- [ ] Pin `e2e/platform/extensions.spec.ts` lanes to the v1 pair (ADR-4)
- [ ] Create `e2e/support/kidShadowPuppet.ts` (seed, drags, snapshots, target rects, reduced motion)
- [ ] Create `e2e/kid/shadowPuppet.spec.ts` (full loop + no-fail + targets + reduced motion + failure route)
- [ ] Run `npm run build:e2e` then the targeted Playwright run; iterate until green
- [ ] Run the existing `e2e/kid/volcano.spec.ts` + `teachCog.spec.ts` + `failure.spec.ts` to prove no regression

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Spec resorts to fixed sleeps and fragile selectors (CK-18 pitfall) | Med | Med | Use `waitForGuideLine`, `getGameState`, `skipOpenWordCard`, `waitForBridge` from kidFlow; poll with the shared `STEP_TIMEOUT_MS` |
| Risk | Canvas drags miss the snap targets (detents are custom hit areas in texture px) | Med | Med | Drive through `pointerDrag` at viewport-converted coordinates using the exposed target rects (the same resolver the guide uses) |
| Risk | extensions.spec pins weaken opt-out coverage instead of only re-scoping it | Med | Low | ADR-4: keep the toggle/opt-out assertions semantic-identical, seeded to the v1 pair; the "all games" positive case moves to the story seed |
| Risk | Recreation of word-card/seed helpers already in kidFlow (CK-6 duplication) | Med | Low | Import from `e2e/support/kidFlow.ts` first; add game-specific helpers only in `kidShadowPuppet.ts` |
| Risk | Reduced-motion emulation mismatch with the game's media-query probe | Low | Low | Follow the existing usability-spec emulation approach exactly (the probe is read once per mount — set the emulation BEFORE the game mounts) |
| Risk | E2E flake from guide escalation timers (6 s/12 s) | Med | Low | Complete steps decisively via bridge-confirmed events; avoid racing the escalation |

After this step, all of HR-1, HR-5 (e2e half), HR-10 (e2e half), HR-12 (e2e half), HR-18, HR-20 (e2e half), and CK-19 (e2e half) have their runtime evidence.