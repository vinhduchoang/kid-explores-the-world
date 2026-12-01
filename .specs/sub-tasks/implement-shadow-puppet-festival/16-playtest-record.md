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

- [X] The playtest script was executed per the task (both sessions) — or, if the owner could not run it in this window, the record states exactly what ran, what is blocked, and the pending owner steps (HR-19 never faked)
  - Owner-unavailable branch: no session ran (no record exists in the repository or this session); the design doc states NOT RUN, what is blocked (owner/child availability), and the exact pending owner steps and observation fields.
- [X] Every success signal has an observed value or an explicit "not recorded / pending" mark; a 4/5 or the iterate/revise path is documented as the decision with the weak area named
  - All five signals carry "Not recorded — pending"; the decision is recorded as pending because no score exists. No score, weak area, timing, quote, or decision was fabricated.
- [X] The front-on fallback was applied (with its tests re-run: `npm test` + the kid spec) OR the deviation was recorded with rationale (D6)
  - Deviation recorded: not triggered — D6 makes the front-on view the playtest fallback, and no Session 1 evidence exists. No product code changed.
- [X] Star/save semantics verified in the record: parent reset clears stars only (save + badge remain) and the platform JSON backup excludes game state — both already documented (steps 04/13) and now confirmed against the built app
  - Confirmed against the built app's real code paths and automated checks (not a manual device run); the manual TC-SHADOW-53 observation remains pending with the playtest.
- [X] The owner sign-off request is on record with the exact provenance entries needing review
  - Filed in this step's report and listed under Implementation Notes below; the provenance `signOff` record is unchanged.
- [X] After any fallback code change: `npm run lint`, `npm test` green again
  - N/A: no fallback code change. The docs-only edit was re-verified anyway — `npm run lint` clean and `npm test` 154 files / 1423 tests passed.

#### Subtasks

- [X] Assemble the playtest kit (verified build from step 15, script, paper record sheet)
  - Kit recorded in the design doc: the green full-gate build, the session script, and the printable observation/record template.
- [ ] Run/coordinate Session 1 and record the signals
  - PENDING OWNER ACTION — no child session has occurred; no value recorded.
- [ ] Run/coordinate Session 2 (real lamp + screen + toy) and record the transfer observation
  - PENDING OWNER ACTION — no child session has occurred; no value recorded.
- [ ] Score the 4/5 gate and write the decision into the design doc's playtest section
  - PENDING OWNER ACTION — cannot score without observed session values; the decision rules are in place and the decision is marked pending.
- [X] If the split view failed: implement the front-on fallback (game-local) + re-run tests; else record the deviation note
  - Deviation note recorded (not triggered); no fallback code applied.
- [X] Verify and note the parent-reset and backup-exclusion behaviors against the built app
  - Verified via the real profile-store/backup code paths and their tests; manual device observation stays pending.
- [X] File the owner sign-off request and surface the request in the step report
  - Request filed with the exact 20 entries in the implementation notes below and in the hand-back report.

#### Implementation Notes

