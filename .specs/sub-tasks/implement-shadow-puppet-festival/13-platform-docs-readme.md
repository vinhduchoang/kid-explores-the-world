# Step 13: Platform Design Docs and README Updates

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 4
**Model:** sonnet
**Agent:** sdd:tech-writer
**Depends on:** `04-game-docs`, `11-game-boot-integration`
**Parallel with:** `12-platform-test-integration`, `14-e2e-suite`
**Note:** This step owns `docs/features/**` and `README.md` only; steps 12 (src) and 14 (e2e) own their trees. Link to the game docs — never restate game detail (the documentation audit enforces platform docs must not duplicate game detail).

**Goal:** Update the platform design doc to a post-v1 three-game world (R11's doc half, HR-14's platform half) and the README with the post-v1 prototype note, keeping the v1 two-launch-game claim accurate.

#### Expected Output

- `docs/features/science-pups-platform/design.md`:
  - §3: a v1 scope note — the two launch games plus the post-v1 Story Adventure prototype
  - §6.2: word-bank count 12→18 (six new `light`-topic words)
  - §10.1 (NEW): "Story Adventure prototype" subsection — shadow-puppet as the game-local proof of the format (no platform Story API yet); the deferred extraction seams; link to `docs/game/shadow-puppet/`; record ADR-5 as a decision note (first-boot seed auto-enables all discovered IDs, so fresh profiles see the third game while pre-existing profiles keep the v1 pair until the parent opts in — intended post-v1 onboarding, no code change)
  - §11 wording: play-surface count if it says "three" where four now exist (check the actual wording before changing)
  - §13: link to the new game docs
- `README.md` — the post-v1 prototype note (the third game exists as a prototype beyond the two launch games; playtest gated) + game link; keep the "two launch games" v1 claim (it stays true — `LAUNCH_GAME_IDS` remains the v1 pair)

#### Success Criteria

- [x] Platform design carries the §3 note, the §6.2 18-word count, the new §10.1 subsection with the ADR-5 decision note, and the §13 link — all LINKING to `docs/game/shadow-puppet/`, not restating game rules (HR-14 platform half)
- [x] README notes shadow-puppet as the post-v1 prototype with a link, while its launch-game claim remains the accurate v1 pair
- [x] `npm test` stays green (no documentation-audit violations — the audits check platform-vs-game doc boundaries); `npm run lint` green
- [x] No `BR-SHADOW-*`/`TC-SHADOW-*` ID appears in platform docs (the boundary check from step 04 enforces this)

#### Subtasks

- [x] Read `docs/features/science-pups-platform/design.md` §3, §6.2, §10, §11, §13 in context before editing
- [x] Add the §3 v1 scope note
- [x] Update §6.2 count and the word-bank table reference (18 words, six `light`)
- [x] Write the new §10.1 Story Adventure prototype subsection with the ADR-5 decision note + game link
- [x] Fix any §11 play-surface wording that says three where four now count
- [x] Add the §13 link
- [x] Update `README.md` (post-v1 prototype note + link; keep the v1 pair claim)
- [x] Run `npm test` and `npm run lint`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Platform doc restates game rules (audit violation; rubric `Game Documentation Fidelity` — platform edits must link, not duplicate) | Med | Med | Quote nothing from the game docs; reference by heading link + one line of context |
| Risk | § numbers shifted after edits break other cross-references | Low | Low | Add without renumbering (insert §10.1); grep for stale §-anchors afterward |
| Risk | README "two launch games" sweep rewords it into a lie (the v1 pair IS unchanged) | Low | Med | Keep the claim; add the prototype note beside it, not replacing it |
| Risk | Word-count edits miss a second occurrence (e.g. a table plus prose) | Low | Low | Grep §6.2 for "12" and "word" before/after; update every occurrence in that section |

The ADR-5 note is REQUIRED by the architecture (accepted decision, no code change) — it documents the first-boot seed asymmetry the owner accepted.

#### Implementation notes (discoveries and deviations)

- Phase 4 review iteration 3 (Medium, doc fidelity): TC-SHADOW-21 in `docs/game/shadow-puppet/test-cases.md` named an automated "Scene audit" that no test backed. Step 07 added `src/games/shadow-puppet/scenes/projectionShadows.test.ts`; the row now names its two assertion families — "positions the <puppet> shadow at the pure shadowRect centre for <rail>/<detent>" (27 cases) and "scales the <puppet> shadow through artScale for <rail>/<detent>" (27 cases) — and its channel cites the file. BR-SHADOW-01 / UC-SHADOW-01 are unchanged, and the trace-linkage audit stays green.
- The README provenance-command and release-smoke wording were left untouched; they remain recorded follow-ups outside this fix.
- Post-fix verification: `npx vitest run src/platform/documentationStructure.test.ts src/platform/documentationTraceLinkage.test.ts src/games/shadow-puppet/docsReflection.test.ts` → 23/23 passed; full `npm test` → 156 files, 1477/1477 passed; `npm run typecheck` clean; `npm run lint` clean.