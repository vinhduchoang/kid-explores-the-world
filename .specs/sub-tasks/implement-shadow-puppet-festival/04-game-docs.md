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

- [ ] All four files exist with `BR-SHADOW-*` rules, Gherkin use cases, and `TC-SHADOW-*` cases; no platform BR/TC ID redefined (HR-13)
- [ ] `design.md` carries the Goal → Story → Mission chain, the full BR-25 science spine with citations, and the word-moment table (HR-14 game-doc half)
- [ ] The trace matrix links every test case to its business rule and use case with an explicit automated/manual channel (rubric contrast anchor)
- [ ] The size rule reads nearer-the-lamp-bigger everywhere; no line claims the lamp "makes" a shadow (BR-25 / rubric `Science Model Integrity` direction)
- [ ] Platform test-cases file links to the game folder instead of restating its cases
- [ ] The documentation audit tests pass: `npm test` (boundary, definition, and structure checks) stays green; `npm run lint` green

#### Subtasks

- [ ] Author `docs/game/shadow-puppet/design.md`
- [ ] Author `docs/game/shadow-puppet/business-rules.md`
- [ ] Author `docs/game/shadow-puppet/use-cases.md` (Gherkin)
- [ ] Author `docs/game/shadow-puppet/test-cases.md` (trace matrix with channel column)
- [ ] Update `src/test/documentationBoundaryChecks.ts` (rename + slug + scoped-ID patterns)
- [ ] Update `src/test/documentationDefinitionChecks.ts` (game-ownership branch)
- [ ] Add game links to `docs/features/science-pups-platform/test-cases.md`
- [ ] Run `npm test` and fix any documentation-audit fallout within this step's scope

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