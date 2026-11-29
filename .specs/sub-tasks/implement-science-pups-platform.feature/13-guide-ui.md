# Step 13: Guide UI (Providers, Overlay, Word Card, Replay Bubble)

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 3
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `10-guide-engine`, `11-narration-queue`, `12-audio-manager`, `03-content-foundation`, `05-content-validation`, `08-stores-wordbank`
**Parallel with:** None
**Note:** None

**Goal:** Expose the guide and narration capabilities as React providers and render the visible learning surface: bilingual speech bubble, target pulse, ghost-hand demo, replay bubble, and the word-moment card with a 2-3 picture find-it check that records exposures and adds cards to the Word Garden (BR-8, BR-11, BR-13; CK-11, CK-15, CK-34).

Implement:
- `src/platform/guide/NarrationProvider.tsx`: React context exposing `NarrationApi` (`sayLine`, `sayWord`, `replayLastDisplay`, `cancel`). Wire `NarrationQueue` + `createBrowserSpeechPort` + settings languages + `AudioManager` duck callbacks, and inject `buildHelperLine` from step 10 as the queue's helper builder. Surface a missing-voice event to the settings store (`voiceWarning`) once per language.
- `src/platform/guide/GuideProvider.tsx`: React context exposing `GuideApi` (`prompt`, `say`, `celebrate`, `word`, `cancelAll`).
  - Create one `GuideEngine` with the real scheduler and narration; feed overlay callbacks (pulse/ghost hand/cheer) and the word-card controller.
  - `prompt` returns the `GuideStep` handle unchanged.
  - `word(wordId)` returns `Promise<boolean>`; resolve `false` when the card is dismissed without success (no fail state).
  - `cancelAll` on unmount and when the screen changes (shell calls it).
- `src/platform/guide/GuideOverlay.tsx`:
  - DOM overlay above the game canvas (`pointer-events: none` except the bubble/replay).
  - Speech bubble rendering the current `GuideLine` through `BilingualText` (display large, mother below), with a replay button (96×96) that calls `narration.replayLastDisplay()`.
  - Pulse ring positioned from `TargetRect` or a resolver; recompute on resize and when the resolver returns a new rect; do nothing when the target is unavailable.
  - Ghost-hand element animating from the target to `dragTo` for drag prompts; for tap/hold it points at the target.
  - Cheer animation/confetti trigger; no blocking input.
- `src/platform/guide/WordCard.tsx`:
  - Picture (`word.image`), display word large, mother word small, through `BilingualText` with the `word` size.
  - Card tap: call `narration.sayWord(id)` (both pronunciations) and `profileStore.recordExposure(id, 'tapped')`.
  - On open: record `heard` exposure once.
  - Find-it: 2-3 picture choices (correct word + distractors drawn deterministically from the lexicon, never duplicating the correct image). Wrong choice re-prompts gently (shake + re-say the word), keeps the card open, and never removes progress. Correct choice records `found`, adds the card to the derived garden (via store), plays a cheer, and closes.
  - A close/skip control is always available (no dead end); it does not record `found`.
- `src/platform/guide/ReplayBubble.tsx`: small always-available 96×96 button that replays the last full display sentence.
- `src/platform/guide/guide.css`: overlay layering, pulse/ghost-hand animations, bubble and card typography, 96 px targets, `prefers-reduced-motion` fallbacks.

Tests:
- `src/platform/guide/WordCard.test.tsx` (RTL): card tap triggers exactly one display and one mother pronunciation; a wrong find-it choice leaves the card open and records no `found`; the correct choice records `found` and exposes the card through the store's garden; heard/tapped/found are distinct; close/skip leaves no `found`.
- `src/platform/guide/GuideOverlay.test.tsx`: target resolver computes a rect and positions the pulse; resize repositions; replay calls `replayLastDisplay`; ghost hand renders for a drag prompt with `dragTo`.
- `src/platform/guide/GuideProvider.test.tsx`: `prompt` returns a handle whose `complete` resolves `acted`; `cancelAll` clears timers; unmount cancels.

#### Expected Output

- `src/platform/guide/NarrationProvider.tsx`
- `src/platform/guide/GuideProvider.tsx`
- `src/platform/guide/GuideOverlay.tsx`
- `src/platform/guide/WordCard.tsx`
- `src/platform/guide/ReplayBubble.tsx`
- `src/platform/guide/guide.css`
- `src/platform/guide/{WordCard.test.tsx,GuideOverlay.test.tsx,GuideProvider.test.tsx}`

#### Success Criteria

