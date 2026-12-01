# Step 01: Six Shared Words (Lexicon, Word Cards, Provenance)

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** None
**Parallel with:** `02-projection-science`, `03-content-modules`, `04-game-docs`
**Note:** The lexicon records, the six word-card SVGs, their provenance entries, and the pinned test counts form ONE atomic change: `assetProvenance.test.ts` enforces set equality on shipped SVGs and pins `WORD_ENTRIES.length === 12`, so any partial landing turns the suite red.

**Goal:** Ship exactly the six idea words `shadow`, `light`, `puppet`, `screen`, `block`, `stage` as shared-lexicon records with bilingual word-card SVGs and provenance entries, and update every test that pins the old two-topic 12-word state.

This is the foundation every later step resolves against: the manifest (step 05) declares these IDs and the platform discovery quarantines a manifest whose words do not resolve (`src/platform/registry/discovery.ts:53-59`), so the lexicon MUST land in this phase, before any manifest file exists.

Follow `src/platform/content/lexicon/science.ts:9-16` exactly: `LIGHT_WORDS: readonly WordEntry[]` with `id`, `display`, `mother` (Vietnamese, matching the platform's existing bilingual style), `topic: 'light'`, `image: '/assets/words/<id>.svg'`. Word cards follow the existing `public/assets/words/*.svg` style (picture + large display word + smaller mother word, platform flat/rounded look).

#### Expected Output

- `src/platform/content/lexicon/light.ts` — `LIGHT_WORDS` (six `WordEntry` records, topic `light`)
- `src/platform/content/lexicon/index.ts` — append `LIGHT_WORDS` to `WORD_ENTRIES` (append-only; display order drives find-it distractors — do not reorder existing entries)
- `src/platform/content/lexicon.test.ts` — required-word count 12→18 + new `light` topic group assertion
- `src/platform/centralization.test.ts` — word-record owners list += `src/platform/content/lexicon/light.ts` (line ~46 pins the exact owners array)
- `src/platform/content/assetProvenance.test.ts` — `WORD_ENTRIES` length/count 12→18 (lines 104-105)
- `public/assets/words/shadow.svg`, `light.svg`, `puppet.svg`, `screen.svg`, `block.svg`, `stage.svg` (six NEW in-house SVGs)
- `assets-src/provenance.json` — six NEW entries (one per word SVG) following the existing game-art entry shape: `kind: 'art'`, `origin: 'in-house'`, `author: 'Science Pups project'`, `license: 'LicenseRef-Project-Authored'`, `sourceFile: <same deployed path>`, `date: '2026-11-30'`, `modifications: []`, `attribution: 'none'`, `reviewedBy: 'Science Pups owner'`, `status: 'final'`
- Provenance checksums refreshed via `node scripts/refresh-provenance.mjs` (the script recomputes sha256 for entries whose file exists; it never adds entries — add the entries first)

#### Success Criteria

- [X] `getWord(id)` resolves all six IDs from the shared lexicon index
- [X] `WORD_ENTRIES` has exactly 18 entries, all IDs globally unique; the `light` topic group is exported and asserted
- [X] All six `public/assets/words/<id>.svg` files exist, are original in-house art (no AI, no franchise terms in filename or content), and match the existing word-card style
- [X] `assets-src/provenance.json` lists the six new files with correct sha256 and valid entry fields
- [X] `npx vitest run src/platform/content/lexicon.test.ts src/platform/centralization.test.ts src/platform/content/assetProvenance.test.ts` passes
- [X] Full `npm test` passes; `npm run typecheck` and `npm run lint` stay green (verified on a tree containing only this step's changes: 127 files / 1109 tests, typecheck, lint all green; the later shared-gate reds are sibling mid-writes, see Completion Notes)

#### Subtasks

- [X] Create `src/platform/content/lexicon/light.ts` with the six `WordEntry` records (topic `light`, images `/assets/words/<id>.svg`)
- [X] Append `LIGHT_WORDS` to `WORD_ENTRIES` in `src/platform/content/lexicon/index.ts` (append after existing groups)
- [X] Update `src/platform/content/lexicon.test.ts`: 18 required words + `light` group
- [X] Update `src/platform/centralization.test.ts`: word-record owners += `light.ts`
- [X] Create the six word-card SVGs in `public/assets/words/` matching existing card style
- [X] Add the six entries to `assets-src/provenance.json`, then run `node scripts/refresh-provenance.mjs`
- [X] Update `src/platform/content/assetProvenance.test.ts` count 12→18
- [X] Run the targeted vitest files, then `npm test`, `npm run typecheck`, `npm run lint`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Word-card SVGs land without provenance entries → set-equality test fails and blocks the phase | High | Med | Add entries and SVGs in this single step; run refresh-provenance before running the tests |
| Risk | `centralization.test.ts` owners array left at two entries → exact-match failure | High | High | The owners array is an exact `toEqual` — add `light.ts` in the same edit as the lexicon file |
| Risk | Franchise-term or remote-reference scan flags a word SVG | Med | Low | Keep SVGs hand-authored and self-contained (no `<image href>`, no licensed shapes); the audit test lists offenders by path — fix before finishing |
| Risk | Mother-language wording drifts from existing bilingual style | Low | Low | Match `science.ts`/`ai.ts` register (short, child-facing Vietnamese); cross-check against existing entries |
| Risk | Concurrent siblings in this phase's parallel group may observe mid-edit repo states while this step runs | Low | Med | This step's OWN targeted test runs and deliverables (lexicon, cards, provenance) are authoritative; the full green gate lands at step 15 |

This step MUST also prove its own tests can fail: before the final run, temporarily remove one `WordEntry` and observe the count test go red, then restore it (the full HR-17 can-fail proof happens in step 15; this is the per-step discipline the project rule `verification-gates-must-fail` demands).

#### Completion Notes

- **Delivered:** `src/platform/content/lexicon/light.ts` (six records, topic `light`, Vietnamese mothers `bóng`, `ánh sáng`, `con rối`, `màn`, `chắn`, `sân khấu`, matching the short child-facing register of `science.ts`/`ai.ts`); append-only `WORD_ENTRIES`; six picture-only 256×256 SVGs in the existing flat/rounded palette; six provenance entries with refreshed sha256; test pins at 18 words, 18 complete images, and the `light` topic group; `centralization.test.ts` owners list now includes `light.ts`.
- **Can-fail proof (performed):** temporarily removed the `stage` record from `LIGHT_WORDS` and ran `npx vitest run src/platform/content/lexicon.test.ts` — 3 tests failed (18-count, topic group, six-ID resolution); restored the record and the file is green again.
- **Deviation (provenance `kind`):** the Expected Output bullet literally says `kind: 'art'`, but the platform's documented manifest (§5.2 of `docs/features/science-pups-platform/asset-provenance.md`) defines `word-card` as the kind for word SVGs and all 12 existing word entries use `word-card`. The six new entries use `kind: 'word-card'`; the schema accepts it and the success criterion ("valid entry fields") is met. Treating word cards as game art would be semantically wrong and inconsistent with the inventory.
- **Shared-gate state at hand-off:** the targeted three-file run is 41/41 green, and the full `npm test` (127 files / 1109 tests), `npm run typecheck`, and `npm run lint` all passed while the tree held only this step's changes. After parallel steps 02/03/04 began writing, shared gates show their mid-edit failures only (`src/games/shadow-puppet/science.ts` citation URLs hit `networkAudit.test.ts`; `src/games/shadow-puppet/content.test.ts` has unresolved types; `documentationStructure.test.ts` sees the in-progress docs). No failure names a step-01 file; the phase note assigns the authoritative full green gate to step 15.