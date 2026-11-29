# Step 03: Content Foundation (Languages, UI Strings, Lexicon, BilingualText)

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `02-contract-types-geometry`
**Parallel with:** None
**Note:** None

**Goal:** Build the one bilingual content system every kid and parent screen uses: exactly two languages with fixed defaults, complete shell/parent UI strings, a shared 12-word lexicon, and the single `BilingualText` renderer (display large, mother smaller directly beneath).

Implement:
- `src/platform/content/languages.ts`: `LANGUAGES = ['en', 'vi'] as const`; `DEFAULT_DISPLAY_LANGUAGE = 'en'`; `DEFAULT_MOTHER_LANGUAGE = 'vi'`; display names for each language (`English`, `Tiếng Việt`) as `BilingualText`; a helper that asserts the pair differs (a language cannot be both display and mother) if the design requires it.
- `src/platform/content/ui-strings.ts`: every shell, hub, parent and failure string as `BilingualText` with non-empty `display` and `mother`: splash prompt, hub labels, gear/parent entry, parent tabs (Games, Language, Audio, Progress, About), About section headings (Version, Diagnostics, Storage & backup, Privacy, Notices/FAQ), toggle labels, reset labels, volume labels, storage/durability warning, voice warning, offline/update banner, napping screen title and home label, Word Garden, sticker wall (including `stickerWallEmpty`, the gentle zero-star prompt), PIN set/confirm/error labels. Step 30 extends this file with the privacy statement, third-party-notice summary, parent FAQ, and PIN-recovery copy; this step must not add those bodies. No literal English-only UI string may be added later; consumers import from here.
- `src/platform/content/lexicon/science.ts`: `magma`, `hot`, `volcano`, `lava`, `boom`, `rock` — each `WordEntry = { id, display, mother, topic: 'science', image: '/assets/words/<id>.svg' }`.
- `src/platform/content/lexicon/ai.ts`: `robot`, `learn`, `shape`, `sort`, `color`, `toy` — each with `topic: 'ai'` and the same image convention.
- `src/platform/content/lexicon/index.ts`: `WORD_BANK` record by ID, `getWord(id)`, `getWordsByTopic(topic)`; a module-load duplicate-ID guard that throws in development and reports through the validator in production; total 12 unique words (≥10 distinct English collectibles).
- `src/platform/content/BilingualText.tsx`: props `{ text: BilingualText; size?: 'hero' | 'title' | 'body' | 'caption' | 'word'; as?: keyof JSX.IntrinsicElements; className?: string }`. Render one wrapper containing the display line first, then the mother line directly beneath. Use stable class names and `data-testid="bilingual-display"` / `"bilingual-mother"`. Never hide the mother line when a voice is missing; never draw text on a canvas. Add no reading-dependent interactive behavior.
- `src/styles/global.css`: add design tokens for bilingual typography (display strictly larger than mother at every size), a 96 px minimum interactive target variable, landscape-first layout/letterbox background, `touch-action: manipulation`, `user-select: none`, no remote fonts, and `prefers-reduced-motion` handling.

Tests:
- `src/platform/content/BilingualText.test.tsx`: DOM order display-before-mother; the display element carries the display class and the mother element the mother class; computed class variants map to distinct font sizes; both texts render when a voice warning exists.
- `src/platform/content/languages.test.ts`: exactly two languages; defaults are `en` display and `vi` mother.
- `src/platform/content/lexicon.test.ts`: 12 unique IDs; required launch IDs present; every entry has non-empty display/mother and an `/assets/words/<id>.svg` image path; duplicate detection throws.
- `src/platform/content/ui-strings.test.ts`: every string has non-empty display and mother text; values are objects (no plain strings).

#### Expected Output

- `src/platform/content/languages.ts`
- `src/platform/content/ui-strings.ts`
- `src/platform/content/lexicon/{science,ai,index}.ts`
- `src/platform/content/BilingualText.tsx`
- `src/styles/global.css` (tokens added)
- `src/platform/content/{BilingualText.test.tsx,languages.test.ts,lexicon.test.ts,ui-strings.test.ts}`

#### Success Criteria

- [X] Exactly two languages exist with English display / Vietnamese mother defaults
- [X] Every exported UI string is a `BilingualText` with non-empty `display` and `mother`
- [X] Lexicon contains the 12 launch words with unique IDs and resolvable image paths
- [X] `BilingualText` renders display before mother with the display typography class
- [X] The display line's font-size token is strictly larger than the mother line's at every size variant
- [X] No content string is English-only; no text is rendered into a canvas
- [X] `npm test src/platform/content` passes

#### Subtasks

