# Step 04: Four Game Docs and Documentation-Audit Updates

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** None
**Parallel with:** `01-six-shared-words`, `02-projection-science`, `03-content-modules`
**Note:** Mixed-docs-and-code step: the dominant correctness risk is the two TypeScript checker edits, hence the developer agent. This step is the ONLY writer of `documentationBoundaryChecks.ts`, `documentationDefinitionChecks.ts`, and the platform test-cases links — one atomic change per the analysis ordering risk. Step 13 owns `design.md` + README only; no file overlap.

**Goal:** Author the four game docs with a traceable rule → use case → test case matrix, and update the two documentation-audit checkers plus the platform test-cases game links in the SAME change (the structure/definition checks enforce these together — the analysis pins this ordering).

Follow `docs/game/volcano/` and `docs/game/teach-cog/` conventions. Game-scoped IDs are `BR-SHADOW-*` and `TC-SHADOW-*`; NEVER redefine platform `BR-*`/`TC-*` IDs. Platform rules referenced (not restated): BR-6, BR-7, BR-9, BR-13, BR-25.

#### Expected Output

- `docs/game/shadow-puppet/design.md` — Goal → Story → Mission chain (goal: shadow forms when an object blocks light; a puppet closer to the lamp casts a bigger shadow; the child places lamp + puppets + screen), the science model with all five BR-25 elements (phenomenon, source-cited causal chain — Exploratorium "Outdoor Shadows", Scientific American "Change the Size of a Shadow!", NASA umbra/penumbra diagram — interaction mapping, honest simplifications, story-trigger vs science-model separation), the word-moment table (2/3/1 distribution), split-view layout, projection geometry, save design, and a playtest-record section noting the script + signals (filled in by step 16)
- `docs/game/shadow-puppet/business-rules.md` — `BR-SHADOW-*` rules covering: the science spine honesty (size direction nearer-lamp-bigger), the story shell (no text, dialogue via guide), save/version guards, replay badge/star semantics, parent reset clears stars only (save + badge remain), platform JSON backup excludes game state (accepted limitation), no-fail interactions, accessibility target sizes, reduced motion, no audio
- `docs/game/shadow-puppet/use-cases.md` — `UC-SHADOW-*` use cases in Gherkin (fresh run through three missions, resume recap, wrong-rail, wrong detent, premature bell, idle escalation, replay, parent reset)
- `docs/game/shadow-puppet/test-cases.md` — `TC-SHADOW-*` inventory with the trace matrix shape: `| ID | Business rule | Use case | Scenario / expected | Channel (automated | manual) |` — every rule anchored by a use case, every test case anchored by both (rubric `Game Documentation Fidelity & Traceability`)
- `src/test/documentationBoundaryChecks.ts` — rename `LAUNCH_GAME_SLUGS` → `DOCUMENTED_GAME_SLUGS`, add `shadow-puppet`; add `BR-SHADOW-\d+|TC-SHADOW-\d+` to the `GAME_SCOPED_ID` pattern; add `BR-SHADOW-\d+` to `MISPLACED_PLATFORM_ID` so platform docs cannot contain game-scoped IDs
- `src/test/documentationDefinitionChecks.ts` — extend `gameOwnershipViolations` with the `BR-SHADOW` branch; `PLATFORM_RULE_COUNT` stays 25
- `docs/features/science-pups-platform/test-cases.md` — add game links (link to `docs/game/shadow-puppet/`, do not restate game detail)

#### Success Criteria

- [X] All four files exist with `BR-SHADOW-*` rules, Gherkin use cases, and `TC-SHADOW-*` cases; no platform BR/TC ID redefined (HR-13)
- [X] `design.md` carries the Goal → Story → Mission chain, the full BR-25 science spine with citations, and the word-moment table (HR-14 game-doc half)
- [X] The trace matrix links every test case to its business rule and use case with an explicit automated/manual channel (rubric contrast anchor)
- [X] The size rule reads nearer-the-lamp-bigger everywhere; no line claims the lamp "makes" a shadow (BR-25 / rubric `Science Model Integrity` direction)
- [X] Platform test-cases file links to the game folder instead of restating its cases
- [X] The documentation audit tests pass: `npm test` (boundary, definition, and structure checks) stays green; `npm run lint` green

#### Subtasks

- [X] Author `docs/game/shadow-puppet/design.md`
- [X] Author `docs/game/shadow-puppet/business-rules.md`
- [X] Author `docs/game/shadow-puppet/use-cases.md` (Gherkin)
- [X] Author `docs/game/shadow-puppet/test-cases.md` (trace matrix with channel column)
- [X] Update `src/test/documentationBoundaryChecks.ts` (rename + slug + scoped-ID patterns)
- [X] Update `src/test/documentationDefinitionChecks.ts` (game-ownership branch)
- [X] Add game links to `docs/features/science-pups-platform/test-cases.md`
- [X] Run `npm test` and fix any documentation-audit fallout within this step's scope

