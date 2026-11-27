# Step 03: Content Foundation (Languages, UI Strings, Lexicon, BilingualText)

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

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

- [ ] Exactly two languages exist with English display / Vietnamese mother defaults
- [ ] Every exported UI string is a `BilingualText` with non-empty `display` and `mother`
- [ ] Lexicon contains the 12 launch words with unique IDs and resolvable image paths
- [ ] `BilingualText` renders display before mother with the display typography class
- [ ] The display line's font-size token is strictly larger than the mother line's at every size variant
- [ ] No content string is English-only; no text is rendered into a canvas
- [ ] `npm test src/platform/content` passes

#### Subtasks

- [ ] Define languages and defaults in `src/platform/content/languages.ts`
- [ ] Author the complete bilingual UI string table in `src/platform/content/ui-strings.ts`
- [ ] Author the science and AI lexicons in `src/platform/content/lexicon/` with a duplicate guard
- [ ] Implement `src/platform/content/BilingualText.tsx` with size variants and test ids
- [ ] Extend `src/styles/global.css` with bilingual typography, 96 px target, and letterbox tokens
- [ ] Write `BilingualText.test.tsx`, `languages.test.ts`, `lexicon.test.ts`, and `ui-strings.test.ts`
- [ ] Run `npm run typecheck` and `npm test src/platform/content`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Vietnamese translations must be authored, not machine-translated blindly | Medium | Medium | Use short, concrete, child-directed Vietnamese; every line non-empty; review by a Vietnamese speaker (the parent) before ship; TC-MAN-01/02 |
| Risk | UI strings drift into inline English inside components | High | Medium | All screens import from `ui-strings.ts`; the final review checks for literal UI text |
| Risk | Lexicon ID duplicates across topics | High | Medium | `index.ts` duplicate guard + content lint test |
| Risk | 12 words do not cover later games | Low | Low | Shared-ID design allows reuse; adding words only appends to the lexicon |
| Risk | Font size tokens do not guarantee display > mother after CSS overrides | Medium | Medium | Unit test asserts distinct classes; E2E asserts computed sizes on real screens |