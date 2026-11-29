# Step 16: Parent Gate and Parent Area

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 4
**Model:** opus
**Agent:** sdd:developer
**Depends on:** `14-shell-splash`, `13-guide-ui`, `08-stores-wordbank`, `09-extension-registry`, `03-content-foundation`, `04-original-assets`
**Parallel with:** `15-clubhouse-hub`, `17-game-hosting`
**Note:** This step replaces ONLY `src/shell/screens/ParentSlot.tsx` (created as a placeholder by step 14) with a re-export of the real `ParentArea`. It MUST NOT edit `src/shell/Shell.tsx` or the other two slot files; steps 15 and 17 own those.

**Model rationale:** `opus` — critical auth/security domain (kid-proof gate, PBKDF2 credential, fail-closed behavior) plus the breadth of the five-tab parent surface and its immediate, non-destructive settings paths.

**Goal:** Implement the kid-proof parent gate (3-second gear hold + 4-digit PIN set on first run, stored as a PBKDF2 hash) and the **five-tab** parent area — Games, Language, Audio, Progress, and an About shell — with immediate, non-destructive settings changes (BR-15, BR-10, BR-12, BR-4, BR-24; CK-17, CK-18, CK-39). This step owns the fifth tab's shell and routing; step 30 fills its diagnostics/backup/privacy/FAQ content, and step 29 supplies the version section.

Implement:
- `src/shell/pin.ts`:
  - `hashPin(pin: string, options?: { salt?: Uint8Array; iterations?: number }): Promise<PinCredential>` using `crypto.subtle` PBKDF2-SHA256, random 16-byte salt, 210 000 iterations by default, 256-bit derived key, base64 salt/hash, `{ v: 1, alg: 'PBKDF2-SHA256', iterations, salt, hash }`.
  - `verifyPin(pin, credential): Promise<boolean>` with a non-short-circuit comparison over the derived bytes.
  - Reject non-4-digit input at the API boundary; require `crypto.subtle` and fail closed (refuse parent access) when unavailable.
  - `iterations` override exists for unit tests only; production callers never pass it.
- `src/shell/useHoldToActivate.ts`:
  - Pointer handlers with `setPointerCapture`; `pointerdown` starts a 3 000 ms timer/progress; `pointerup`/`pointercancel`/`pointerleave` reset before completion; `contextmenu` prevented.
  - Returns `{ handlers, progress, active }`; activation fires exactly once at >=3 000 ms; re-render progress at animation-frame cadence.
  - Pure timing helper exported for tests so the hook logic is testable without pointer-capture support in jsdom.