#### Implementation notes (discoveries and deviations)

- The `LAUNCH_GAME_SLUGS` → `DOCUMENTED_GAME_SLUGS` rename also required the mechanical import/re-export update in `src/test/documentationStructureChecks.ts`, plus new shadow-puppet fixtures in `src/platform/__fixtures__/docs/documentationFixtures.ts` (the synthetic valid map must satisfy the new slug's artifact and traceability rules). Two new synthetic violation cases prove the new patterns can fail: a `BR-SHADOW-9` rule outside its game folder (`documentationStructure.test.ts`) and a `BR-SHADOW-9` game-scoped ID in platform text (`releaseReadiness.test.ts`). A real-tree test now asserts that shadow-puppet's four docs carry game rules, Gherkin, and test cases (HR-13 integration case).
- The stale `LAUNCH_GAME_SLUGS` mention in `.claude/skills/vite-phaser-minigame-platform/SKILL.md`'s post-v1 checklist was updated to the renamed symbol (instruction files must not point at renamed symbols).
- Final full `npm test` state: 1199 passed, 1 failed. The only failure is `src/platform/networkAudit.test.ts`, caused by the three source URLs stored as string values in `src/games/shadow-puppet/science.ts` (owned by parallel step `02-projection-science`, mid-flight during this step). It is not documentation-audit fallout; the boundary, definition, and structure audits (31 tests) are green. The owning step must move those URLs out of runtime data (comments or docs) or the phase gate stays red.
- Documentation audit tests green: `npx vitest run src/platform/documentationStructure.test.ts src/platform/releaseReadiness.test.ts` → 31/31 passed; `npm run lint` and `npm run typecheck` clean.
- Phase 1 review iteration 1 (Medium, waste): `design.md` claimed the audience lanes made "three shadows never overlap", which the pinned geometry contradicts (the mission-3 moon shadow is 455 px inside a 500 px panel, and all three target shadows overlap; lane centres are 70 px apart). The sentence now says the lanes separate shadow centres, not shadow widths, and that a wider near-lamp shadow can overlap its neighbour. No projection constant changed.
- Phase 1 review iteration 1 (Low, spec_compliance): trace-matrix linkage is now enforced by the audit, not only authored. A new `src/test/documentationTraceChecks.ts` resolves every `TC-*` row in a trace-matrix inventory to a rule defined in the same game folder (`BR-SHADOW-*`) and a use case defined in the same folder's Gherkin (`Scenario: UC-SHADOW-*`); `documentationDefinitionChecks.ts` now extracts `Scenario: UC-*` definitions; `checkDocumentationStructure` composes the new rule and reports the new `orphaned-test-case` code. The synthetic game fixtures moved to `gameDocumentationFixtures.ts` (both fixture modules stay under 200 lines), and the shadow fixture carries the trace-matrix shape.
- New focused suite `src/platform/documentationTraceLinkage.test.ts` (4 tests): the real shadow inventory resolves and declares the trace header; the composed audit reports an unknown business rule, an unknown use case, and a row naming no rule.
- Can-fail proof for the new rule: temporarily rewrote `TC-SHADOW-01`'s rule cell to `BR-SHADOW-99`; both the focused real-tree test and the composed `documentationStructure` audit failed with `orphaned-test-case`, then the row was restored.
- Post-fix verification: `npx vitest run src/platform/documentationStructure.test.ts src/platform/documentationTraceLinkage.test.ts src/platform/releaseReadiness.test.ts` → 35/35 passed; full `npm test` → 131 files, 1204/1204 passed; `npm run typecheck` clean; `npm run lint` clean (gate re-proven to fail on a planted unused variable).

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Slug rename lands without the four docs → structure/definition checks fail and block the phase | High | Med | All four docs and both checker edits are this ONE step (analysis ordering risk) |
| Risk | A `TC-SHADOW-*` or `BR-SHADOW-*` entry duplicates a platform ID or lands in a platform doc | High | Low | Grep the emitted docs for platform `BR-\d+|TC-\d+` IDs and for `BR-SHADOW` outside `docs/game/*` |
| Risk | Trace matrix reads as a bare checklist without rule/use-case/channel linkage (rubric score_2) | Med | Med | Use the table shape from the rubric's score_4 example as the template from the first draft |
| Risk | Docs restate platform rules instead of linking (audit + rubric) | Med | Low | Reference platform BR-6/7/9/13/25 by ID with a link; never copy their text |
| Risk | Doc-heavy content causes lint/line-length noise | Low | Low | Keep tables compact; run lint before finishing |
| Risk | Concurrent siblings in this phase's parallel group may observe mid-edit repo states while this step runs | Low | Med | This step's OWN docs + checker deliverable is authoritative; the full green gate lands at step 15 |

The four docs are the rubric's `Game Documentation Fidelity & Traceability` evidence and are consumed again by step 13 (platform design links) — keep heading IDs stable (e.g. `## Science model`, `## Word moments`).