- [X] A word card tap plays both pronunciations and records a `tapped` exposure
- [X] Find-it offers 2-3 picture choices; a wrong choice never creates a fail state
- [X] Success records `found`, adds the card to the Word Garden, and closes the card
- [X] Heard/tapped/found exposures are recorded as distinct types
- [X] The bubble shows display large with mother directly beneath; replay returns the full display sentence
- [X] The overlay pulses the target at 6 s and shows the ghost hand at 12 s without blocking game input
- [X] All guide/narration timers are cancelled on unmount/navigation
- [X] `npm test src/platform/guide` passes

#### Subtasks

- [X] Implement `NarrationProvider.tsx` wiring queue, speech, settings languages, audio ducking, and the voice warning
- [X] Implement `GuideProvider.tsx` with the engine, overlay callbacks, word controller, and `cancelAll`
- [X] Implement `GuideOverlay.tsx` with the bilingual bubble, pulse, ghost hand, cheer, and replay
- [X] Implement `WordCard.tsx` with both pronunciations, 2-3 choice find-it, no-fail re-prompt, and exposure recording
- [X] Implement `ReplayBubble.tsx` as an always-available replay control
- [X] Write `guide.css` with layering, animations, 96 px targets, and reduced-motion handling
- [X] Write `WordCard.test.tsx`, `GuideOverlay.test.tsx`, and `GuideProvider.test.tsx`
- [X] Run `npm run typecheck` and `npm test src/platform/guide`

#### Implementation Notes

- The overlay is published as state (`GuideOverlayState`) from `GuideProvider` and rendered by the shell-level `GuideOverlay` (step 14 mounts the one shared instance). The overlay reads `useGuideOverlay()` plus `useNarration()`; it has no props, so every screen shares one surface.
- Files were decomposed to honour the 50-line-function / 200-line-file rules: `guideOverlayState.ts` (reducer + visual types), `guideContexts.ts` (contexts + hooks), `useGuideOverlayController.ts` (engine + overlay wiring), `useWordMoment.ts` (word-card controller), `findItChoices.ts` (deterministic picture selection), `WordCardFace.tsx` (card markup), and `wordCard.css` (card styles). `GuideProvider` re-exports the public hooks/types so consumers keep one import path.
- `NarrationProvider.test.tsx` was added in addition to the three listed test files, to prove the helper-role language mapping, ducking hooks, and the one-per-language voice warning.
- Guide colour tokens were added to the shared `:root` block in `src/styles/global.css` so the word card, the hub Word Garden, and the overlay all share one palette.
- A new prompt resets the previous step's pulse/ghost state, and the ghost animation is finite (two demonstrations ending at opacity 0) so a cue cannot loop over a step the child already completed. The sub-task's "return the handle unchanged" rule is preserved: `prompt()` returns the engine handle directly.
- The find-it check offers three pictures from the 12-word lexicon; `selectFindItChoices` excludes both the target ID and the target image, and degrades to a single target picture only if the pool cannot supply a distractor.
- Phase-review iteration 1 fix: `celebration.ts` is now the single owner of the celebration visuals. It exports `CELEBRATION_COLORS` and `layoutCelebrationPieces(layout)`, a framework-free deterministic layout helper (pure data in, CSS-ready piece descriptors out). `GuideOverlay` imports it instead of declaring the palette and piece formula locally; the 12-piece layout it renders is unchanged. The hub sticker wall keeps its local copy until step 15 consumes the same module (its existing 18-piece layout is `layoutCelebrationPieces({ count: 18, spread: 37, offset: 5, delaySteps: 6 })`, which reproduces today's output exactly).
- The best-effort `found` exposure catch in `WordCard.tsx` now emits a DEV-only `console.warn` carrying the caught error, following the codebase's `import.meta.env.DEV` convention. Production behavior is unchanged. `wordCardFailureLogging.test.tsx` pins both the warning and production silence; `celebration.test.ts` pins the shared palette and both surface layouts.
- Phase-review iteration 2 fix: `WordCard.runQuietly` now logs a DEV-only `console.warn` carrying the caught error when a `heard`/`tapped` write or `sayWord` pronunciation rejects; production stays silent and card flow is unchanged, both pinned in `wordCardFailureLogging.test.tsx`.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Overlay intercepts game input when it should not | High | High | `pointer-events: none` on the overlay; only bubble/replay/card are interactive; E2E verifies drags still work |
| Risk | Target resolver returns stale/no rect (scene not laid out) | Medium | High | Hide the pulse when the rect is missing; recompute on resize; games resolve lazily |
| Risk | Word-card distractors duplicate the correct image or repeat IDs | Medium | Medium | Deterministic distractor selection excluding the correct ID; test with 12-word lexicon |
| Risk | Multiple narration sources overlap | High | Medium | One NarrationQueue instance; every new speak cancels the previous |
| Risk | Readiness of the card before assets load | Low | Medium | Render a neutral placeholder background if the image fails; text remains |
| Risk | RN/StrictMode double provider effects create two engines | Medium | Medium | Create the engine once per provider mount; cleanup cancels; test double-mount |