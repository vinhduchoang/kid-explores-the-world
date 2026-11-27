# Step 10: Guide Engine (Helper Lines, Short Lines, Escalation)

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 3
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `02-contract-types-geometry`, `03-content-foundation`
**Parallel with:** `11-narration-queue`, `12-audio-manager`
**Note:** None

**Goal:** Implement the pure guide domain: helper-mode sentence generation, short-line derivation, and the idle-escalation state machine (introduce → repeat + pulse at 6 s → ghost hand at 12 s → auto-advance non-critical with cheer, critical waits) with injected clock/scheduler so boundaries are testable (BR-8, BR-11; CK-11, CK-14).

Implement:
- `src/platform/guide/helperLine.ts`:
  - `buildHelperLine(line: GuideLine, lexiconLookup): { segments: Array<{ text: string; lang: 'mother' | 'display' }>; displayReplay: string }`.
  - If `line.helper` exists, preserve it verbatim as the mother sentence.
  - Otherwise build the mother sentence by appending the display-language forms of `line.keyWords` (resolved through the lexicon) to `line.mother`, with a separating dash/comma so the child hears mother text plus display key words.
  - `displayReplay` is always the full `line.display` sentence (used by the replay bubble).
  - Missing key words degrade to the mother sentence alone; no throw.
- `src/platform/guide/shortLine.ts`:
  - `deriveShortLine(line): BilingualText` — return `line.repeat` when present; otherwise take the first sentence/clause of `display` and `mother` (split on `.`, `!`, `?`, `;`, or a comma fallback), trim, and never return an empty string (fall back to the full line).
- `src/platform/guide/GuideEngine.ts`:
  - Factory `createGuideEngine({ narration, scheduler, onPulse, onGhostHand, onCheer, onLine })`.
  - Injected `scheduler = { setTimeout, clearTimeout }` and clock for tests.
  - `prompt(prompt: GuidePrompt): GuideStep`:
    - Speaks the introduce line, glows the target.
    - At 6 000 ms from prompt start: speaks the derived short line and pulses the target (once).
    - At 12 000 ms from prompt start: invokes `onGhostHand` with target and optional `dragTo` (once).
    - After the demo: non-critical resolves `outcome` as `'auto'` and invokes `onCheer`; critical stays pending until `complete()`/`cancel()`.
    - `complete()` resolves `'acted'`; `cancel()` resolves `'cancelled'`; both clear every timer and are idempotent.
  - `say(line)` delegates to narration; `celebrate()` invokes cheer; `cancelAll()` cancels every pending prompt and clears timers.
  - No React, DOM, Phaser, Audio, or storage imports.
- `GuideStep` returned with `{ id, outcome, complete, cancel }` exactly per contract.

Tests `src/platform/guide/GuideEngine.test.ts` with fake timers (Vitest):
- 5 999 ms emits nothing; 6 000 ms emits the short line + one pulse; 6 001 ms remains in repeat (no second pulse).
- 11 999 ms remains in repeat; 12 000 ms emits one ghost hand; 12 001 ms remains in demo (no second ghost hand).
- Non-critical auto-advances with one cheer after the demo; outcome is `'auto'`.
- Critical step does not auto-advance after the demo and waits indefinitely; `complete()` resolves `'acted'`.
- `complete()`/`cancel()` clear all timers; no callbacks fire after cancellation.
- `cancelAll()` cancels multiple prompts.
- Helper line: explicit helper preserved verbatim; generated helper includes mother text and all display key words; replay is the full display sentence.
- Short line: explicit repeat used; derivation handles multi-sentence text and never returns empty.

#### Expected Output

- `src/platform/guide/helperLine.ts`
- `src/platform/guide/shortLine.ts`
- `src/platform/guide/GuideEngine.ts`
- `src/platform/guide/GuideEngine.test.ts`

#### Success Criteria

- [ ] Escalation fires exactly at 6 000 ms and 12 000 ms, once each, and not at 5 999/6 001 or 11 999/12 001
- [ ] Non-critical steps auto-advance with a cheer; critical steps wait
- [ ] All timers are cleared on complete, cancel, and cancelAll
- [ ] Helper mode generates mother + display key words when `helper` is omitted and preserves an explicit helper
- [ ] Replay returns the full display-language sentence
- [ ] The engine is pure (injected clock/scheduler) and imports no React/Phaser/IDB/audio
- [ ] `npm test src/platform/guide/GuideEngine.test.ts` passes

#### Subtasks

- [ ] Implement helper generation and replay string in `src/platform/guide/helperLine.ts`
- [ ] Implement short-line derivation in `src/platform/guide/shortLine.ts`
- [ ] Implement the escalation state machine and `GuideStep` handle in `src/platform/guide/GuideEngine.ts`
- [ ] Write fake-timer boundary tests in `src/platform/guide/GuideEngine.test.ts`
- [ ] Add helper/short-line tests (explicit, generated, degraded, replay)
- [ ] Run `npm run typecheck` and `npm test src/platform/guide/GuideEngine.test.ts`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Ambiguity whether 12 s is measured from prompt start or from the repeat | High | Medium | Binding decision: both timers run from prompt start (6 s and 12 s absolute); tests pin it |
| Risk | Auto-advance fires for a critical stage-completing step | High | Medium | `critical` flag short-circuits auto-advance; explicit test |
| Risk | Timer leaks after unmount/navigation | High | Medium | `cancelAll` clears all timers; overlay provider calls it on unmount; test asserts no callbacks |
| Risk | Helper sentence becomes a display-language sentence (violating helper mode) | High | Medium | Generated helper keeps mother text and embeds only key words; explicit helper is trusted |
| Risk | Fake timers interact with async narration promises | Medium | Medium | Narration is an injected port; tests use synchronous fakes and `await` microtasks |