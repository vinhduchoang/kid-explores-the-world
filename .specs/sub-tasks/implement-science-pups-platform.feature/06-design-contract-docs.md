# Step 06: Design Contract Documentation Update

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:tech-writer
**Depends on:** None
**Parallel with:** `01-scaffold-toolchain`
**Note:** None

**Goal:** Reconcile the authoritative product documentation with the resolved architecture **before** implementation starts — updating the extension/host contracts, the five-tab parent area including About, the seeded/backup/durability data rules, the two-build test strategy, and the current delivery lifecycle — so no developer implements against a stale draft.

Update `docs/features/science-pups-platform/design.md` in place (do not create a new doc, do not copy product docs into `.specs/`). Retarget every reference to the **current** section numbers; the old §10.1/§10.2 game-detail sections no longer exist (game detail lives in `docs/game/<slug>/`):

1. §4.3 Extension contract: add `guide: GuideApi`, `fail(error)`, optional `test?: GameTestAdapter` to `GameHost`; make `title` and `blurb` `BilingualText`; state that `src/games/<id>/index.ts` default-exports `GameModule = { mount, unmount }` and that the registry pairs the eager manifest into `MiniGame`; state that `icon` is `/assets/games/<id>/icon.svg` and `version` is the game-owned data-schema version.
2. §4.3/§6.1 Guide contract: add `GuideApi`, `GuideStep` (`outcome`, `complete`, `cancel`), `GuidePrompt` (`TargetRect | () => TargetRect`, `action`, `dragTo`, `wordIds`, `critical`), and `GuideLine.repeat?: BilingualText` with the first-sentence derivation rule when omitted.
3. §6.2 Word moments: state the 2–3 picture find-it check, `heard`/`tapped`/`found` exposures, and that the Word Garden is derived from `found` exposures.
4. §6.3: state explicitly that the only supported languages are `en` and `vi` and that the two dropdowns swap their display/mother roles (no third language, no separate parent language).
5. §7 Content: add the pointer to `asset-provenance.md`, the in-house SVG / Web Audio / device TTS / Kenney-CC0-filler-only route, no AI-shipped asset, no audio files, no remote runtime asset, and the provenance gate.
6. §8 Parent area: confirm the five tabs (Games, Language, Audio, Progress, About) and state that About owns the build stamp, local diagnostics, storage status, JSON backup export/import, privacy statement, third-party credits, and parent FAQ. State that the update indicator is parent-area-only, is never rendered while a game is mounted, and applies only on parent confirmation (the Games tab may show a non-interactive banner).
7. §9 Data: state the exact namespace keys (`settings:*`, `profile:*`, `game:<id>:*`), `schemaVersion`, and the resolved rules: star award increments by 1 capped at the game maximum (3) and is replay-safe; progress reset clears stars only and preserves word-bank history; the profile carries a persisted `seeded` flag — first boot (no stored profile) seeds all valid discovered games and sets `seeded: true`, later-added games default to disabled, an all-disabled `enabledGameIds: []` is never reseeded, and a stored v0 profile migrates with `seeded: true`; no PIN reset screen (recovery is clear-site-data with a data-loss warning); state-based navigation only, no router; the backup format and durability rules live in §14.9.
8. §10 Launch mini-games: keep the catalogue table and links only; do not add stage flows, scoring, per-game word lists, or game scenarios. Game-specific detail (Volcano stages and words; Teach Cog phases and the six resolved words) belongs in the owning `docs/game/<slug>/design.md`.
9. §11 Resilience/offline/performance: state parent-confirmed updates only, never mid-play; running version and update state are visible in the parent area; cold-start under 3 s and 60 fps are measured (CK-58).
10. §12 Testing: add the two-build Playwright strategy (production build + `VITE_E2E=1` build), the `[!_]*` production glob with `_fixtures-*` E2E-only folders, the build-output assertion, and the CI/manual split (post-deploy host probes remain manual).
11. §13 Related documents: verify links to `business-rules.md`, `use-cases.md`, `test-cases.md`, `asset-provenance.md`, both game folders, and `README.md` resolve.
12. §14 Deployment & Release: verify the section is current against `README.md` — Workers Static Assets, `base: '/'`, headers/caching, build stamp, release checklist, rollback/rehearsal, install/update, diagnostics/backup/privacy/support, device matrix, provenance gate. Fix contradictions only; do not rewrite the section wholesale.
13. `docs/game/teach-cog/design.md`: replace the stale four-word list with `robot`, `learn`, `shape`, `sort`, `color`, `toy` and the union (12 distinct words) with Volcano's six. Update `docs/game/volcano/design.md` only to confirm `magma`, `hot`, `volcano`, `lava`, `boom`, `rock`, one star per stage, and replayability.
14. `business-rules.md`: verify BR-1..BR-24, specifically BR-21 (origin/deployment), BR-22 (release/rollback), BR-23 (provenance), BR-24 (backup/durability/support). Change wording only where it contradicts the resolved decisions; keep numbering stable.
15. `use-cases.md`/`test-cases.md`: verify the install/update/backup/release scenarios and the TC-DEP/REL/OPS/ASSET tables already exist; add only a genuinely missing scenario. Do not duplicate game-specific cases.

