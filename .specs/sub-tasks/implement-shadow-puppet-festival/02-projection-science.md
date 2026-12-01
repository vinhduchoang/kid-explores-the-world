# Step 02: Projection Module and Science Model

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** None
**Parallel with:** `01-six-shared-words`, `03-content-modules`, `04-game-docs`
**Note:** None

**Goal:** Create the two pure domain modules that pin the science spine — the point-source shadow projection math and the BR-25 science-model data — each fully unit-tested with table-driven cases (no Phaser imports).

Pinned geometry (HR-11): lamp `(200, 360)`, screen `x = 720`, detents `x = 360/460/600` → scales `3.25/2.0/1.3`, rails `y = 320/360/400`, per-puppet lane x offsets (moon left, bird center, rabbit right). The size-rule direction is `nearer the lamp = BIGGER` — never the backwards rule.

#### Expected Output

- `src/games/shadow-puppet/projection.ts` — pure module: `Geometry` const/type, `projectScale(geometry, puppetX)`, `projectShadowY(lampY, puppetY, scale)`, `shadowRect(placement)` clamped inside the screen with the lane offset applied, `detentFor(x)` nearest-of detents, and the `puppet.x === lamp.x` divide-by-zero guard
- `src/games/shadow-puppet/science.ts` — BR-25 spine as data: phenomenon (straight-line light blocked by an opaque puppet), the causal chain with the three cited sources (Exploratorium "Outdoor Shadows", Scientific American "Change the Size of a Shadow!", NASA "Diagram of Umbra and Penumbra"), the interaction mapping, the listed simplifications (point-like lamp, visible beam as teaching visualization, flat puppet, opaque screen), and the story-trigger vs science-model separation (misplaced lamp is a backstage mistake, not "the lamp makes a shadow")
- `src/games/shadow-puppet/projection.test.ts` — table-driven formula sweep (rubric anchor: named case table, not isolated constants)
- `src/games/shadow-puppet/science.test.ts` — the science-data invariants (phenomenon named, sources nonempty, size-rule direction correct, story-trigger separated)

#### Success Criteria

- [X] For each detent in `{360: 3.25, 460: 2.0, 600: 1.3}` the formula `(screen.x − lamp.x) / (puppet.x − lamp.x)` yields the pinned scale via a named case table (HR-11; rubric `Test Realization & Case Quality` score_4 shape)
- [X] Each rail `y` in `{320, 360, 400}` maps through `projectShadowY`/`shadowRect` to a shadow fully inside the screen bounds at every allowed placement
- [X] Monotonicity asserted: nearer the lamp ⇒ strictly larger scale
- [X] Lane offsets map moon-left, bird-center, rabbit-right
- [X] `puppet.x === lamp.x` guard holds (no division by zero, defined fallback)
- [X] `science.ts` declares the phenomenon, cited causal chain, simplifications, and story-trigger separation; the size rule reads nearer-lamp-bigger (BR-25 anchor direction)
- [X] Neither module imports Phaser or any platform module beyond contract types (game-import discipline; `gameImportChecks` scans the folder)
- [X] `npx vitest run src/games/shadow-puppet` passes; `npm run typecheck` and `npm run lint` stay green

#### Subtasks

- [X] Create `src/games/shadow-puppet/projection.ts` with the pinned `Geometry` constants and the four functions
- [X] Create `src/games/shadow-puppet/science.ts` with the BR-25 spine data (phenomenon, causal chain + sources, mapping, simplifications, story separation, size direction)
- [X] Write `src/games/shadow-puppet/projection.test.ts`: detent case table, rail screenY mapping, monotonicity, bounds, lanes, divide-by-zero
- [X] Write `src/games/shadow-puppet/science.test.ts`: data invariants
- [X] Prove the projection test can fail: temporarily invert the formula (swap the subtraction terms) → observe red → revert (`verification-gates-must-fail`)

#### Completion Notes

- **Can-fail proof (observed)**: inverting the main `projectScale` return to `(lamp.x − screen.x) / (puppet.x − lamp.x)` produced 10 failing tests (`-3.25` vs `3.25`, `-2`, `-1.3`, negative widths, monotonicity, and the science cross-check); reverting restored 70/70 green for this step's two files (88/88 for the folder once the parallel step 03 content test landed).
- **Screen bounds are module-owned**: the brief pins the audience panel at x 780–1280 but not its vertical extent or inset. `GEOMETRY.screen.bounds` records the audience paper drawable area as left 780, top 120, right 1280, bottom 640 — the widest shadow (140 × 3.25 = 455 px) fits inside both axes, so clamping keeps every placement on the paper. Scene art (step 07) must draw the paper to these bounds.
- **Guard fallback choice**: a puppet at or *behind* the lamp plane returns the strongest authored magnification (the near-lamp detent's 3.25) instead of `Infinity`/`NaN` or a negative scale, so the drawn shadow stays finite and on-screen. Pinned by two tests.
- **Cross-step observation (not edited here)**: `docs/game/shadow-puppet/design.md` says "three shadows never overlap"; under the pinned display-size rule (puppet art 140 × 3.25 = 455 px in a 500 px-wide audience panel) the largest shadow spans nearly the whole paper, so overlap is inherent to the brief's constants. Flagged for the Phase 1 review / docs step; the projection test pins lane order, not non-overlap.
- **Lane offsets**: recorded as ±70 px from the paper centre (moon −70, bird 0, rabbit +70); the order is asserted both on the constants and on the projected shadow centres.
- **Phase 1 review fix (iteration 1)**: the three source URLs no longer ship as runtime data — the `ScienceSource.url` field and its three values were removed, and each URL now lives in a comment beside its entry in `SHADOW_SCIENCE.sources`, per `.claude/rules/runtime-source-zero-remote-urls.md`. Titles and per-source `supports` facts stay in data, so the BR-25 citation is unchanged; `science.test.ts` now asserts the three titles plus non-empty `supports` instead of the removed URL field. Verified red → green: `networkAudit.test.ts` reported exactly the three removed URLs before the change, then the full suite passed 130 files / 1200 tests, with `npm run typecheck` and `npm run lint` green.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Implementation hardcodes the three scales as isolated constants instead of deriving through the formula (rubric score_2 shape) | Med | Med | Derive scales via `projectScale(GEOMETRY, detentX)` inside the case table; assert `toBeCloseTo` |
| Risk | Lane offsets drift from the brief (moon left, bird center, rabbit right) | Med | Low | Pin offsets in the module constants and assert each in the test |
| Risk | Formula inversion during can-fail left in place | Low | Low | Re-run the test file green after reverting; do not commit the inversion |
| Blocker | None known — the module has no external dependencies | — | — | — |
| Risk | Concurrent siblings in this phase's parallel group may observe mid-edit repo states while this step runs | Low | Med | This step's OWN `npx vitest run src/games/shadow-puppet` run is authoritative for its modules; the full green gate lands at step 15 |

This module is the single source of truth for the scene's shadow layer (step 07) and is pinned verbatim by HR-11; do not move the constants into scene code.