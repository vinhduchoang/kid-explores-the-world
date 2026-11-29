# Step 11: Narration Queue and Speech Adapter

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 3
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `02-contract-types-geometry`, `03-content-foundation`
**Parallel with:** `10-guide-engine`, `12-audio-manager`
**Note:** None

**Goal:** Implement one speech path for the whole app: ordered per-language segments, automatic voice selection, cancellation on navigation, music ducking, display-sentence replay, and exactly one warning when a language voice is unavailable (BR-11, BR-12; CK-13, CK-34, CK-44).

Implement `src/platform/guide/speech.ts` as an adapter around an injectable speech port:

```ts
type SpeechPort = {
  getVoices(): SpeechSynthesisVoice[];
  onVoicesChanged(cb: () => void): () => void;
  speak(utterance: { text: string; lang: string; voice?: SpeechSynthesisVoice }): Promise<void>;
  cancel(): void;
};
```

- `createBrowserSpeechPort()` — wraps `window.speechSynthesis`; calls `getVoices()`, subscribes to `voiceschanged`, and polls briefly when the list is empty; treats `canceled`/`interrupted` as normal completion; maps `not-allowed`, `language-unavailable`, `voice-unavailable`, `synthesis-failed` to a typed failure.
- `selectVoice(voices, lang)` — normalize `_` to `-` (Android), match exact locale first (`vi-VN`), then language prefix (`vi`), prefer `localService`, reject eSpeak/novelty voices, return `undefined` when none match.
- `warmUp()` — speak an empty/silent utterance once from the splash gesture so iOS allows later speech.

Implement `src/platform/guide/NarrationQueue.ts`:

- Constructor/options: `{ speech: SpeechPort; getLanguages(): { display: LanguageCode; mother: LanguageCode }; buildHelper?: (line: GuideLine) => Segment[]; onDuckStart?; onDuckEnd?; onVoiceUnavailable?(lang) }`. The helper builder is injected by the provider in step 13; the queue does not import the guide engine or helper module, keeping this step independent of step 10.
- `speakSegments(segments, { label? })` — cancels any current utterance first, increments a generation token, speaks segments sequentially, ignores stale callbacks (token mismatch), and calls duck start before the first start and duck end after the last end (including error/cancel paths).
- `sayLine(line)` — uses the injected `buildHelper` when present (mother sentence + display key words), otherwise speaks `line.mother`; stores the full `line.display` sentence as the replay string.
- `sayWord(wordId)` — plays the display pronunciation then the mother pronunciation (one utterance per language).
- `replayLastDisplay()` — re-speaks the stored full display sentence; no-op when none.
- `cancel()` — increments the generation token, cancels the port, clears duck state.
- Missing-voice behavior: when `selectVoice` returns `undefined` for a language, speak the available language, keep the queue non-throwing, and emit `onVoiceUnavailable(lang)` at most once per language per session.

Tests `src/platform/guide/NarrationQueue.test.ts` with a fake speech port:
- Segments are spoken in order with the right languages.
- A second `speak` cancels the first; stale completion callbacks are ignored.
- Duck start/end fire once around a sequence and also on error/cancel.
- Voice selection prefers exact locale, then prefix, then local; missing Vietnamese voice produces exactly one warning and still speaks English.
- `sayWord` produces exactly two utterances (display then mother).
- `replayLastDisplay` speaks the full stored display sentence, not the helper.
- `sayLine` uses the injected `buildHelper` builder when provided and falls back to `line.mother` when it is not; a source check asserts the queue imports no guide-engine/helper module.
- `cancel` prevents further utterances.
- Both language texts remain a UI concern; the queue only signals the warning.

#### Expected Output

- `src/platform/guide/speech.ts`
- `src/platform/guide/NarrationQueue.ts`
- `src/platform/guide/NarrationQueue.test.ts`

#### Success Criteria