Do not edit `# Description`, `## Acceptance Criteria`, or `# Architecture` in the task file.

Verification (no runtime tests; documentation checks):
- `grep -n "guide: GuideApi" docs/features/science-pups-platform/design.md` returns a match.
- `grep -n "repeat?: BilingualText" docs/features/science-pups-platform/design.md` returns a match.
- `grep -n "GameModule" docs/features/science-pups-platform/design.md` returns a match with the default-export convention.
- `grep -n "robot.*learn.*shape.*sort.*color.*toy" docs/game/teach-cog/design.md` returns the six-word Teach Cog list.
- No document references `§10.1` or `§10.2`; the platform design's §10 is the catalogue only.
- `grep -n "About" docs/features/science-pups-platform/design.md` shows the fifth tab with diagnostics, backup, privacy, credits, and FAQ.
- Every relative link among the platform docs, game docs, and `README.md` resolves.
- `find .specs -name "*.md"` contains no product design/business-rule/use-case/test-case document (`.specs` holds only task management artifacts).
- **Executable audit hand-off:** the automated documentation-structure check (link resolution, BR/UC/TC uniqueness, moved-ID traceability, platform purity, `.specs/` purity) is authored and run in step 22 as `src/platform/documentationStructure.test.ts`. This step records the same checks as manual greps and MUST leave the docs ready for that audit; it does not create a second checker.

#### Expected Output

- `docs/features/science-pups-platform/design.md` updated with all resolved contracts
- Minimal, scoped updates to `business-rules.md` / `use-cases.md` / `test-cases.md` only where they contradict the decisions

#### Success Criteria

- [X] All 14 resolved decisions from the task file are reflected in `design.md`
- [X] Platform §10 is a catalogue with links only; Teach Cog's six resolved words live in `docs/game/teach-cog/design.md`, and Volcano's six words/three stages in `docs/game/volcano/design.md`
- [X] Host, guide, prompt, repeat-line, bilingual-manifest and module-export contracts are documented
- [X] The five-tab parent area (including About diagnostics/backup/privacy/credits/FAQ) is documented
- [X] Star semantics, reset scope, persisted `seeded` flag (all-disabled never reseeds), new-game default, PIN recovery and no-router decisions are documented
- [X] Backup/restore, durability warnings, privacy, install/update, release/rollback, and the provenance gate are consistent with design §14 and `README.md`
- [X] Word Garden / sticker-wall overlay location, the zero-star gentle behavior, and the exactly-two-language rule are documented
- [X] PWA update location, the two-build test strategy, the CI/manual split, and the device/performance baseline are documented
- [X] No stale `§10.1`/`§10.2` reference remains, and no product documentation was created or duplicated under `.specs/`
- [X] All platform-doc, game-doc, and README cross-links resolve (manual greps here; step 22 automates link/ID/purity checks in `documentationStructure.test.ts`)

#### Subtasks

- [X] Update the extension/host/module contracts in `docs/features/science-pups-platform/design.md`
- [X] Add the guide, prompt, step-handle and repeat-line contracts
- [X] Update word-moment and exposure behavior, the two-language rule, and the asset-provenance pointer
- [X] Correct the Teach Cog word list in `docs/game/teach-cog/design.md` and confirm Volcano's words/stages in `docs/game/volcano/design.md`
- [X] Document the five parent tabs including About and the parent-confirmed update location
- [X] Document persistence keys, star semantics, reset scope, the `seeded` flag, first-boot seeding, new-game default, backup/durability, PIN recovery, and no-router navigation
- [X] Document the Word Garden/sticker-wall overlay location and zero-star behavior
- [X] Document the two-build Playwright strategy, `[!_]*` fixture exclusion, CI/manual split, and the 3 s/60 fps baseline
- [X] Reconcile §14 and `README.md`; remove stale `§10.1`/`§10.2` references
- [X] Run the documentation verification greps and link checks; record them and hand the executable documentation-structure audit to step 22 (no second checker here)

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Docs drift from the code later | High | Medium | Step 26 re-checks docs; this step is the pre-implementation baseline |
| Risk | Over-editing business rules or use cases | Medium | Medium | Only change contradictions; keep BR numbering stable |
| Risk | Product docs accidentally written into `.specs/` | High | Low | All edits target `docs/features/science-pups-platform/`; final check greps `.specs/` |
| Risk | Markdown links break after edits | Low | Medium | Verify all cross-links before finishing |

