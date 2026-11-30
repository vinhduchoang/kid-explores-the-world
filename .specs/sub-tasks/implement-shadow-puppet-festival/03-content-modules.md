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

- [ ] Every line has non-empty `display` and `mother` (and `repeat` where present is non-empty) — mirrors contentLint's assertions
- [ ] Every step's `lineId` resolves in lines and `targetId` in targets; `critical` flags cover exactly the four critical steps
- [ ] `WORD_MOMENTS` maps exactly the six words to the brief's six actions, no duplicates
- [ ] `SHADOW_WORD_IDS` equals the six brief IDs, no `WordEntry`-shaped records exported (centralization pitfall CK-13; `content/words.ts` exports only ID literals)
- [ ] `TARGET_RECTS` values match the named sizes; every value ≥ 120 design px (the smallest named, detents/quest strip)
- [ ] `content.test.ts` passes; `npx vitest run src/games/shadow-puppet/content.test.ts` green; `npm run typecheck` and `npm run lint` stay green

#### Subtasks

- [ ] Create `src/games/shadow-puppet/content/words.ts` (ID literals only)
- [ ] Create `src/games/shadow-puppet/content/targets.ts` (named rects)
- [ ] Create `src/games/shadow-puppet/content/lines.ts` (all narration lines + `WORD_MOMENTS`)
- [ ] Create `src/games/shadow-puppet/content/steps.ts` (guide steps + critical flags + `dragTo`)
- [ ] Create `src/games/shadow-puppet/content/index.ts` (`SHADOW_CONTENT`, `SHADOW_LINES`, `SHADOW_STEPS`, `SHADOW_TARGETS`)
- [ ] Write `src/games/shadow-puppet/content.test.ts` covering resolutions, critical flags, word-moment mapping, target sizes
- [ ] Run the new test, then `npm run typecheck` and `npm run lint`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Line/step/target ID mismatch would fail content lint in step 12 (and confuse the machine beats in step 06) | High | Med | Single consistent ID vocabulary: reference IDs from these modules in every consumer |
| Risk | Vietnamese narration drifts from child-facing register used in volcano/teach-cog lines | Med | Med | Read `volcano/content/lines.ts` and `teach-cog/content/lines.ts` before authoring; keep lines short (speech ~14 s cap) |
| Risk | `words.ts` accidentally grows `WordEntry`-like fields (image/topic) and trips the centralization scan | Med | Low | Export only `as const` ID arrays + a type alias; add the explanatory comment |
| Risk | Content lint (step 12) later rejects a line/step shape | Low | Low | Mirror the volcano shapes exactly; the content test in this step asserts the same invariants contentLint does |
| Risk | Concurrent siblings in this phase's parallel group may observe mid-edit repo states while this step runs | Low | Med | This step's OWN `content.test.ts` run and deliverables are authoritative; the full green gate lands at step 15 |

Lines are line ID keys consumed by machine beat effects (`say`), so keep IDs stable across steps 03→06→09: prefer explicit kebab IDs such as `m1LampPrompt`, `m1FirstShadow`, `m3Show`, `celebrationThanks`, `recapContinue`, `wrongRail`, `bellTooSoon`.