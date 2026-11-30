# Step 10: Story UI Layer (Dialogue Cards, Quest Strip, Celebration, Resume Recap)

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 3
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `03-content-modules`, `06-story-machine-save`, `07-stage-visuals`
**Parallel with:** `09-interaction-layer`
**Note:** Parallel-safe: four brand-new game-local scene UI modules plus a pure `questState.ts` derivation module at the game root; step 09 owns the interaction files. Neither imports the other's new files — shared inputs are the machine state/effects (step 06), the portrait art from step 07's `art.ts`, and `TARGET_RECTS` (step 03). The boot step (11) wires both.

**Goal:** Build the game-local Story Adventure shell UI — dialogue cards, quest strip, celebration, and resume recap — proving the full loop (HR-20) without any platform Story API.

All voice flows through `host.guide.say`; the game renders NO text of its own (HR-2). All targets respect the named sizes (quest strip 120, recap continue 160 design px). Reduced motion (from step 07's probe) disables decorative motion only; short fades remain.

#### Expected Output

- `src/games/shadow-puppet/scenes/dialogueCards.ts` — game-local Cô Đèn dialogue: worried/happy portrait pose (from `art.ts`) + a pictogram bubble (goal pictures, no letters); the spoken line goes through `host.guide.say(lineId)`; showing/hiding uses short fades enabled under reduced motion; the card is NOT created per `update()` tick
- `src/games/shadow-puppet/scenes/questStrip.ts` — three picture goals with stamps; stamp N when mission N's missionDone lands (machine effect); tapping the strip re-speaks the current goal line via the guide; exposes a viewport rect for the E2E target measurement; quest strip target rides `TARGET_RECTS` (120 design px)
- `src/games/shadow-puppet/scenes/celebration.ts` — the Big Fix payoff: bell → the shadow show plays (puppets' shadows animate through their matched sizes; functional shadow scaling ALWAYS remains even under reduced motion) → Cô Đèn thanks (happy portrait + guide line) → the Shadow Maker badge visual (`badge-shadow-maker` texture) → the third star is already awarded through the kit's `awardStar` effect (the hub wall updates) → the replay prompt (recap-size 160 continue target); celebration sparkles are disabled under reduced motion
- `src/games/shadow-puppet/scenes/resumeRecap.ts` — the three-picture recap with stamps restored from the saved machine state + a continue target (160 design px); the continue press emits the resume event the kit applies (restoring the saved beat + placements via `restoreState`)
- `src/games/shadow-puppet/questState.ts` + `questState.test.ts` — PURE derivation of the quest/recap views from machine state (no Phaser imports; CK-14): three picture goals, `stampsFor(state)` marking goal 1 after the first mission commit, `recapGoals(stamps)` for the three-picture recap; the restore of beat + placements stays machine-owned (`restoreState`, step 06) — the recap module consumes its result

#### Success Criteria

- [ ] Dialogue cards show the Cô Đèn portrait + pictogram bubble with the line spoken via the guide — zero rendered text (HR-20, HR-2)
- [ ] Quest strip shows three picture goals; stamp 1 appears on the first mission commit; tap re-speaks the current goal
- [ ] The celebration plays the show, the thanks, the Shadow Maker badge, and offers the replay prompt; `awardStar(3)` happens exactly once per mission through the kit (cap 3)
- [ ] Resume recap restores stamps AND the saved beat + placements (via machine `restoreState`, not scene-local copies)
- [ ] Reduced motion kills sparkles/flicker but never the functional shadow scaling; short fades only
- [ ] `questState.test.ts` passes — the HR-20 unit case: three picture goals, stamp 1 after the first mission commit, recap data derived from the same stamps (no Phaser imports; CK-14)
- [ ] All interactive targets honor `TARGET_RECTS` sizes (120/160 design px minimums named here)
- [ ] `npm run typecheck` and `npm run lint` green; full `npm test` stays green

#### Subtasks

- [ ] Create `src/games/shadow-puppet/scenes/dialogueCards.ts`
- [ ] Create `src/games/shadow-puppet/scenes/questStrip.ts`
- [ ] Create `src/games/shadow-puppet/scenes/celebration.ts`
- [ ] Create `src/games/shadow-puppet/scenes/resumeRecap.ts`
- [ ] Create `src/games/shadow-puppet/questState.ts` + `questState.test.ts` (pure stamp/recap derivation)
- [ ] Verify every guide line ID referenced exists in `content/lines.ts` (step 03 vocabulary)
- [ ] Run `npx vitest run src/games/shadow-puppet/questState.test.ts`, `npm run typecheck`, `npm run lint`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | A text node sneaks into the game UI (HR-2 hard rule; the static audit scans for rendered text) | High | Low | Pictograms/portraits only; any "label" idea becomes a guide line + image; self-grep for `add.text`/`Text` objects in scene code |
| Risk | Star double-awarded (celebration triggers `awardStar` again after the kit) | Med | Med | The star award lives ONLY in the kit's effect dispatch; the celebration only visualizes + thanks + prompts |
| Risk | Replay prompt resets `badgeEarned`/stars inadvertently | Med | Low | Replay goes through machine `replay()` (run fields only); the celebration reads badge state, never writes it |
| Risk | Recap duplicates placements state instead of restoring through the machine | Med | Low | `restoreState(save)` is the single restore path — assert the restored beat in the machine tests (step 06) |
| Risk | Reduced-motion probe imported from a path step 07 owns — parallel-step drift | Low | Low | Import `motionPreference` exactly from `./motionPreference` in `scenes/` (step 07's pinned path) |
| Risk | Concurrent sibling (step 09) creates adjacent interaction files mid-step; neither imports the other, but repo-level test runs may see a transient state | Low | Med | This step's OWN `questState.test.ts` + typecheck runs are authoritative; wiring verification happens in step 11; the full green gate lands at step 15 |

The four modules are the rubric `No-Fail & Accessibility Depth` and HR-20 surface — every wrong-path beat remains the machine/scene's job; this layer never decides state.