- `src/shell/PinPad.tsx`: custom 4-digit keypad with 96 px+ buttons; first-run "set PIN" then "confirm PIN" (mismatch restarts, no fail route); verify mode; bilingual labels from `ui-strings.ts`; error shake; never displays the stored value.
- `src/shell/ParentGate.tsx`: renders the gear button (96 px, in the hub corner) and the progress ring; on completion opens the PIN pad; a correct PIN unlocks the parent area in memory and navigates; any failure closes the pad and leaves the kid in the clubhouse.
- `src/shell/ParentArea.tsx`: five tabs in the frozen order from `parentTabs.ts` (Games, Language, Audio, Progress, About) with bilingual labels; close returns to hub and re-locks (`lockParentArea`); shows `StorageWarning`. The Games tab may show a non-interactive update banner; the actionable update state belongs to About (step 30 composes step 21's indicator there).
- `src/shell/StorageWarning.tsx`: one bilingual line when the storage fallback is active.
- `src/shell/parent/AboutTab.tsx`: the fifth-tab shell. Render the tab label, a back/close path via the shared parent chrome, and a neutral section frame with bilingual section headings for Version, Diagnostics, Storage & backup, Privacy, and Notices/FAQ. Leave each section body to steps 29/30; do not invent or duplicate their copy. The tab must open without error and must not perform any network request.
- `src/shell/parent/GamesTab.tsx`: accepts the catalogue through an injected prop (or an injected registry context) so it is testable without real game folders. One toggle row per catalogue game (including disabled-by-default later games) with a bilingual title and a target-word preview using the shared `WordCard`/`BilingualText`; toggling calls `profileStore.toggleGame(id)` and applies immediately. No game-ID literal and no static import from `src/games/`.
- `src/shell/screens/ParentSlot.tsx`: replace the step-14 placeholder with a one-line re-export of the real `ParentArea`. Do not touch `Shell.tsx`.
- `src/shell/parent/LanguageTab.tsx`: exactly two dropdowns (display, mother) populated from `LANGUAGES`; one voice-warning slot that renders at most one line; a live bilingual preview.
- `src/shell/parent/AudioTab.tsx`: music and effects volume controls (96 px+), persisted immediately.
- `src/shell/parent/ProgressTab.tsx`: per-game stars; reset one and reset all stars only; a bilingual note that word history is kept.

Tests:
- `src/shell/pin.test.ts`: 3/4/5-digit inputs are accepted/rejected per BVA (4 accepted, 3/5 rejected); the credential has no plaintext PIN; verify true/false; wrong PIN false; distinct salts produce distinct hashes; test-only iterations used to keep the suite fast.
- `src/shell/useHoldToActivate.test.ts`: 2 999 ms does not activate; 3 000 ms activates once; pointerup/cancel before 3 000 resets; progress reaches 1.
- `src/shell/parent/GamesTab.test.tsx`: renders against a **synthetic two-game catalogue fixture** (manifest-shaped `volcano` and `teach-cog` entries passed as the injected catalogue; no real game folder is required before Phase 5). Toggling `volcano` off changes only its enabled state; `teach-cog` is untouched; the target-word preview renders both games' declared words.
- `src/shell/parent/LanguageTab.test.tsx`: exactly two dropdowns; changing one persists; one warning slot.
- `src/shell/parent/ProgressTab.test.tsx`: reset one clears only that game's stars; reset all clears all stars; exposures unchanged.
- `src/shell/parent/AboutTab.test.tsx`: the fifth tab renders in order after Progress; all five section headings are visible with bilingual pairs; no fetch/network call is made; the tab renders the neutral section frame without requiring step 29/30 content.
- `src/shell/ParentArea.test.tsx`: exactly five tabs appear in the frozen order; switching to About keeps the parent chrome and the lock/close behavior; the other four tabs still behave as before.
- `src/shell/ParentGate.test.tsx`: a short hold opens nothing; a 3 s hold + wrong PIN keeps the gate closed; correct PIN unlocks.

#### Expected Output

- `src/shell/pin.ts`
- `src/shell/useHoldToActivate.ts`
- `src/shell/PinPad.tsx`
- `src/shell/ParentGate.tsx`
- `src/shell/ParentArea.tsx`
- `src/shell/StorageWarning.tsx`
- `src/shell/parent/{GamesTab,LanguageTab,AudioTab,ProgressTab,AboutTab}.tsx`
- `src/shell/screens/ParentSlot.tsx` (placeholder replaced with the real screen export)
- Tests for pin, hold, gate, ParentArea, and each tab (`GamesTab.test.tsx` uses a synthetic two-game catalogue fixture; `AboutTab.test.tsx` covers the fifth-tab shell)

#### Success Criteria

- [X] Parent area is reachable only by a >=3 000 ms gear hold followed by a correct 4-digit PIN
- [X] A 2 999 ms hold or any wrong PIN leaves the kid in the clubhouse with the gate closed
- [X] The stored credential is PBKDF2-SHA256 with salt and iterations; no plaintext PIN exists anywhere
- [X] First-run setup sets and confirms the PIN; mismatch restarts setup without unlocking
- [X] Games tab toggles take effect immediately and only affect the selected game, verified against a synthetic catalogue fixture with no real game folders
- [X] `GamesTab` accepts an injected catalogue and contains no game-ID literal or static game import
- [X] `ParentSlot.tsx` exports the real parent area and `Shell.tsx` is unchanged by this step
- [X] Language tab has exactly two dropdowns and one warning slot
- [X] Audio tab persists music/effects volumes
- [X] Progress tab resets stars only, preserving word history
- [X] The parent area has exactly five tabs in the frozen order, and the About shell opens with all five section headings and no network call
- [X] No tab is renamed, removed, or reordered relative to `parentTabs.ts`
- [X] All gate tests use BVA at 2 999/3 000 ms and 3/4/5 digits
- [X] `npm test src/shell` passes

#### Subtasks

- [X] Implement `src/shell/pin.ts` with PBKDF2 hashing/verification and fail-closed behavior
- [X] Implement the hold hook and pure timing helper in `src/shell/useHoldToActivate.ts`
- [X] Implement `PinPad.tsx` with set/confirm/verify modes and 96 px buttons
- [X] Implement `ParentGate.tsx` with the gear, progress ring, and failure behavior
- [X] Implement `ParentArea.tsx`, `StorageWarning.tsx`, and the five tab components (GamesTab takes an injected catalogue; AboutTab is the section shell)
- [X] Render the tabs from `parentTabs.ts` in the frozen order and add the About section frame
- [X] Replace the placeholder in `src/shell/screens/ParentSlot.tsx` with the real `ParentArea` export; leave `Shell.tsx` untouched
- [X] Write `pin.test.ts` and `useHoldToActivate.test.ts`
- [X] Write `ParentGate.test.tsx`, `ParentArea.test.tsx`, and one test file per tab (including `AboutTab.test.tsx`)
- [X] Run `npm run typecheck` and `npm test src/shell`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | `crypto.subtle` missing in jsdom/insecure contexts | High | High | Setup injects Node `webcrypto`; the gate fails closed in insecure contexts and shows a parent-facing message |
| Risk | PBKDF2 210k slows the unit/e2e suite | Medium | Medium | Test-only `iterations` override; E2E hashes once in setup |
| Risk | jsdom lacks pointer capture | Medium | High | Test the pure timing helper; E2E drives real pointer events |
| Risk | First-run mismatch leaves no way forward | Medium | Medium | Mismatch restarts setup; close always returns to hub; no dead end |
| Risk | A failed gate navigates away or unlocks | High | High | Failure explicitly closes the pad and calls `lockParentArea`; E2E asserts the kid stays in hub |
| Risk | Direct URL/back opens parent area | High | High | No router; unlock is memory-only; reload returns to splash; E2E covers |
| Risk | Reset clears word bank | High | Medium | Reset calls `resetStars` only; test asserts exposures unchanged |
| Risk | GamesTab test needs real games that do not exist yet | High | High | Inject a synthetic two-game catalogue fixture into `GamesTab`; no folder needed and no game-ID literal in production code |
| Risk | The parent slot is not replaced and Phase 4 ships a placeholder | High | Medium | Replace `ParentSlot.tsx` in this step; Phase 4 review greps for `data-screen-placeholder` |
| Risk | The About shell duplicates copy that steps 29/30 also add | Medium | Medium | This step adds section headings/frame only; steps 29/30 own the bodies; a copy test asserts the shell has no privacy/FAQ body text |
| Risk | A fifth tab breaks the existing tab keyboard/scroll layout | Medium | Medium | Reuse the same tab chrome and 96 px targets; test five-tab order and overflow at 4:3 |
| Risk | The update banner is placed in Games but made actionable there | High | Medium | Games may show a non-interactive banner only; About owns `applyUpdate`; step 21's gating test asserts no update UI over a game |

### Implementation notes (deviations & discoveries)

- **`parentTabs.test.ts` (step 14's test) updated**: its "ParentSlot placeholder" describe block asserted `data-screen-placeholder` markup that this step is required to remove. That block was replaced with re-export identity assertions (`ParentSlot === ParentArea`, `ParentGateEntry === ParentGate`) plus a no-placeholder-marker render check. The frozen-contract tests above it are untouched. `parentTabs.ts` itself was not modified.
- **Hold activation is an exact, re-checked timer**: progress renders at rAF cadence from `performance.now()`, while activation uses `setTimeout(duration)` that re-checks the monotonic clock before firing (and re-schedules the remainder if a clamped early timer fires). This gives literal BVA semantics — 2 999 ms never, exactly 3 000 ms once — instead of rAF's 16 ms frame quantization. Pure helpers `holdProgressAt` / `hasHeldLongEnough` carry the boundary arithmetic.
- **Gate tests settle real PBKDF2 work by briefly switching to real timers** (`waitForStore` in `src/shell/__fixtures__/gateHarness.tsx`): the hash/verify promise resolves on real event-loop turns (not timers), so a short real poll runs inside `act` and the fake clock is restored afterwards. No gate timer is pending at that point (the hold ended when the pad opened).
- The About shell renders five empty section bodies with bilingual headings only; no step 29/30 copy is invented, duplicated, or networked.
- `LanguageTab` implements the design's role-swap rule (§6.3): picking the language the other role uses swaps the two roles, so the pair always stays distinct.
- No `UpdateAvailableBanner` was created or mounted (step 21 owns the update manager; the banner's optional Games-tab mount has no owner yet).
- **Phase 2 review fix — `pin.ts` split**: the four-digit policy (`PinInputError`, `isFourDigitPin`, `requireFourDigitPin`) moved to `src/shell/pinPolicy.ts` (27 lines); `pin.ts` (185 lines, was exactly 200) keeps the PBKDF2 hash/verify path and re-exports the policy names, so `PinPad`, `ParentGate`, and the tests still import only `./pin`. `pin.test.ts` was not modified; every title and assertion is unchanged.
- **Phase 2 review fix — gate test harness timing**: `waitForStore` now uses Testing Library's act-aware `waitFor` (2 s budget preserved) instead of a 200 × 10 ms hand-rolled poll. The old loop never observed the gate's promise-turn React commit until the enclosing `act` exited, so it burned nearly the whole 5 s test budget (~3.2 s for the wrong-PIN case) and timed out once the full suite grew; the act-aware poll settles in ~16 ms. No test title or assertion changed.
- **Phase 3 review fix (iteration 1) — CSS size**: `src/shell/parent/parentTabs.css` (220 lines) was split by tab surface: `parentTabs.css` keeps the Games/Language/Audio/Progress styles (173 lines) and the new `src/shell/parent/parentAboutTab.css` holds the About tab frame and version rows (57 lines), imported immediately after `parentTabs.css` in `ParentArea.tsx` so cascade order is unchanged; a normalized rule-block diff confirmed all 27 rules are identical and in the same order. No component logic, test, or other CSS file was modified.