- **Playtest state: NOT RUN — pending owner/child availability.** No session record exists in the repository or in this step's session context, so no value was transcribed and nothing was fabricated. `docs/game/shadow-puppet/design.md` §Playtest record now records: the NOT RUN status (2026-12-01), the prepared kit, the Session 1 and Session 2 observation templates (time to first action, help events, mission times, word cards skipped, affect, replay request, retell; and the real-world toy placement + size-change observation), all five success signals marked "Not recorded — pending", the decision table with the decision itself pending, and the front-on fallback deviation record.
- **What the owner must do to close HR-19:** run Session 1 (tablet landscape, sound on, Vietnamese voice installed, offline; observer does not point) and Session 2 (next day; real lamp/phone flashlight, paper screen or wall, toy), then fill the observed columns and write the score, decision, and weak area in the playtest record. The record stays pending until then; paper notes only, no analytics.
- **Front-on fallback: not applied.** D6 makes the front-on view the playtest fallback, and no Session 1 evidence exists, so applying it would be unjustified. The deviation is recorded in the design doc; no product code, test, or contract changed. The fallback re-verification rule (`npm run lint`, `npm test`, kid spec) is therefore not triggered.
- **Star/save semantics confirmed against the built app (not a manual device run):** `resetStars` writes only the `profile:*` `stars` key (`src/platform/storage/profileMutations.ts:153-158`), leaving the `game:shadow-puppet:story` save and the badge intact; the backup document carries settings and profile only (`src/platform/storage/backup.ts:32-41`) and `backup.test.ts` asserts the export contains no `game:` state. Pinned by `profileStore.test.ts` (IndexedDB-backed store), `backup.test.ts`, and `docsReflection.test.ts`. The manual TC-SHADOW-53 parent-reset observation remains pending with the playtest.
- **Observed verification runs (2026-12-01):** `npx vitest run src/games/shadow-puppet/docsReflection.test.ts src/platform/storage/backup.test.ts src/platform/storage/profileStore.test.ts src/platform/content/assetProvenance.test.ts` → 4 files / 45 tests passed; documentation audits (`documentationStructure`, `documentationTraceLinkage`, `releaseReadiness`, plus `docsReflection`) → 39 tests passed; `npm run lint` → clean; `npm test` → 154 files / 1423 tests passed. The E2E suite was not re-run because this step changed documentation only.
- **Scope:** only `docs/game/shadow-puppet/design.md` (playtest record) and this sub-task file changed. No product code, no tests, no other docs. The recorded `motionPreference`/viewport deviation copies were not touched (accepted debt under D3/R15).
- **Owner sign-off request (HR-15) — filed via the step report; the `signOff` record is unchanged.** The owner must review the 20 new in-house entries in `assets-src/provenance.json` and record a new `signOff` (the current record is `{"reviewedBy":"Science Pups owner","reviewedAt":"2026-11-29","releaseVersion":"0.2.0"}`, which predates these assets). All 20 are `origin: in-house`, `license: LicenseRef-Project-Authored`, author "Science Pups project"; the provenance test passes. Only the owner grants sign-off. Exact entries:
  - `public/assets/games/shadow-puppet/badge-shadow-maker.svg`
  - `public/assets/games/shadow-puppet/bell.svg`
  - `public/assets/games/shadow-puppet/co-den-happy.svg`
  - `public/assets/games/shadow-puppet/co-den-worried.svg`
  - `public/assets/games/shadow-puppet/icon.svg`
  - `public/assets/games/shadow-puppet/lamp.svg`
  - `public/assets/games/shadow-puppet/lantern.svg`
  - `public/assets/games/shadow-puppet/puppet-bird.svg`
  - `public/assets/games/shadow-puppet/puppet-moon.svg`
  - `public/assets/games/shadow-puppet/puppet-rabbit.svg`
  - `public/assets/games/shadow-puppet/puppet-rack.svg`
  - `public/assets/games/shadow-puppet/screen-face.svg`
  - `public/assets/games/shadow-puppet/screen-side.svg`
  - `public/assets/games/shadow-puppet/stage-backdrop.svg`
  - `public/assets/words/block.svg`
  - `public/assets/words/light.svg`
  - `public/assets/words/puppet.svg`
  - `public/assets/words/screen.svg`
  - `public/assets/words/shadow.svg`
  - `public/assets/words/stage.svg`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Owner/child unavailable during this execution window | High | Med | Record the prepared script + pending actions honestly; surface to the orchestrator as the task's final open item (the D16 gate then gates #1's START, not this task's hand-back) |
| Risk | Playtest evidence invented to close HR-19 | High (integrity) | Low | The record distinguishes observed values from pending ones; never fabricate a child session |
| Risk | Front-on fallback scope-creeps into contract/hub changes | Med | Low | Fallback is a game-local view variant (scene view logic only); anything platform-side is out of scope — stop and report |
| Risk | Fallback lands after the gate and skips re-verification | Med | Low | Re-run `npm run lint`, `npm test`, and the kid spec after any fallback change before finishing |
| Risk | Sign-off request phrased as if granted | Low | Low | The request names the entries as awaiting the OWNER's review; the provenance signOff record is only updated by the owner side |

Final hand-back: report the playtest outcome, the decision (proceed/iterate/revise), the fallback status, and the pending sign-off — these close HR-19 and HR-15 and finish the task's Definition of Done.