# Step 16: Child Playtest, Decision Record, Owner Sign-Off Request

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 5
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `15-full-gate-verification`
**Parallel with:** None
**Note:** Human-dependent step: record only OBSERVED values — an unrun playtest is recorded as pending owner action, never as passed. Re-run `npm run lint` + `npm test` after any front-on fallback code change.

**Goal:** Run the child playtest per the task's script, record every success signal, make and document the proceed / iterate / revise decision (the D16 gate), apply the front-on fallback OR record the deviation, and formally request the owner's provenantial sign-off.

This step is partly owner/human-run: the agent prepares the script, runs what it can (building/verifying the playable build, drafting the record), and documents the session results. Do NOT invent playtest data — an unrun playtest is recorded as pending owner action with the exact procedure, never as passed.

#### Expected Output

- A playtest record in `docs/game/shadow-puppet/design.md`'s playtest section (created in step 04): Session 1 (tablet landscape, sound on, Vietnamese voice, offline; record time-to-first-action, help events, mission times, word cards skipped, affect, replay request, retell) and Session 2 (next day: real lamp/phone flashlight + paper screen/wall + a toy; record whether the toy goes between light and surface and whether the child moves it closer to the lamp to make it bigger) with every success signal scored:
  1. completes unaided in ≤12 min
  2. retells at least two of lamp/puppet/screen/block/size
  3. asks to replay or shows a real shadow
  4. uses at least three target words
  5. no distress/boredom, ≤2 escalations per mission
- The decision documented: 4/5 → proceed to #1 Volcano Rescue; 3/5 → iterate the weak area and re-test; <3 → revise the format/interaction before more games. No analytics ever — paper notes only
- The front-on fallback: if the split view failed the playtest, APPLY the fallback (a view variant presenting the front-on screen; this is an in-scope game-local change — do not touch the contract) or record the deviation rationale per D6
- The owner sign-off REQUEST (HR-15): reach out through the available channel (the orchestrator/owner notes) naming `assets-src/provenance.json` and the 20 new entries; do NOT alter the provenance `signOff` record — the owner, not the agent, grants sign-off

#### Success Criteria

- [ ] The playtest script was executed per the task (both sessions) — or, if the owner could not run it in this window, the record states exactly what ran, what is blocked, and the pending owner steps (HR-19 never faked)
- [ ] Every success signal has an observed value or an explicit "not recorded / pending" mark; a 4/5 or the iterate/revise path is documented as the decision with the weak area named
- [ ] The front-on fallback was applied (with its tests re-run: `npm test` + the kid spec) OR the deviation was recorded with rationale (D6)
- [ ] Star/save semantics verified in the record: parent reset clears stars only (save + badge remain) and the platform JSON backup excludes game state — both already documented (steps 04/13) and now confirmed against the built app
- [ ] The owner sign-off request is on record with the exact provenance entries needing review
- [ ] After any fallback code change: `npm run lint`, `npm test` green again

#### Subtasks

- [ ] Assemble the playtest kit (verified build from step 15, script, paper record sheet)
- [ ] Run/coordinate Session 1 and record the signals
- [ ] Run/coordinate Session 2 (real lamp + screen + toy) and record the transfer observation
- [ ] Score the 4/5 gate and write the decision into the design doc's playtest section
- [ ] If the split view failed: implement the front-on fallback (game-local) + re-run tests; else record the deviation note
- [ ] Verify and note the parent-reset and backup-exclusion behaviors against the built app
- [ ] File the owner sign-off request and surface the request in the step report

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Owner/child unavailable during this execution window | High | Med | Record the prepared script + pending actions honestly; surface to the orchestrator as the task's final open item (the D16 gate then gates #1's START, not this task's hand-back) |
| Risk | Playtest evidence invented to close HR-19 | High (integrity) | Low | The record distinguishes observed values from pending ones; never fabricate a child session |
| Risk | Front-on fallback scope-creeps into contract/hub changes | Med | Low | Fallback is a game-local view variant (scene view logic only); anything platform-side is out of scope — stop and report |
| Risk | Fallback lands after the gate and skips re-verification | Med | Low | Re-run `npm run lint`, `npm test`, and the kid spec after any fallback change before finishing |
| Risk | Sign-off request phrased as if granted | Low | Low | The request names the entries as awaiting the OWNER's review; the provenance signOff record is only updated by the owner side |

Final hand-back: report the playtest outcome, the decision (proceed/iterate/revise), the fallback status, and the pending sign-off — these close HR-19 and HR-15 and finish the task's Definition of Done.