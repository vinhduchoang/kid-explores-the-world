# Step 24: E2E Kid Flows (Games, Hub, Usability, Failure)

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 8
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `17-game-hosting`, `18-volcano-lab`, `19-teach-cog`, `20-test-bridge-fixtures`
**Parallel with:** `22-static-audits`, `23-e2e-platform-suite`, `25-e2e-operational-suite`
**Note:** The five Playwright spec files MUST be written in parallel by multiple agents; each spec is independent and uses the shared `e2e/fixtures.ts` helpers.

**Goal:** Prove the child-facing acceptance behavior end to end: both launch games complete without reading or failing, the hub presents pups/stations/rewards and rearranges, every control meets 96 px at 16:9 and 4:3, touch and mouse both work, and broken assets/games degrade gracefully.

Lane environment (these specs use the E2E build and MUST NOT share ports or output directories with steps 23/25, which run in the same wave):

```
PW_PROD_PORT=4193 PW_E2E_PORT=4194 PW_DIST_PROD=dist-24 PW_DIST_E2E=dist-e2e-24 \
npx playwright test e2e/volcano.spec.ts e2e/teachCog.spec.ts e2e/usability.spec.ts e2e/failure.spec.ts e2e/hub.spec.ts \
  --project=e2e-16x9 --project=e2e-4x3
```

Implement in `e2e/`:

- `e2e/volcano.spec.ts`
  - Heat: three stone drags brighten the magma (bridge state) and make the eruption control available.
  - Eruption: pressing the pulsing control triggers the eruption effects and awards the eruption star.
  - Cool-down: three water drags darken lava to rock, a flower sprouts, and the cool-down star is awarded.
  - Three stars total; replay resets stages while persisted stars remain.
  - Idling through a non-critical heat step auto-advances with a cheer; no fail overlay appears.
- `e2e/teachCog.spec.ts`
  - Teach: drag 4-6 toys into two bins; examples recorded.
  - Guess: Cog's prediction is the designed wrong one (deterministic across two runs).
  - Correction: one more example teaches Cog; celebration plays; game completes.
  - Teach Cog remains playable when Volcano Lab is disabled.
- `e2e/usability.spec.ts`
  - At 16:9 and 4:3, every visible interactive element on splash, hub, parent tabs, and both games has a bounding box ≥96×96 CSS px.
  - Touch emulation completes a Volcano stone drag; mouse input completes the same drag.
  - The Phaser scale config uses FIT with letterboxing; resizing keeps the layout intact.
  - No interaction requires text entry; guide steps expose a narration line and a visual target.
- `e2e/failure.spec.ts`
  - Tapping the broken-mount fixture shows "this game is napping"; home returns to the hub; the other station still launches.
  - A blocked asset request leaves the current guide texts visible and the shell navigable.
  - A forced runtime throw inside the mounted game shows the napping screen without crashing the hub.
- `e2e/hub.spec.ts`
  - The hub renders Pip, Cog, Sprout and one station per enabled game.
  - Enabled stations carry glow/bounce state (bridge or animation class); disabled stations are absent; pups rearrange.
  - Tapping the sticker wall triggers a celebration.
  - The fixed home button returns to the hub from both games.

Rules:
- Use `e2e/fixtures.ts` for speech/audio stubs and viewport switches.
- Drive canvas through `getTargetRect` + `page.mouse`/`page.touchscreen`; never hardcode canvas coordinates.
- Assert behavior, not snapshots; wait on bridge state/DOM, not fixed sleeps.

#### Expected Output

- `e2e/volcano.spec.ts`
- `e2e/teachCog.spec.ts`
- `e2e/usability.spec.ts`
- `e2e/failure.spec.ts`
- `e2e/hub.spec.ts`

#### Success Criteria

- [X] Volcano completes heat → eruption → cool-down with three stars and is replayable
- [X] Idling a non-critical step auto-advances with a cheer; no fail overlay
- [X] Teach Cog teaches, guesses wrong deterministically, corrects, celebrates, and works with Volcano disabled
- [X] Every visible interactive element is ≥96×96 CSS px at both 16:9 and 4:3
- [X] Touch and mouse both complete a Volcano drag
- [X] No step requires reading; every guide step has narration + a visual target
- [X] Broken mount, runtime throw, and blocked asset all degrade gracefully with home/navigation intact
- [X] The hub shows three pups, enabled-only stations, rearrangement, sticker celebration, and a working home button
- [X] The lane command above (ports 4193/4194, `dist-24`/`dist-e2e-24`, `--project=e2e-16x9 --project=e2e-4x3`) passes

