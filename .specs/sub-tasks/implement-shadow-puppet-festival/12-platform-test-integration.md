# Step 12: Platform Test Integration (contentLint, Word Garden, Wording Sweep)

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 4
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `03-content-modules`, `05-manifest-skeleton`, `11-game-boot-integration`
**Parallel with:** `13-platform-docs-readme`, `14-e2e-suite`
**Note:** File ownership is exclusive per track: this step owns `src/**` only (step 13 owns `docs/**` + `README.md`; step 14 owns `e2e/**`). Do not edit files in the other tracks' trees even if a wording sweep tempts you — record findings for the owning step instead via the scratchpad/notes.

**Goal:** Add the third game to the remaining two hardcoded platform test surfaces and sweep every stale two-game wording in `src/**` — completing HR-16's test side.

`contentLint.integration.test.ts` imports the manifests statically, so it did not break earlier; now it must COVER the new game. `wordGardenCoverage.test.ts` pins the two manifests explicitly and must add the third.

#### Expected Output

- `src/platform/contentLint.integration.test.ts` — import `shadowManifest` from `../games/shadow-puppet/manifest` and `SHADOW_CONTENT`/`SHADOW_LINES` from `../games/shadow-puppet/content`; add a `SHADOW_CONTENT`-shaped `GameContent` entry to `CONTENTS` and `MANIFESTS`; update "both games" wording (description comments, test names)
- `src/platform/content/wordGardenCoverage.test.ts` — third manifest + wording (lines ~33, 51-61 per the analysis)
- `src/games/shadow-puppet/discovery.integration.test.ts` — the HR-1 integration case: imports the real manifest default export and the real loader (`../index`), asserts `manifest.id === 'shadow-puppet'` (id equals the folder name), the loader exports `mount`/`unmount` functions (matching loader), every `targetWordIds` entry resolves via `getWord` (resolvable target words), and the manifest passes the registry's manifest schema via `safeParse` (follow the `manifestSchema.test.ts` idiom — no fixture stubs)
- Sweep of `src/**` for stale hardcoded two-game assumptions (CK-17): grep for `both games`, `two games`, `two launch games`, `12` word counts, `two play surfaces` in test/spec wording — update to three-game wording where the third game now counts; leave `LAUNCH_GAME_IDS`/v1-pair phrasing in platform code alone (the v1 pair stays the launch set — that wording is still true); DO NOT touch `e2e/**` (step 14) or `*.md` docs (step 13)

#### Success Criteria

- [ ] contentLint validates the new manifest + `GameContent` with zero issues; the six-to-eight band and >10 distinct-word union include shadow-puppet's six
- [ ] wordGardenCoverage passes with the third manifest integrated and wording updated
- [ ] The new discovery integration test passes — the catalogue facts hold against the real folder: id equals the folder name, a matching loader, resolvable target words, schema-valid manifest (HR-1 integration case)
- [ ] No stale "both/two games" wording remains anywhere in `src/**` where the third game now counts (CK-17 half applied to src)
- [ ] `npm run lint`, `npm run typecheck`, and full `npm test` pass

#### Subtasks

- [ ] Update `src/platform/contentLint.integration.test.ts` (manifest + content + wording)
- [ ] Update `src/platform/content/wordGardenCoverage.test.ts` (manifest + wording)
- [ ] Create `src/games/shadow-puppet/discovery.integration.test.ts` (real manifest + loader + schema; the HR-1 integration case)
- [ ] Grep-sweep `src/` for stale two-game wording; fix within `src/**`; note any e2e/docs findings for steps 13/14
- [ ] Run the full `npm test`, plus `npm run typecheck` and `npm run lint`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | contentLint import of a not-yet-exported symbol from the game content index | Low | Low | `SHADOW_CONTENT`, `SHADOW_LINES` were exported by step 03; use those exact names (verify before importing) |
| Risk | Wording sweep rewrites a still-true v1-pair statement (LAUNCH_GAME_IDS stays the v1 pair — HR-18) | Med | Med | Only change wording where the third game now COUNTS; the launch-pair statements remain accurate and belong to kidFlow/e2e anyway (step 14) |
| Risk | Stale wording missed by the grep (phrasing variants) | Low | Low | Grep variants: `both games`, `two game`, `2 game`, `12 words`, `the two`, `two launch`; then read matched lines in context |
| Blocker | None known — the game folder is complete since phase 3 | — | — | — |

After this step, the vitest suite is the final platform-integration state; only E2E, docs, and the gate remain.