- [X] Define languages and defaults in `src/platform/content/languages.ts`
- [X] Author the complete bilingual UI string table in `src/platform/content/ui-strings.ts`
- [X] Author the science and AI lexicons in `src/platform/content/lexicon/` with a duplicate guard
- [X] Implement `src/platform/content/BilingualText.tsx` with size variants and test ids
- [X] Extend `src/styles/global.css` with bilingual typography, 96 px target, and letterbox tokens
- [X] Write `BilingualText.test.tsx`, `languages.test.ts`, `lexicon.test.ts`, and `ui-strings.test.ts`
- [X] Run `npm run typecheck` and `npm test src/platform/content`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Vietnamese translations must be authored, not machine-translated blindly | Medium | Medium | Use short, concrete, child-directed Vietnamese; every line non-empty; review by a Vietnamese speaker (the parent) before ship; TC-MAN-01/02 |
| Risk | UI strings drift into inline English inside components | High | Medium | All screens import from `ui-strings.ts`; the final review checks for literal UI text |
| Risk | Lexicon ID duplicates across topics | High | Medium | `index.ts` duplicate guard + content lint test |
| Risk | 12 words do not cover later games | Low | Low | Shared-ID design allows reuse; adding words only appends to the lexicon |
| Risk | Font size tokens do not guarantee display > mother after CSS overrides | Medium | Medium | Unit test asserts distinct classes; E2E asserts computed sizes on real screens |

## Implementation Notes

Discovered and resolved during implementation:

- **Language names.** `LANGUAGE_NAMES` pairs the English name with its Vietnamese translation (`English` / `Tiếng Anh`, `Vietnamese` / `Tiếng Việt`) so every exported string is a real bilingual pair; both names required by the step (`English`, `Tiếng Việt`) are present. `isDistinctLanguagePair` is a pure predicate rather than a throwing assertion: the design does not force the two roles to differ, so the Language tab decides the policy (e.g. refuse or swap) without a module-load failure.
- **Duplicate guard split into pure functions.** `buildWordBank(entries)` throws, `findDuplicateWordIds(entries)` reports, and the module-load `createLaunchWordBank()` throws only when `import.meta.env.DEV`. Production keeps a first-wins lookup so bad content cannot blank the app; `WORD_ENTRIES` preserves every authored entry so the step-05 content validator can report the duplicate in production.
- **Two import styles for UI copy.** Each string is a named export (`stickerWallEmpty`, as step 15 names it) and is also collected in the frozen `UI_STRINGS` record, so later steps can import either the key or the table without a second copy.
- **Typography pins in tests.** `BilingualText.test.tsx` reads `src/styles/global.css` and asserts, per size variant, that the display token is strictly larger than the mother token and that every variant has its own sizes; it also pins the 96 px target, `touch-action`, `user-select`, no-webfont, letterbox, and reduced-motion rules. The component tests pin DOM order, stable classes, and test ids.
- **Extras kept in scope.** `global.css` adds a shared `.touch-target` utility on top of `--touch-target-min`; no screen layout was added (that stays with step 14's `shell.css`). UI copy includes the word-card find-it/skip labels so step 13 does not need literals.
- **Verification.** `npm run typecheck`, `npm run lint`, `npm test` (101/101 across 10 files; 57/57 in `src/platform/content`), and `npm run build` all pass.
- **Shared content primitives (Phase 1 review iteration 1 fix).** `src/platform/content/wordRules.ts` is now the single owner of the 6–8 target-word band (`TARGET_WORD_MIN`, `TARGET_WORD_MAX`), generic duplicate detection (`findDuplicateValues`), and the locale-independent string comparator (`compareStrings`). `findDuplicateWordIds` delegates to `findDuplicateValues(entries.map((entry) => entry.id))`, preserving its exact signature and first-duplicate ordering. `wordRules.test.ts` pins the primitives (band values, duplicate ordering, comparator behavior). Steps 05 and 09 must import these from `wordRules.ts` instead of restating them. Re-verified after the fix: `npm run typecheck`, `npm run lint`, `npm run build`, and `npm test` (318/318 across 27 files; 90/90 in `src/platform/content`).
- **UI-string table split (Phase 3 review iteration 1 fix).** `ui-strings.ts` is now a 46-line barrel; the copy lives in `shellStrings.ts` (45 lines), `parentAreaStrings.ts` (112), and `runtimeStrings.ts` (80), each exporting a table spread into `UI_STRINGS`, while `aboutStrings`/`privacyStrings`/`helpStrings` re-exports are unchanged. Every named export and every key/value (and key order) is byte-identical, proven against a captured pre-split runtime snapshot; `ui-strings.test.ts` is untouched. Re-verified: `npm run typecheck`, `npm run lint`, `npm run build`, and `npm test` (926/926 across 114 files).
- **Shared bilingual-pair factory (Phase 3 review iteration 1 follow-up).** `src/platform/content/bilingualPair.ts` now owns the single JSDoc'd `bi(display, mother)` factory; all six table modules import it, so no local helper bodies remain and every export, key/value, and `UI_STRINGS` key order is unchanged; `ui-strings.test.ts`, `notices.test.ts`, and the About tests are untouched. Re-verified: `npm run typecheck`, `npm run lint`, `npm run build`, and `npm test` (926/926 across 114 files).