#### Subtasks

- [X] Write `e2e/kid/volcano.spec.ts` for all three stages, stars, replay, and idle auto-advance
- [X] Write `e2e/kid/teachCog.spec.ts` for teach/guess/correct/celebrate and Volcano-disabled independence
- [X] Write `e2e/kid/usability.spec.ts` for 96 px at two viewports, touch and mouse drags, FIT config, and no-reading audit
- [X] Write `e2e/kid/failure.spec.ts` for broken mount, runtime throw, and blocked asset
- [X] Write `e2e/kid/hub.spec.ts` for pups, stations, glow/bounce, rearrangement, sticker wall, and home
- [X] Run the five specs in isolation and then together; remove arbitrary sleeps
- [X] Fix any product defects these specs expose in the owning module (none exposed; no `src/` change was needed)

#### Implementation Notes

- Specs live under `e2e/kid/` per the orchestrator's concurrency instruction; the
  Playwright `testMatch` patterns route them into the `e2e-*` projects. The lane
  command was therefore run with `e2e/kid/...` file paths; ports and output
  directories are unchanged.
- Shared support modules added under `e2e/support/`: `kidInput.ts` (mouse and
  native Chromium touch drags), `kidFlow.ts` (bridge snapshot, guide, word-card,
  and game-entry waits), `kidVolcano.ts`, `kidTeachCog.ts`,
  `kidTouchTargets.ts` (96 px measurements), and `kidUsability.ts` (surface
  measurement helpers). `e2e/fixtures.ts` was not edited.
- Touch drags require Chromium touch emulation to be active before the document
  boots, because Phaser detects touch support once at startup. The helper keeps
  its DevTools session attached across the reload; an emulation session that is
  detached clears the setting again.
- Word moments can open the next card immediately after the previous one
  settles, so cards are skipped by their dialog label (not by waiting for the
  generic card locator to disappear).
- Lane result: 40/40 tests pass (5 specs × 2 viewport projects). Each spec also
  passed in isolation on the 16:9 project before the combined run.

| Sub-task | Description | Agent | Can Parallel |
|----------|-------------|-------|--------------|
| `volcano.spec.ts` | Three stages, stars, replay, idle auto-advance | sdd:developer | Yes |
| `teachCog.spec.ts` | Teach/guess/correct/celebrate, independence | sdd:developer | Yes |
| `usability.spec.ts` | 96 px at 16:9/4:3, touch + mouse, no-reading | sdd:developer | Yes |
| `failure.spec.ts` | Broken mount, runtime throw, blocked asset | sdd:developer | Yes |
| `hub.spec.ts` | Pups, stations, glow/bounce, rearrange, sticker, home | sdd:developer | Yes |

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Canvas drag is flaky through synthetic mouse events | High | High | Use bridge target rects + `page.mouse` down/move/up with intermediate steps; retry only on known animation timing |
| Risk | Animation/tween timing makes assertions flaky | Medium | High | Wait on bridge state (`getGameState`) rather than visual timing |
| Risk | 4:3 layout hides or shrinks a target below 96 px | High | Medium | Measure bounding boxes of every interactive element; fix with CSS/Phaser scaling |
| Risk | Auto-advance test depends on 12 s idle | Medium | High | Use Playwright clock or bridge-completed step; keep one real-time boundary test where feasible |
| Risk | Failure specs tear down the page | Medium | Low | Isolate each failure case in its own context; assert recovery |
| Risk | Touch emulation support differs | Medium | Medium | Use the project's touch-enabled project/device descriptor; fall back to mouse for the same drag |
| Risk | Word moments appear mid-flow and block stage assertions | Medium | Medium | Complete word cards through the bridge or click the correct choice; helper available |
| Risk | This lane collides with steps 23/25 on ports or `dist/` | High | High | Lane-specific `PW_*` env: ports 4193/4194 and `dist-24`/`dist-e2e-24`; only the `e2e-*` projects are run |