## Implementation Notes

Documentation state verified during the Phase 1 review-iteration 1 record fix (2026-11-28). No product document was edited in this iteration; every Success Criterion and Subtask was checked against the shipped docs.

Verification results:

- `grep -n "guide: GuideApi" docs/features/science-pups-platform/design.md` → line 107.
- `grep -n "repeat?: BilingualText" docs/features/science-pups-platform/design.md` → line 175 (derivation rule at line 180).
- `grep -n "GameModule" docs/features/science-pups-platform/design.md` → lines 93, 100, 136 (line 136 states the default-export convention).
- `grep -n "robot.*learn.*shape.*sort.*color.*toy" docs/game/teach-cog/design.md` → line 34; Volcano's six words and three stages are in `docs/game/volcano/design.md` lines 14-39.
- Search for `§10.1`/`§10.2` across `docs/` → no matches; platform §10 (design.md lines 290-299) is a catalogue with links only.
- `grep -n "About" docs/features/science-pups-platform/design.md` → lines 26, 267, 270, 305, 437, 468, 476, 491, 502, 506; the five tabs are listed at lines 262-267.
- Relative-link check: a read-only Node `fs` walker extracted every relative `.md` link from the 13 platform/game docs plus `README.md` and `CLAUDE.md` (15 files) and resolved each against disk — all resolve.
- `find .specs -name "*.md"` returns only task management artifacts (`tasks/`, `sub-tasks/`, `analysis/`, `scratchpad/`, reports) and no product design, business-rule, use-case, or test-case document.
- README §14 cross-check: Workers Static Assets, `base: '/'`, no-subpath, CI gate, deploy secrets, headers/caching pointer, build stamp, release checklist, rollback, install/update, diagnostics/backup/privacy/support, device matrix, and the provenance gate agree with design §14.1-§14.11; no contradiction found.
- The 14 Key Decisions map to design.md as follows: #1 §4.2/§4.4, #2 §4.3, #3 §4.3, #4 §4.3/§6.1, #5 §4.3/§6.3, #6 §9, #7 §9, #8 §7, #9 §12, #10 §14.2, #11 §12/§14.3, #12 §14.6-§14.7, #13 §9/§14.9, #14 §8/§14.9/§14.11.
- Executable audit hand-off: `src/platform/documentationStructure.test.ts` is owned by step 22 (sub-task 22 lists it at lines 61 and 82 with its synthetic-fixture task at line 116); this step adds no second checker.

### Phase 2 review follow-up (2026-11-29)

Corrected the stale audio-recipe source rule in `docs/features/science-pups-platform/asset-provenance.md` §7 item 8 after Teach Cog added two synthesized feedback-tone recipes. No build was run; the change is Markdown-only.

- Before: "every `audioRecipes[].id` resolves to a source module under `src/platform/audio/`".
- After: "every `audioRecipes[].id` resolves to a reviewed source module on the explicit allowlist in `src/platform/audio/audioProvenance.test.ts` (currently `src/platform/audio/sfx.ts` and `src/games/teach-cog/scenes/feedbackTone.ts`), and every recipe uses the `LicenseRef-Synthesized` license".
- Evidence: `src/platform/audio/audioProvenance.test.ts` line 24 defines `RECIPE_SOURCE_FILES = [SFX_SOURCE_FILE, 'src/games/teach-cog/scenes/feedbackTone.ts']`; `assets-src/provenance.json` lists 13 recipes (11 from `src/platform/audio/sfx.ts`, 2 from `src/games/teach-cog/scenes/feedbackTone.ts`); `npx vitest run src/platform/audio/audioProvenance.test.ts` passes 3/3.
- Link check: all 9 relative links in the edited file resolve (platform docs, both game design docs, and `README.md`).
- Not changed (out of scope): `asset-provenance.md` §2 line 17 still describes "Music and SFX" recipes as living under `src/platform/audio/`, which no longer covers the Teach Cog module.