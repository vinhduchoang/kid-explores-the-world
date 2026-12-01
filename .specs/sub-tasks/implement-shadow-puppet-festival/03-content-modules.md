# Step 03: Game Content Modules (Lines, Steps, Targets, Words)

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** None
**Parallel with:** `01-six-shared-words`, `02-projection-science`, `04-game-docs`
**Note:** `content/words.ts` is the CANONICAL list of the six IDs; the manifest (step 05) imports `SHADOW_WORD_IDS` from it, so manifest/content equality is true by construction — no duplicated literals to drift.

**Goal:** Author the game's entire bilingual content surface — narration lines, guide steps, target rects, and word IDs — as pure modules the story machine (step 06) and the scene (phases 3) consume, with a content test matching the platform's content-lint expectations.

Follow `src/games/volcano/content/` (`index.ts` exports `VOLCANO_CONTENT`, `VOLCANO_LINES`), `src/games/teach-cog/content/*` for shapes. The six word IDs are the brief's: `shadow`, `light`, `puppet`, `screen`, `block`, `stage` (matches step 01's lexicon records — reference the ID literals only).

#### Expected Output

- `src/games/shadow-puppet/content/words.ts` — `SHADOW_WORD_IDS` as `as const` string literals ONLY, with a comment stating the shared lexicon owns the `WordEntry` records (CK-13: this file MUST NOT export word entries)
- `src/games/shadow-puppet/content/lines.ts` — all bilingual narration lines (`display`/`mother`/`repeat` where repeated) for the full story loop: M1 intro + lamp prompt + first shadow, M2 rack intro + three-shadow moment, M3 detent goal + show, thanks, badge, replay prompt, recap lines, wrong-rail/bell prompts, plus the `WORD_MOMENTS` mapping (M1 `light` at lamp-landing and `shadow` at first shadow; M2 `puppet` when the first puppet leaves the rack, `block` when the rabbit enters the beam, `screen` when the bird's shadow lands; M3 `stage` when the show begins)
- `src/games/shadow-puppet/content/steps.ts` — guide steps with `lineId`/`targetId`, `critical: true` for exactly: lamp, first shadow, first size match, bell; `dragTo` targets for the ghost-hand demo (follow volcano `steps.ts`)
- `src/games/shadow-puppet/content/targets.ts` — `TARGET_RECTS` with the named sizes in design px: lamp 160, stand 180, puppets 140, rack slots 160, detents 120, bell 160, quest strip 120, recap continue 160
- `src/games/shadow-puppet/content/index.ts` — `SHADOW_CONTENT` in the shared `GameContent`-shaped export (gameId `shadow-puppet`, lines, steps, targets), following `volcano/content/index.ts`
- `src/games/shadow-puppet/content.test.ts` — content invariants

#### Success Criteria

- [X] Every line has non-empty `display` and `mother` (and `repeat` where present is non-empty) — mirrors contentLint's assertions
- [X] Every step's `lineId` resolves in lines and `targetId` in targets; `critical` flags cover exactly the four critical steps
- [X] `WORD_MOMENTS` maps exactly the six words to the brief's six actions, no duplicates
- [X] `SHADOW_WORD_IDS` equals the six brief IDs, no `WordEntry`-shaped records exported (centralization pitfall CK-13; `content/words.ts` exports only ID literals)
- [X] `TARGET_RECTS` values match the named sizes; every value ≥ 120 design px (the smallest named, detents/quest strip)
- [X] `content.test.ts` passes; `npx vitest run src/games/shadow-puppet/content.test.ts` green; `npm run typecheck` and `npm run lint` stay green

#### Subtasks

- [X] Create `src/games/shadow-puppet/content/words.ts` (ID literals only)
- [X] Create `src/games/shadow-puppet/content/targets.ts` (named rects)
- [X] Create `src/games/shadow-puppet/content/lines.ts` (all narration lines + `WORD_MOMENTS`)
- [X] Create `src/games/shadow-puppet/content/steps.ts` (guide steps + critical flags + `dragTo`)
- [X] Create `src/games/shadow-puppet/content/index.ts` (`SHADOW_CONTENT`, `SHADOW_LINES`, `SHADOW_STEPS`, `SHADOW_TARGETS`)
- [X] Write `src/games/shadow-puppet/content.test.ts` covering resolutions, critical flags, word-moment mapping, target sizes
- [X] Run the new test, then `npm run typecheck` and `npm run lint`

#### Implementation Notes

- The expectation tables live in `src/games/shadow-puppet/__fixtures__/contentExpectations.ts` (the platform's `__fixtures__` convention) so `content.test.ts` stays under the 200-line file limit while keeping one readable case table per invariant.
- `WORD_MOMENTS` is grouped by mission (`m1`/`m2`/`m3`, distribution 2/3/1) and each moment carries the brief's action as a `trigger`, so the story machine (step 06) consumes the mapping instead of re-encoding it.
- Step content extends the platform's structural twin with `dragToId`; exactly four steps carry `critical: true` — `m1-lamp`, `m1-moon` (first shadow), `m3-moon-size` (authored first size match), `m3-bell`.
- Target geometry handed to later steps: the stand is centred on the projection lamp point `(200, 360)`; the lamp waits on the floor directly below at `(200, 560)`; detent hint centres match `projection.GEOMETRY` (`x 360/460/600`, rails `y 320/360/400`); the quest strip is `360x120` — three 120 px picture goals, so the named 120 is each goal's size and the strip height.
- Detent hint rects overlap slightly because the 120 px minimum is wider than the 100 px detent spacing; the functional snap uses nearest-centre (`projection.detentFor`), never the hint rects.
- Verified against the real platform lint (temporary throwaway test, removed): `validateAll` with `WORD_ENTRIES` and a manifest-shaped record reports zero issues for the six key words, lines, and steps.
- Cross-lane observation for the orchestrator: `npm test` currently has one failure outside this step — `src/platform/networkAudit.test.ts` flags the three source URLs in the parallel step 02 file `src/games/shadow-puppet/science.ts`. This step's own test/typecheck/lint are green.
- Review iteration 1: removed the unused `MIN_INTERACTIVE_SIZE` and `isShadowTargetId` exports from `targets.ts` (no in-tree consumers; reintroduce them in the step that consumes them). The contractual exports `TARGET_RECTS` and `TARGET_IDS`, and the fixture's named-size and detent-centre assertions, are unchanged.
- Review iteration (Phase 3 review, issue on this file): removed the second geometry copy. `targets.ts` now derives the stand rect from `GEOMETRY.lamp` and all nine detent-hint rects from `GEOMETRY.detents`/`GEOMETRY.rails` via `centredRect`/`detentHint`; the named sizes stay local constants (stand 180, hints 120). `contentExpectations.ts` now holds `DETENT_HINT_ANCHORS` (hint id, rail, detent) instead of copied coordinates, and `content.test.ts` cross-pins every hint centre to `GEOMETRY.detents`/`GEOMETRY.rails` plus the stand centre to `GEOMETRY.lamp`. Can-fail proof: perturbing one hint rail and the stand centre failed the two cross-pin tests (2 failed), then reverted to 19 passing. Also reduced the stale `(HR-10, CK-20)` citation to `(HR-10)`. The step-11 rack relocation (rack y 420, puppets y 430), every named size, and the declaration order are unchanged; the full game suite (23 files, 265 tests), typecheck, and lint are green.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Line/step/target ID mismatch would fail content lint in step 12 (and confuse the machine beats in step 06) | High | Med | Single consistent ID vocabulary: reference IDs from these modules in every consumer |
| Risk | Vietnamese narration drifts from child-facing register used in volcano/teach-cog lines | Med | Med | Read `volcano/content/lines.ts` and `teach-cog/content/lines.ts` before authoring; keep lines short (speech ~14 s cap) |
| Risk | `words.ts` accidentally grows `WordEntry`-like fields (image/topic) and trips the centralization scan | Med | Low | Export only `as const` ID arrays + a type alias; add the explanatory comment |
| Risk | Content lint (step 12) later rejects a line/step shape | Low | Low | Mirror the volcano shapes exactly; the content test in this step asserts the same invariants contentLint does |
| Risk | Concurrent siblings in this phase's parallel group may observe mid-edit repo states while this step runs | Low | Med | This step's OWN `content.test.ts` run and deliverables are authoritative; the full green gate lands at step 15 |

Lines are line ID keys consumed by machine beat effects (`say`), so keep IDs stable across steps 03→06→09: prefer explicit kebab IDs such as `m1LampPrompt`, `m1FirstShadow`, `m3Show`, `celebrationThanks`, `recapContinue`, `wrongRail`, `bellTooSoon`.