# Step 11: Narration Queue and Speech Adapter

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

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

- [ ] Voice selection prefers exact locale, then language prefix, then local voices; no per-voice persistence
- [ ] A missing voice keeps narration functional in the available language and emits exactly one warning per language
- [ ] Word taps produce exactly two pronunciations (display then mother)
- [ ] Replay returns the full display-language sentence, not the helper sentence
- [ ] Navigation/cancel stops all queued speech and clears ducking
- [ ] Stale async callbacks cannot speak after cancellation
- [ ] The queue imports no React/Phaser/IDB code and no guide-engine/helper module; the browser port is the only browser API surface
- [ ] Helper segments are supplied through the injected builder, preserving parallelism with step 10
- [ ] `npm test src/platform/guide/NarrationQueue.test.ts` passes

#### Subtasks

- [ ] Implement the injectable speech port and browser adapter with voice loading/error mapping in `speech.ts`
- [ ] Implement ordered segment speaking, generation tokens, duck callbacks, and warning emission in `NarrationQueue.ts`
- [ ] Wire helper-line segments and display replay into the queue
- [ ] Write `src/platform/guide/NarrationQueue.test.ts` with a fake port covering ordering, cancel, duck, voices, warnings, replay
- [ ] Run `npm run typecheck` and `npm test src/platform/guide/NarrationQueue.test.ts`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | `getVoices()` is empty on first call | High | High | Subscribe to `voiceschanged`, poll briefly, and treat empty as "not loaded"; tests inject a fake port |
| Risk | iOS blocks speech not started from a gesture | High | Medium | Splash calls `warmUp()` inside the tap; queue reuses the unlocked synthesis |
| Risk | Chrome cuts off long utterances | Medium | Medium | Keep segments short; helper is mother + key words; no utterance over ~14 s |
| Risk | Ducking stays on after an error | Medium | Medium | End ducking in `finally` for every sequence; test error path |
| Risk | Missing language voice duplicates warnings | Medium | Medium | One warning per language per session; test counts |
| Risk | Replay speaks the helper instead of the display sentence | High | Medium | Store `displayReplay` at `sayLine` time; test asserts exact string |