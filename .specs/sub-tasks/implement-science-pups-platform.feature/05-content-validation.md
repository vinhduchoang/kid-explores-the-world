# Step 05: Content Validation and Dev Check

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `02-contract-types-geometry`, `03-content-foundation`
**Parallel with:** None
**Note:** None

**Goal:** Provide one pure validator used by dev boot, the registry, and the content-lint tests, enforcing bilingual completeness, ID integrity, step/target resolution, per-game target-word counts, and duplicate rejection (BR-13, BR-14, CK-10).

Define the content shapes it validates (export them from this module so games share one definition):

```ts
type StepContent = {
  id: string; lineId: string; targetId: string;
  action: 'tap' | 'drag' | 'hold'; critical?: boolean;
};
type GameContent = {
  gameId: string;
  lines: Record<string, GuideLine>;
  steps: StepContent[];
  targetIds: string[];
};
```

Implement in `src/platform/content/validateContent.ts`:

- `validateLines(gameId, lines)`: every line key is non-empty; every line has non-empty `display` and `mother`; optional `helper`/`repeat` objects are complete (both fields non-empty); `keyWords` resolve in the lexicon.
- `validateSteps(gameId, steps, lines, targetIds)`: unique step IDs; every `lineId` resolves; every `targetId` is declared by the game; `action` is one of the three allowed values.
- `validateTargetWords(manifest, lexicon)`: `targetWordIds` length 6-8; no duplicates within the game; every ID resolves in the lexicon.
- `validateAll(input: { manifests; contents; lexicon })`: aggregates issues across games; detects duplicate **line IDs across games** only if the design says line IDs are global (they are per-game keys, so duplicate detection is per game); detects duplicate **word IDs** in the lexicon (the lexicon module already throws, so the validator re-checks defensively).
- `ContentIssue = { code: string; message: string; gameId?: string; path?: string }`.
- `assertValidContent(...)` used by dev boot; production logs rather than crashes.

Implement `src/platform/content/devCheck.ts`: on `import.meta.env.DEV`, run the validator over the discovered catalogue (accept a supplier function so no import cycle with the registry) and `console.error` each issue with the game ID. It must never throw in production.

Unit tests `src/platform/content/contentLint.test.ts` with synthetic fixtures:
- Valid content returns zero issues.
- Missing/empty `mother` or `display` returns a line issue.
- Duplicate line IDs in one game returns an issue.
- Duplicate word IDs in the lexicon returns an issue.
- Unresolved `keyWords`, `targetWordIds`, or step `lineId`/`targetId` returns an issue.
- A game with 5 or 9 target words returns an issue; 6 and 8 pass.
- A duplicate step ID returns an issue.
- A step with a non-allowed action returns an issue.

#### Expected Output

- `src/platform/content/validateContent.ts` (shapes + validator)
- `src/platform/content/devCheck.ts`
- `src/platform/content/contentLint.test.ts`

#### Success Criteria

- [X] Validator is pure TypeScript with no React/Phaser/IndexedDB imports
- [X] Every CK-10 unit row has a failing fixture and a passing control
- [X] Per-game target-word count is enforced as 6-8 with duplicate rejection
- [X] Every step reference resolves to a real line and declared target
- [X] Dev check logs issues only in development and never crashes the app
- [X] `npm test src/platform/content/contentLint.test.ts` passes

> **Implementation note:** the per-rule checks live in `src/platform/content/contentRules.ts` and are
> re-exported from `validateContent.ts`. The split keeps every file under the 200-line rule while the
> public shapes, aggregate validator (`validateAll`), and `assertValidContent` stay at the path named
> above. `validateLines` defaults to the shared `WORD_ENTRIES` bank, and `validateAll` injects the
> bank it validates target words against so both resolution checks share one source. `wordRules.ts`
> (step 03) is the single owner of the target-word band and the duplicate scan; `contentRules.ts`
> imports `TARGET_WORD_MIN`, `TARGET_WORD_MAX`, and `findDuplicateValues` instead of restating them.
>
> **Review iteration 3 cleanup:** removed the unused `validateContent = validateAll` alias export.
> A repository-wide search found zero consumers — every importer (`contentRules.ts`, `devCheck.ts`,
> `contentLint.test.ts`) uses `validateAll` or the per-rule re-exports, and the test's reference to
> `'validateContent.ts'` is the module filename in the purity scan, not the alias. `validateAll`
> remains the single aggregate entry point; the public shapes and per-rule re-exports are unchanged.
>
> **Phase 2 review iteration 2 coverage follow-up:** added the three content-layer checks the
> review found missing. `wordGardenCoverage.ts` owns the ≥10 distinct-word union;
> `wordGardenCoverage.test.ts` loads the two real launch manifests (12 distinct, all resolving in
> the shared bank) and pins the 9/10/11 boundary against the ≥10 rule. `touchTarget.ts` owns
> `MIN_TOUCH_TARGET_PX = 96` with a two-axis predicate; `touchTarget.test.ts` pins 95/96/97 on
> each axis and accepts a guide `TargetRect` structurally. `readingGate.ts` adds the
> `step-reading-gate` rule (every kid-facing step needs a narration line and a visual target) and
> is wired into `validateAll`; `readingGate.test.ts` covers the passing fixture, a step whose only
> cue is a UI string, a step with no narration, per-step auditing, and the empty-key edge that
> `line-id-empty` already owns. The synthetic validator fixtures moved to
> `__fixtures__/contentFixtures.ts` so the lint and reading-gate suites share one definition of
> valid content instead of duplicating builders. The platform content shapes carry no target
> sizes, so the touch predicate is exported for the game geometry tests rather than wired into
> `validateAll`.

#### Subtasks

- [X] Define `StepContent`, `GameContent`, and `ContentIssue` in `src/platform/content/validateContent.ts`
- [X] Implement line, step, target-word, and aggregate validation functions
- [X] Implement `src/platform/content/devCheck.ts` with a DEV-only console report
- [X] Write `src/platform/content/contentLint.test.ts` covering every rule and boundary
- [X] Run `npm run typecheck` and `npm test src/platform/content`
- [X] Add the CK-16 collectible-word union helper and 9/10/11 boundary tests
- [X] Add the CK-20 96 px touch-target predicate and 95/96/97 two-axis boundary tests
- [X] Add the CK-21 reading-gate rule to `validateAll` with failing and passing fixtures

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Validator shape diverges from what games author | High | Medium | `StepContent`/`GameContent` are exported here and are the only shapes games use in steps 18/19 |
| Risk | Real game content cannot be linted until games exist | Medium | High | Unit tests use synthetic fixtures now; step 22 adds the real-folder integration lint |
| Risk | Duplicate line IDs across games are wrongly treated as global | Medium | Low | Lines are keyed per game; only word IDs are global; test documents both |
| Risk | Dev check creates a circular import with the registry | Medium | Medium | devCheck accepts a content supplier callback; no registry import |