- [x] Voice selection prefers exact locale, then language prefix, then local voices; no per-voice persistence
- [x] A missing voice keeps narration functional in the available language and emits exactly one warning per language
- [x] Word taps produce exactly two pronunciations (display then mother)
- [x] Replay returns the full display-language sentence, not the helper sentence
- [x] Navigation/cancel stops all queued speech and clears ducking
- [x] Stale async callbacks cannot speak after cancellation
- [x] The queue imports no React/Phaser/IDB code and no guide-engine/helper module; the browser port is the only browser API surface
- [x] Helper segments are supplied through the injected builder, preserving parallelism with step 10
- [x] `npm test src/platform/guide/NarrationQueue.test.ts` passes

#### Subtasks

- [x] Implement the injectable speech port and browser adapter with voice loading/error mapping in `speech.ts`
- [x] Implement ordered segment speaking, generation tokens, duck callbacks, and warning emission in `NarrationQueue.ts`
- [x] Wire helper-line segments and display replay into the queue
- [x] Write `src/platform/guide/NarrationQueue.test.ts` with a fake port covering ordering, cancel, duck, voices, warnings, replay
- [x] Run `npm run typecheck` and `npm test src/platform/guide/NarrationQueue.test.ts`

#### Implementation Notes

- `speech.ts` exports `selectVoice`, `createBrowserSpeechPort`, `SpeechFailure`, and `warmUp(speechPort)`. The splash step must bind `warmUp` to the created port (e.g. `warmUp: () => warmUp(speechPort)` on the provider's speech handle) because the queue/port stay injectable.
- `NarrationQueueOptions.buildHelper` returns language-coded `Segment[]`; step 13 maps step 10's `HelperSegment` display/mother roles to the current language codes when it injects `buildHelperLine`.
- `speakSegments(segments, { label })` treats `label` as the full narrated sentence and stores it as the replay sentence; `sayLine` passes `line.display` so replay never repeats the helper.
- The browser speech adapter is unit-covered through the injected fake port; its `speechSynthesis` wiring and mocked-voice behavior are exercised by the plan's e2e speech mocking (Test Matrix, e2e row).

#### Review Fix — Iteration 1 (Phase 2 review)

- [x] Split `speech.ts` into focused modules: `speechPort.ts` (port contract and `SpeechFailure`), `voiceSelection.ts` (`selectVoice`), and `browserSpeechPort.ts` (the only runtime `speechSynthesis` surface). `speech.ts` is now a 33-line public facade that re-exports every previous export and keeps `warmUp`.
- [x] Reduced `NarrationQueue.ts` from 221 to 198 counted lines (199 lines of content) with behavior unchanged and the DEV-only warning added. A module split was rejected on purpose: the module-boundary test reads `NarrationQueue.ts` and asserts its exact import list `['../contract', '../content/lexicon', './speech']`; adding any internal import would require editing a test body, which this fix must keep verbatim.
- [x] Split `NarrationQueue.test.ts` (268 lines) into `NarrationQueue.test.ts` (queue behavior + module boundary) and `speech.test.ts` (`selectVoice` + `warmUp`), with shared helpers in `__fixtures__/narrationFixtures.ts`. Every existing test title and body is preserved verbatim.
- [x] Added a DEV-only `console.warn('[narration] a segment failed; play continues.', error)` to the best-effort catch; production stays silent and behavior is unchanged.
- [x] Added `narrationFailureLogging.test.ts` pinning the DEV warning (with the caught error) and production silence while ducking still ends.
- [x] Gates re-run: `npm run typecheck`, `npm run lint` (`oxlint --deny-warnings`), `npm test`, `npm run build` — all green.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | `getVoices()` is empty on first call | High | High | Subscribe to `voiceschanged`, poll briefly, and treat empty as "not loaded"; tests inject a fake port |
| Risk | iOS blocks speech not started from a gesture | High | Medium | Splash calls `warmUp()` inside the tap; queue reuses the unlocked synthesis |
| Risk | Chrome cuts off long utterances | Medium | Medium | Keep segments short; helper is mother + key words; no utterance over ~14 s |
| Risk | Ducking stays on after an error | Medium | Medium | End ducking in `finally` for every sequence; test error path |
| Risk | Missing language voice duplicates warnings | Medium | Medium | One warning per language per session; test counts |
| Risk | Replay speaks the helper instead of the display sentence | High | Medium | Store `displayReplay` at `sayLine` time; test asserts exact string |