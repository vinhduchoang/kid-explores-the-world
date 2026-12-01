---
title: Implement Shadow Puppet Festival Story Adventure vertical slice
---

> **Required Skill**: You MUST use and analyse `vite-phaser-minigame-platform` skill before doing any modification to task file or starting implementation of it!
>
> Skill location: `.claude/skills/vite-phaser-minigame-platform/SKILL.md`

## Initial User Prompt

Implement the first Story Adventure vertical slice for Science Pups: **#71 The Shadow Puppet Festival** plus the minimum Story Adventure shell needed to run it. This task is seeded from the settled design brief approved after the `/sdd:brainstorm` session.

Do not design or build the other 99 ideas; do not add a platform Story API; do not change Volcano Lab or Teach Cog behavior.

### Requirements

**Goal.** Add a third, post-v1 extension to the Science Pups platform — `src/games/shadow-puppet/` — that proves the Story Adventure format end-to-end with the 4-year-old: three missions, six word moments, a game-local story shell, a Big Fix, a celebration, and save/resume.

**Authoritative documentation.** This task creates or updates product documentation; it must not duplicate platform rules or game detail across scopes.

- New game docs (all four are required by the documentation audit):
  - `docs/game/shadow-puppet/design.md`
  - `docs/game/shadow-puppet/business-rules.md`
  - `docs/game/shadow-puppet/use-cases.md`
  - `docs/game/shadow-puppet/test-cases.md`
- Platform updates:
  - `docs/features/science-pups-platform/design.md` §3 (v1 scope note), §6.2 (word-bank count), §10.1 (Story Adventure prototype), §13 (link).
  - `docs/features/science-pups-platform/test-cases.md` game links.
  - `README.md` post-v1 prototype note and game link.
- References:
  - `docs/features/game-ideas/ideas/08-light-sound-and-forces.md` #71.
  - `docs/features/game-ideas/design.md` §5.10 (Goal → Story → Mission), §6 (blueprint), §9 (platform implications), §9.7 (effort).
  - `docs/features/science-pups-platform/business-rules.md` BR-6, BR-7, BR-9, BR-13, BR-25.
  - `docs/game/volcano/design.md`, `docs/game/teach-cog/design.md`.
- Game business rules use `BR-SHADOW-*`; game test cases use `TC-SHADOW-*`. Platform BR/TC IDs must not be redefined in the game docs.

**Settled decisions.** Do not reopen these without the owner; they are the approved brief.

| # | Decision | Chosen |
|---|---|---|
| D1 | First slate | #71 only in this task; #1 Volcano Rescue next after the playtest gate; #11 after #1. Do not bundle. |
| D2 | Shell ownership | Game-local Story Adventure shell with clean extraction seams; no platform Story API yet. |
| D3 | Contract | No `GameHost` or `src/platform/contract/*` changes. |
| D4 | Save | `game:shadow-puppet:story`, `v: 1`; save after every committed action. |
| D5 | Backup | Platform JSON backup excludes game state; stars/words persist; story save/badge device-local. Accepted limitation. |
| D6 | View | Split cutaway + audience screen; front-on is the playtest fallback. |
| D7 | Control | Three depth detents per rail, snap; no continuous drag. |
| D8 | Shadow rendering | Tinted puppet texture, scaled; no separate silhouette SVGs. |
| D9 | Words | Exactly the idea's six, distributed 2/3/1. |
| D10 | Badge/sticker | Game-local Shadow Maker badge + third star on the existing hub sticker wall; no hub badge album. |
| D11 | Audio | None in this slice; voice + visual only. |
| D12 | Traversal/avatar | Fixed stage, no avatar. |
| D13 | Assembly/tool belt | None; rack placement substitutes. #1 proves the bench and belt. |
| D14 | Host | `hostPup: 'cog'`; duplicate Cog + Teach Cog triggers the hub's designed even-row fallback. |
| D15 | Platform integration | Update the hardcoded two-game tests/docs/e2e/README. |
| D16 | Playtest gate | 4 of 5 success signals before starting #1. |

**Story and science spine.**

- **Goal:** The child can show that a shadow forms when an object blocks light, and that a puppet closer to the lamp casts a bigger shadow on the screen, and can place the lamp, three puppets, and the screen to make a shadow play.
- **Story:** Cô Đèn's tiny shadow theater on the night of the Lantern Festival. She carved three new puppets for "The Moon's Bow," but the stage lamp was moved to light the front of the stage and left on the floor; the puppets dance and the paper screen stays blank. The theater was her grandmother's; she wants Mr. Moon to bow again. She asks the child for help.
- **Missions:**
  1. **The Blank Screen** — drag the lamp to the stand, then Mr. Moon to the top rail; the first shadow blooms.
  2. **The Puppet Rack** — find Bé Thỏ (rabbit) and Bé Sẻ (bird) in the rack; place them on the low and middle rails; three shadows appear.
  3. **The Moon's Bow** — set the sizes (moon big, bird medium, rabbit small) by sliding each puppet along its depth detents; tap the bell; the show plays; celebrate.
- **Science model:** light travels in straight lines; the puppet blocks it; the shadow lands on the screen; closer to the lamp means a bigger shadow, closer to the screen means smaller. The lamp is point-like (sharp shadow); the visible beam is a teaching visualization; one lamp; flat puppet; opaque screen. Sources: Exploratorium "Outdoor Shadows"; Scientific American "Change the Size of a Shadow!"; NASA "Diagram of Umbra and Penumbra."
- **Target words:** `shadow`, `light`, `puppet`, `screen`, `block`, `stage`.
  - M1: `light` (lamp reaches the stand), `shadow` (first shadow).
  - M2: `puppet` (first puppet leaves the rack), `block` (rabbit enters the beam), `screen` (bird's shadow lands).
  - M3: `stage` (show begins).
- **Story trigger vs science model:** the misplaced lamp is a backstage mistake and the science setup; the game never claims the lamp "makes" a shadow.

**Interaction.**

- **Split view:** left 0–760 is the backstage side cutaway (lamp, three rails, screen profile); right 780–1280 is the audience paper screen. The screen glows when the beam reaches it; the shadow updates simultaneously.
- **Rails:** top = Mr. Moon, middle = Bé Sẻ, bottom = Bé Thỏ. Each rail has three depth detents: `near-lamp` (big), `middle` (medium), `near-screen` (small).
- **Mission 1:** lamp starts on the floor pointing at the audience; the child drags it to the stand, then drags Mr. Moon from the rack to the top rail. If the moon is placed first, it hangs but no shadow appears; the lamp prompt remains.
- **Mission 2:** the rabbit and bird are in the rack; each drags to its rail at the default middle detent. Three medium shadows appear at three heights.
- **Mission 3:** ghost outlines on the screen show the target composition; the child slides each puppet to the matching detent; the outline fills gold; the bell glows; the child taps; the show plays.
- **Projection:** `scale = (screen.x − lamp.x) / (puppet.x − lamp.x)`; `screenY = lamp.y + (puppet.y − lamp.y) × scale`; fixed lane x offsets (moon left, bird center, rabbit right). Example constants: lamp `(200, 360)`, screen `x = 720`, detents `x = 360/460/600`, scales `3.25/2.0/1.3`, rail heights `320/360/400`. The unit test pins monotonicity, the detent values, the screen bounds, and the lane offsets.
- **No fail:** wrong rail wobbles and returns; wrong detent is allowed and shows a different shadow; premature bell wobbles; no timer; guide escalation; non-critical steps auto-advance after the ghost-hand demo. Critical: lamp, first shadow, first size match, bell.
- **Targets:** ≥120 design units (≥96 CSS px at the 1024×768 4:3 reference): lamp 160, stand 180, puppets 140, rack slots 160, detents 120, bell 160, quest strip 120, recap continue 160. Landscape-first; portrait letterboxes and is not a supported play orientation.
- **Motion:** reduced motion disables lantern flicker, shadow sway, and celebration sparkles; short fades only. The functional shadow scaling remains.
- **Audio:** none in this slice; no Web Audio, no audio files; voice + visual only.

**Game-local shell.**

- **Story Director:** a three-mission state machine with named beats, checkpoints, effects (`say`, `word`, `awardStar`, `save`), and a full-replay reset.
- **Dialogue cards:** game-local Cô Đèn portrait (worried/happy) + pictogram bubble; the line and voice come from the existing `host.guide.say`; the game renders **no text**.
- **Quest strip:** three picture goals with stamps; tapping re-speaks the current goal.
- **Big Fix:** the three-detent size match + bell + show.
- **Celebration:** the show, Cô Đèn's thanks, the Shadow Maker badge, the third star, the replay prompt.
- **Save/resume:** three-picture recap with stamps; restore placements/detents.
- **Deferred:** tool belt, assembly bench, traversal/avatar/companion, branching dialogue, audio, hub badge album, platform Story APIs.

**Storage.**

- Namespace `game:shadow-puppet:*`; key `story`.
- Shape: `v: 1`, `mission`, `beat`, `lamp`, `placed`, `detents`, `missionsDone`, `badgeEarned`, `updatedAt`.
- Save after every committed action; await the write; a failure logs in DEV and play continues.
- Resume with a three-picture recap and a guide line; restore the saved beat and placements.
- `manifest.version` and the save version both equal `1`; a test asserts equality. A future bump adds an idempotent migration that writes the new version last.
- A newer stored version is **not overwritten**: run without saving, log in DEV, leave the value intact. A corrupt value starts fresh and is overwritten on the next save.
- Replay resets the run (`missionsDone: []`, placements empty) but keeps `badgeEarned` and stars. A full replay after a parent star reset can re-earn stars.
- Parent reset clears stars only; the story save and badge remain. Document this.
- The platform JSON backup excludes game state; document the accepted limitation.

**Assets.**

- 14 game SVGs: `icon.svg`, `stage-backdrop.svg`, `screen-side.svg`, `screen-face.svg`, `lamp.svg`, `puppet-moon.svg`, `puppet-bird.svg`, `puppet-rabbit.svg`, `puppet-rack.svg`, `co-den-worried.svg`, `co-den-happy.svg`, `lantern.svg`, `bell.svg`, `badge-shadow-maker.svg`.
- 6 word-card SVGs: `shadow.svg`, `light.svg`, `puppet.svg`, `screen.svg`, `block.svg`, `stage.svg`.
- No station art (the hub draws `icon.svg`); no audio files; no AI-generated shipped asset; in-house original SVG only.
- Add every file to `assets-src/provenance.json`; the provenance test enforces set equality; the owner signs off before release.
- The catalogue's shared kit (§9.2) is planned, not built; this game reuses the style and platform UI, not a generic kit. The lamp and screen art are intentionally generic for #72/#73.

**Platform integration (the hardcoded two-game assumptions).**

- `src/platform/content/lexicon/`: new `light.ts` with six `WordEntry` records; export from `index.ts`.
- `src/platform/content/lexicon.test.ts`: 12 → 18 required words; add the new topic group.
- `src/platform/contentLint.integration.test.ts`: add the new manifest and `GameContent`; update "both games" wording.
- `src/platform/buildOutput.test.ts`: lazy chunk set size 2 → 3; add the new game entry.
- `src/platform/playSurfaceAudit.test.ts`: add the new scene to `CAMERA_SCENE_FILES`; update the "three play surfaces" wording.
- `src/test/documentationBoundaryChecks.ts`: add `shadow-puppet` to the documented game slugs (rename `LAUNCH_GAME_SLUGS` to a documented-games name if cheap).
- `e2e/support/kidFlow.ts`: keep `LAUNCH_GAME_IDS` as the v1 pair; add a story seed enabling `['volcano', 'teach-cog', 'shadow-puppet']`.
- New `e2e/support/kidShadowPuppet.ts` and `e2e/kid/shadowPuppet.spec.ts`.
- `README.md`: post-v1 prototype note; keep the v1 two-game claim accurate.
- Platform docs: §3 note, §6.2 word-bank count, §10.1 prototype subsection, §13 link; platform test-cases game links.
- `centralization.test.ts` constraint: the game's `content/words.ts` must not export `WordEntry` records; the shared lexicon owns them.

**Requirements.**

- **R1 — Extension.** New `src/games/shadow-puppet/` with a valid `manifest.ts` (`id: shadow-puppet`, `version: 1`, six target words, `hostPup: cog`, icon) and lazy `mount`/`unmount`. Discovered with no shell, hub, or registry edits.
- **R2 — Missions.** Implement M1, M2, and M3 exactly as above.
- **R3 — Stage.** Split cutaway + audience screen; point-source projection; three rails; three depth detents; tinted puppet shadows; visible beam; target sizes.
- **R4 — Shell.** Game-local story machine, portrait/pictogram dialogue (no text), three-picture quest strip, Big Fix, celebration, badge, save/resume with picture recap.
- **R5 — Contract.** No `GameHost` or `src/platform/contract/*` changes. Use only the existing contract. All text via the guide; the game renders no text.
- **R6 — Persistence.** As specified above; newer version never overwritten; corrupt starts fresh; failed write logs and continues; replay badge/star semantics; parent reset documented.
- **R7 — Words.** Six shared lexicon IDs, six `WordEntry` records, six word-card SVGs, word moments at the specified actions, no duplicates.
- **R8 — Assets.** The 14 game SVGs + icon + 6 word SVGs; provenance entries; no audio; no AI-generated shipped asset; owner sign-off requested.
- **R9 — No fail.** Wrong rail wobbles/returns; wrong detent allowed; premature bell wobbles; no timer; guide escalation; non-critical auto-advance; no dead ends.
- **R10 — Accessibility.** ≥96 CSS px at the 1024×768 landscape reference; reduced motion; bilingual guide; no reading; color not the only cue; landscape-first.
- **R11 — Platform integration.** The full list above; the gates stay green.
- **R12 — Docs.** The four game docs with the science model, Goal → Story → Mission chain, `BR-SHADOW-*`, Gherkin, and `TC-SHADOW-*`; the documentation audit passes.
- **R13 — Tests.** Unit (projection, machine, save, content, scene config/audit), E2E (three missions, resume, replay, no fail, touch targets, reduced motion), full gate.
- **R14 — Playtest.** Run the child playtest with the script; record the success signals; apply the front-on fallback if the split view fails, or record the deviation.
- **R15 — Scope.** No #1/#11/other ideas; no platform schema change; no release/deploy changes; no Volcano Lab/Teach Cog behavior changes.

**Acceptance criteria.**

1. The game is discovered as a third extension, lazy-loaded, and opens from the hub; no shell/hub/registry edits for discovery; the updated platform tests are green.
2. M1 completes with the lamp and moon placements; the first shadow appears; quest stamp 1; the save persists.
3. M2 places the rabbit and bird; three shadows; the `puppet`, `block`, and `screen` word moments fire.
4. M3 matches the three target sizes; the bell starts the show; the celebration, badge, and third star; replay works.
5. The six word IDs resolve in the shared lexicon; the six cards exist; the Word Garden receives the found cards.
6. The projection matches the science mapping; the three detents produce visibly different sizes; all shadows stay within the screen; the unit tests pin the formula.
7. No fail: wrong drops return; wrong detents are allowed; the premature bell wobbles; no timer; no dead ends.
8. Save/resume: after each committed action; the picture recap; the newer-version no-overwrite guard; replay preserves the badge and stars; the parent reset behavior is documented.
9. Accessibility: all targets ≥96 CSS px at the reference; reduced motion; bilingual; text-free game UI; no audio; no network; offline.
10. The four game docs exist; the platform docs/README are updated; the documentation and provenance audits pass; the owner sign-off is requested.
11. The full gate passes; the manual playtest is run and the 4/5 gate is recorded.
12. No changes to Volcano Lab/Teach Cog behavior; no other ideas designed or built.

**Out of scope.**

- #1, #11, and the other 99 ideas.
- Platform Story Director, Dialogue, Quest, Tool Belt, Assembly, Big Fix, Celebration, and Badge APIs.
- Traversal, avatar, companion following, jump spots, portals, side-scroll zones.
- Tool belt, inventory, assembly bench.
- Branching dialogue and multiple endings.
- Recorded voice, music, SFX, map song.
- Hub badge album, story-specific sticker wall, group photo.
- Backup of game state, cloud sync, multiple profiles.
- Per-chapter asset lazy-loading; the game is one scene.
- Cutscenes, camera shake, particle systems (except small celebration sparkles).
- Parent area, deployment, and app-version changes.
- Any change to Volcano Lab or Teach Cog behavior.
- Adding the game to the v1 launch scope; it is post-v1.
- Cô Đèn full-body animation, a crowd, separate shadow silhouettes, continuous drag, the World Window/Help Signal, and an optional discovery/sticker hunt.

**Suggested phases for `plan-task` (task tier L).**

1. Content and science: game docs, lines, steps, targets, `science.ts`, lexicon entries, word cards.
2. Story shell and state: manifest, index, scene config, story machine, save/migrate, test adapter.
3. Scene and interaction: projection, stage art, drag controller, three missions, dialogue/quest/celebration.
4. Assets and provenance: 14 game SVGs + icon + 6 word SVGs + manifest entries.
5. Platform integration: the R11 list, docs, README, E2E helpers/spec.
6. Verification: full gate + child playtest.

**Verification.**

- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run build`
- `npm run build:e2e`
- `npm run test:e2e`
- Manual child playtest per the script; record the 4/5 signals.
- Prove the new tests can fail: invert the projection formula or remove a line, observe red, then revert.

**Playtest script and success signals.**

- **Session 1:** tablet landscape, sound on, Vietnamese voice installed, offline. The parent opens the clubhouse and hands over the tablet; the observer does not point. Record time to first action, help events, mission times, word cards skipped, affect, replay request, and the retell.
- **Session 2 (next day):** a real lamp/phone flashlight, a paper screen or wall, a toy. Ask the child to make a shadow and make it bigger; observe whether the toy goes between the light and the surface and moves closer to the light.
- **Success signals (4/5 to proceed to #1):** completes unaided in ≤12 min; retells at least two of lamp/puppet/screen/block/size; asks to replay or shows a real shadow; uses at least three target words; no distress or boredom and no more than two escalations per mission.
- **3/5:** iterate the weak area and re-test. **<3:** revise the format/interaction before more games. No analytics; paper notes only.

## Description

The platform ships two interactive-diagram launch games (Volcano Lab, Teach Cog) but has not proven that its planned Story Adventure format — a science goal embedded in a three-mission narrative with a person to help, a visible cause-and-effect chain, a Big Fix, and a celebration — works for the target 4-year-old. This task de-risks that investment by building the first Story Adventure vertical slice: idea #71, "The Shadow Puppet Festival", the catalogue's cheapest Tier 2 prototype. The slice proves the format end-to-end: a third, post-v1 game extension with three missions and six word moments, a game-local story shell (state machine, dialogue cards, quest strip, Big Fix, celebration), save/resume with a picture recap, and the full documentation, asset-provenance, test, and playtest record the platform gate requires.

In the game, Cô Đèn's tiny shadow theater fails on Lantern Festival night: the stage lamp was moved to light the front of the stage and left on the floor, the puppets dance, and the paper screen stays blank; she wants Mr. Moon to bow again. The child applies the science spine — light travels in straight lines; a blocking puppet casts a shadow on the screen; closer to the lamp casts a bigger shadow — by placing the lamp, the three puppets, and their depth positions across three missions (The Blank Screen; The Puppet Rack; The Moon's Bow), ending in a shadow show, the Shadow Maker badge, and a third star on the hub sticker wall. The game never claims the lamp "makes" a shadow: the misplaced lamp is a backstage mistake (the story trigger) and the science setup at the same time. Everything follows the no-fail, no-reading, ≥96 px, offline-first platform rules; no audio ships in this slice.

The constraints are the settled design brief (D1–D16): the extension contract is frozen (no `GameHost` or platform-contract changes; all narration flows through the existing guide and the game renders no text of its own), the game-local story shell is built with clean extraction seams instead of new platform Story APIs, the shared lexicon gains exactly the six idea words, the hardcoded two-game assumptions in platform tests, E2E helpers, docs, and the README are updated, and Volcano Lab / Teach Cog behavior is untouched. The business outcome gate is the child playtest: 4 of 5 recorded success signals authorize starting #1 Volcano Rescue; fewer than 4 triggers iteration or format revision — the outcome is recorded either way, with the front-on fallback applied or the deviation logged.

**Scope**:
- Included: the post-v1 `shadow-puppet` extension (three missions, split cutaway + audience stage with the pinned point-source projection, game-local Story Adventure shell incl. dialogue cards, quest strip, celebration, and picture recap, persistence with save-version guards and replay semantics, six shared lexicon words + six word cards, 14 game SVGs + 6 word SVGs with provenance entries), the complete R11 platform-integration update list, the four new game docs plus the platform doc and README updates, the unit + E2E test coverage with the can-fail proof, and the run-and-record child playtest.
- Excluded: #1, #11, and the other 99 ideas; any platform Story/Dialogue/Quest/Tool Belt/Assembly/Big Fix/Celebration/Badge API; traversal, avatar, companion, branching dialogue, recorded voice and music, hub badge album, game-state backup, cloud sync, multiple profiles; per-chapter asset lazy-loading; cutscenes, camera shake, and particle systems beyond small celebration sparkles; parent-area, deployment, and app-version changes; any Volcano Lab or Teach Cog behavior change; adding the game to the v1 launch scope.

**User Scenarios**:
1. **Primary Flow**: A 4-year-old taps the third clubhouse station (hosted by Cog; the hub's designed even-row fallback handles the duplicate host next to Teach Cog), helps Cô Đèn across the three missions — lamp and moon placement; rabbit and bird rack placement; three-detent size match, bell, and show — earns the Shadow Maker badge and the third star, and is offered a replay.
2. **Alternative Flow**: The child resumes a saved mid-story run from a three-picture recap with stamps that restores the exact beat and placements; tapping the quest strip re-speaks the current goal; a wrong-rail drop or premature bell wobbles without penalty; a wrong depth detent is simply a different shadow.
3. **Error Handling**: Failed storage writes log in DEV and play continues; a corrupt save starts fresh; a newer-version save is never overwritten; an idle child is escorted by the guide (repeat → pulse → ghost-hand → auto-advance for non-critical steps, indefinite wait for critical ones); a mount failure routes to the friendly "game is napping" screen.

---

## Acceptance Criteria

**Checklist:**

| ID | Question | Category | Importance |
|----|----------|----------|------------|
| HR-1 | Does the hub show a third station (above Cog, or the designed even-row fallback when the duplicate host is enabled alongside Teach Cog) that lazily mounts `shadow-puppet`, with zero edits to shell, hub, or registry code? | hard_rule | essential |
| HR-2 | Does the diff contain zero changes to the platform contract (`GameHost` / `src/platform/contract/*`), and does the game render no text of its own — every narration and dialogue line flowing through the existing guide? | hard_rule | essential |
| HR-3 | Is the manifest pure data (no side effects, no Phaser import, no throw at evaluation) with `id: shadow-puppet`, `version: 1`, exactly six target word IDs, `hostPup: 'cog'`, and a valid icon path, with no station art? | hard_rule | essential |
| HR-4 | Are exactly the six words `shadow`, `light`, `puppet`, `screen`, `block`, `stage` the new shared-lexicon records, the manifest's `targetWordIds`, and the shipped word-card SVGs, with no duplicate IDs? | hard_rule | essential |
| HR-5 | Do the word moments fire at the specified actions — M1 `light` at lamp-landing and `shadow` at the first shadow; M2 `puppet` when the first puppet leaves the rack, `block` when the rabbit enters the beam, `screen` when the bird's shadow lands; M3 `stage` when the show begins — and do completed cards land in the Word Garden as `found` exposures? | hard_rule | essential |
| HR-6 | Is the save stored under key `story` in `game:shadow-puppet:*` with the exact shape `{ v: 1, mission, beat, lamp, placed, detents, missionsDone, badgeEarned, updatedAt }`, written and awaited after every committed action? | hard_rule | essential |
| HR-7 | Do the save guards hold: a newer stored version is never overwritten (run without saving + DEV log + value intact); a corrupt value starts fresh and is overwritten on the next save; a failed write logs in DEV and play continues; a test asserts `manifest.version` equals the save `v`? | hard_rule | essential |
| HR-8 | Does replay reset `missionsDone` and placements while keeping `badgeEarned` and stars; can a full replay after a parent star reset re-earn stars within the cap; and are "parent reset clears stars only" and "platform JSON backup excludes game state" documented? | hard_rule | essential |
| HR-9 | Do wrong-rail drops wobble and return, wrong detents stay allowed with a different shadow, premature bell taps wobble, no timer exists, critical steps (lamp, first shadow, first size match, bell) wait while non-critical steps auto-advance after the ghost-hand demo — with no dead ends? | hard_rule | essential |
| HR-10 | Are all named targets ≥96 CSS px at the 1024×768 reference (lamp 160, stand 180, puppets 140, rack slots 160, detents 120, bell 160, quest strip 120, recap continue 160), and does reduced motion disable lantern flicker, shadow sway, and celebration sparkles while keeping the functional shadow scaling? | hard_rule | essential |
| HR-11 | Do unit tests pin the projection formula (`scale = (screen.x − lamp.x) / (puppet.x − lamp.x)` plus the screenY mapping), the detent x values (360/460/600), rail heights (320/360/400), the 3.25/2.0/1.3 scales, monotonicity, screen bounds, the lane offsets, and the `puppet.x === lamp.x` divide-by-zero guard? | hard_rule | essential |
| HR-12 | Does the slice ship zero audio files, use no Web Audio, make no network calls, and include no in-game rendered text? | hard_rule | essential |
| HR-13 | Do the four game docs exist (`docs/game/shadow-puppet/design.md`, `business-rules.md`, `use-cases.md`, `test-cases.md`) with BR-SHADOW-* business rules, Gherkin use cases, and TC-SHADOW-* test cases — without redefining any platform BR/TC ID? | hard_rule | essential |
| HR-14 | Does the game design doc carry the Goal → Story → Mission chain, the science model (phenomenon, causal chain with sources, interaction mapping, simplifications, story-trigger vs science-model separation), and the word-moment table; are platform design §3 (v1 scope note), §6.2 (12→18 word count), §10.1 (Story Adventure prototype subsection), §13 (link), platform test-cases game links, and the README post-v1 note + game link updated — linking to, not restating, game detail? | hard_rule | essential |
| HR-15 | Are all 20 SVGs (14 game including the icon, plus 6 word cards) listed in `assets-src/provenance.json` with valid entries; does the provenance test pass; is no AI-generated asset shipped; and is owner sign-off requested? | hard_rule | essential |
| HR-16 | Are the hardcoded two-game assumptions updated — lexicon test 12→18, contentLint covers the new manifest and `GameContent` with updated wording, buildOutput expects 3 lazy chunks, playSurfaceAudit includes the new scene with updated wording, documentationBoundaryChecks adds the slug — with no stale "both games" wording anywhere? | hard_rule | essential |
| HR-17 | Was the can-fail proof for the new tests performed (invert the projection formula or remove a line, observe red, then revert)? | hard_rule | essential |
| HR-18 | Is the diff free of Volcano Lab / Teach Cog behavior changes, other catalogue ideas, contract changes, platform Story APIs, platform schema changes, and release/deploy changes; is shadow-puppet absent from `LAUNCH_GAME_IDS` (post-v1); and does kidFlow keep `LAUNCH_GAME_IDS` as the v1 pair while a story seed enables `['volcano', 'teach-cog', 'shadow-puppet']`? | hard_rule | essential |
| HR-19 | Was the playtest run per the provided script (sessions 1 and 2), were all success signals recorded, was the proceed / iterate / revise decision documented, and was the front-on fallback applied (or the deviation recorded) if the split view failed? | hard_rule | essential |
| HR-20 | Does the game-local shell deliver the full loop without platform help — dialogue cards (Cô Đèn worried/happy portrait + pictogram bubble, line spoken via the guide, no text), a three-picture quest strip with stamps whose tap re-speaks the current goal, the three-mission flow ending in the Big Fix (three-detent size match + bell + show), the celebration (show, thanks, Shadow Maker badge, third star, replay prompt), and a three-picture recap with stamps on resume? | hard_rule | essential |
| CK-1 | Does `npm run typecheck` pass with zero errors once the task is complete? | hard_rule | essential |
| CK-2 | Does `npm run lint` pass with zero errors or warnings (oxlint `--deny-warnings`)? | hard_rule | essential |
| CK-3 | Does `npm test` run to completion with zero failing tests (unit, integration, and static audits)? | hard_rule | essential |
| CK-4 | Does `npm run build` pass (typecheck + production bundle)? | hard_rule | essential |
| CK-5 | Do the E2E build and suite pass (`npm run build:e2e` + `npm run test:e2e`, including the new kid spec) on all viewport projects? | hard_rule | essential |
| CK-6 | Is the new code free of function/logic/concept duplication that already exists elsewhere (motion-preference handling, guide helpers, E2E bridge/seed helpers)? | principle | important |
| CK-7 | Does the implementation honor existing code it should reuse (guide API, storage API, motion-preference pattern, E2E bridge/seed helpers, shared surface policy) rather than reimplementing it? | principle | important |
| CK-8 | Were meaningful, small, scope-appropriate improvements made to touched code (renames, dead-code removal, wording fixes) without expanding scope beyond R11's list? | principle | optional |
| CK-9 | Does every test type selected in the Test Strategy (unit / integration / e2e) have at least one corresponding test in the implementation? | hard_rule | essential |
| CK-10 | Does every row of the Test Matrix (every main, edge, and error case across the selected types) have a corresponding implemented test? | hard_rule | essential |
| CK-11 | Does every testable checklist item resolve to at least one real, passing test (no orphans per the coverage map)? | hard_rule | essential |
| CK-12 | Does every entry in the Test Cases to Cover list have an implemented test? | hard_rule | essential |
| CK-13 | Does any game-local module export word-entry records instead of referencing the shared lexicon IDs? (YES = problem) | principle | pitfall |
| CK-14 | Do any new unit tests import Phaser or scene classes instead of testing extracted pure modules? (YES = problem) | principle | pitfall |
| CK-15 | Is the story machine implemented as scene-coupled callbacks rather than a data-driven beat/effect structure the scene consumes? (YES = problem) | principle | pitfall |
| CK-16 | Are any intentionally swallowed errors caught without a DEV log (empty catch)? (YES = problem) | principle | pitfall |
| CK-17 | Does any test, doc, or README passage still assert stale two-game wording ("both games", 12 words, 2 chunks, two play surfaces) where the third game now counts? (YES = problem) | principle | pitfall |
| CK-18 | Do the new E2E specs rely on fixed sleeps or fragile selectors instead of the existing bridge signals (waitForBridge, game state, guide snapshots, word-card helpers)? (YES = problem) | principle | pitfall |
| CK-19 | Does the game's mount path lack a try/catch routing failures through `host.fail` ("game is napping") with window `error`/`unhandledrejection` listeners while mounted? (YES = problem) | principle | pitfall |

**Regular Checks:**

- [ ] Typecheck passes: `npm run typecheck`
- [ ] Lint passes with zero errors/warnings: `npm run lint`
- [ ] Unit/integration/static audits pass: `npm test`
- [ ] Production build passes: `npm run build`
- [ ] E2E build and suite pass: `npm run build:e2e` then `npm run test:e2e`
- [ ] No code duplication: new code does not duplicate function/logic/concept that already exists elsewhere
- [ ] Reuse honored: implementation imports/calls the existing platform APIs and helpers the architecture names (guide, storage, motion-preference, bridge/seed helpers) instead of reimplementing them
- [ ] Boy Scout Rule: scope-appropriate small improvements made to touched code (renames, dead-code removal, wording fixes) without expanding scope beyond R11's list
- [ ] Every test type selected in the Test Strategy (unit / integration / e2e) has at least one corresponding test
- [ ] Every Test Matrix row (main + edge + error) has a corresponding test
- [ ] Every testable checklist item resolves to at least one real, passing test — no orphans
- [ ] Every entry in the Test Cases to Cover list has an implemented test
- [ ] Red-test proof performed: invert the projection formula or remove a line, observe red, then revert

**Rubric:**

| Criterion | Weight |
|-----------|--------|
| Science Model Integrity (BR-25) | 0.20 |
| Story Shell Seam Quality | 0.15 |
| No-Fail & Accessibility Depth | 0.15 |
| Code Quality & Convention Adherence | 0.15 |
| Test Realization & Case Quality | 0.15 |
| Game Documentation Fidelity & Traceability | 0.05 |
| Project Guidelines Alignment | 0.15 |

**Rubric Score Definitions:**

Scale: 1-5 integers, anchor-relative — each criterion pins `score_2`/`score_4`, and 1/3/5 are placed relative to them: 1 = worse than `score_2` on the named axis; 2 = matches `score_2`; 3 = between the anchors, clearly nearer neither; 4 = matches `score_4`; 5 = better than `score_4` on the same axis.

### Science Model Integrity (BR-25)

Does the delivered game and its design doc keep the science honest? Walk the five BR-25 questions: is the phenomenon named (straight-line light blocked by an opaque puppet)? Is the real causal chain stated and source-cited? Does the game mapping tie each interaction (drag lamp, slide detents) to the real cause? Are simplifications listed and honest (point-like lamp, visible beam as a teaching visualization, flat opaque screen)? Is the story trigger (misplaced lamp = backstage mistake) explicitly separated from the science model, and does no line or doc claim the lamp "makes" a shadow? Is the size direction correct everywhere (nearer the lamp = bigger)?

Read the game design doc's science section and the in-game narration lines about shadows. List each of the five BR-25 elements and mark present/absent/wrong, and check every statement of the size rule against the correct direction. Place the artifact against the anchors: the size-rule direction is the discriminating axis, and each absent or wrong BR-25 element in the gathered list pulls the score down within that axis.

#### Anchors

**contrast**: The size rule points the correct way — nearer the LAMP casts a BIGGER shadow — not the backwards nearer-the-screen rule.

**score_2**:

```text
## Science model
Moving a puppet closer to the screen makes the shadow bigger.
```

**score_4**:

```text
## Science model
Light travels in straight lines; the puppet blocks the rays through it.
A puppet nearer the lamp blocks more of the beam, so its shadow is BIGGER.
```

### Story Shell Seam Quality

Is the game-local story shell built with clean extraction seams? Is the three-mission state machine a pure, data-driven structure — named beats, checkpoints, typed effects (`say`/`word`/`awardStar`/`save`) — that the Phaser scene consumes, or is it inlined in scene callbacks and drag handlers? Can the save logic run without a scene? Could a future platform Story Director replay the same beats without re-implementing them?

Read the story machine module(s) and the scene wiring. Determine where mission/beat transitions and effects live: a pure module, or Phaser callbacks. Check that effects are data applied through a context, not imperative scene code. Place the artifact against the anchors: an inlined machine pulls toward `score_2`; a fully data-driven machine with the scene as consumer pulls past `score_4`.

#### Anchors

**contrast**: Beat state and effects live in a pure, Phaser-free module the scene consumes, not inline in scene callbacks and input handlers.

**score_2**:

```text
export class ShadowScene extends Phaser.Scene {
  private mission = 1;
  create(): void {
    if (this.mission === 1) { this.add.image(200, 360, 'lamp'); this.saveNow(); }
    this.input.on('drag', (_p, obj, x) => { obj.x = x; this.saveNow(); });
  }
}
```

**score_4**:

```text
// storyMachine.ts — pure; no Phaser imports
export const m1Beats: Beat[] = [
  { id: 'm1-lamp', effects: [{ type: 'say', line: 'm1LampLine' }], saves: true },
  { id: 'm1-moon', after: ['m1-lamp'], wordIds: ['shadow'],
    effects: [{ type: 'say', line: 'm1MoonLine' }], saves: true },
];
export const advance = (state: StoryState, event: StoryEvent): StoryState => /* ... */
```

### No-Fail & Accessibility Depth

Is every wrong-action and idle path an authored, reversible beat consistent with the platform? Check each: wrong-rail drop (wobble + return + guide re-prompt), wrong detent (allowed, shows a different shadow), premature bell (wobbles, state unchanged), idle escalation (repeat → pulse → ghost-hand → non-critical auto-advance with a cheer; critical steps wait indefinitely). Are the named target sizes met at the 1024×768 reference, and does reduced motion disable exactly the decorative layers (lantern flicker, shadow sway, celebration sparkles) while the functional shadow scaling remains?

Enumerate the four wrong-action/idle paths and the reduced-motion layers. For each, record whether the implementation authors an explicit reversible beat or silently no-ops / advances. Then verify the target-size constants and the reduced-motion mapping. Place the artifact against the anchors: each silent no-op or missing wobble pulls toward `score_2`; full authored coverage — including the critical/non-critical split and the reduced-motion functional-versus-decorative split — pulls past `score_4`.

#### Anchors

**contrast**: A wrong-rail drop is an authored wobble-and-return beat with a guide re-prompt, not a silent no-op with no feedback.

**score_2**:

```text
// wrong rail: silently nothing happens; no wobble, no re-prompt
private onDrop(_puppet, rail): void {
  if (rail.id === 'top') this.lockPuppet(rail);
  else this.tweenPuppetBack();
}
```

**score_4**:

```text
// wrong rail: authored wobble-and-return + guide re-prompt; state unchanged
onDrop(puppet, rail) {
  if (rail.id === puppet.homeRail) { machine.apply({ type: 'placed', puppet, rail }); guide.complete(stepId); return; }
  wobbleBack(puppet); guide.prompt(wrongRailPrompt(rail));
}
```

### Code Quality & Convention Adherence

Is the new code testable, contract-pure, and consistent with the codebase? Do game modules import only from the platform contract? Are projection, machine, and save logic small pure modules with descriptive names and no Phaser imports? Do saves fire once per committed action with the complete v:1 shape — awaited, and DEV-logged on failure (the logging discipline is pinned by the Project Guidelines Alignment dimension) — rather than on every input tick?

Read the new game modules and their unit tests. Record module sizes and purity, and find the save call sites: committed-action boundaries vs raw input events. Contract-import violations are handled by the existing architecture audit, so this dimension grades the remainder. Place the artifact against the anchors.

#### Anchors

**contrast**: A save fires only when the machine commits an action — one awaited write per commit — not on every raw input tick.

**score_2**:

```text
create(): void {
  this.input.on('drag', (_p, obj, x) => { obj.x = x; this.saveNow(); });
}
```

**score_4**:

```text
const { state, effects } = advance(this.state, { type: 'placed', puppet, rail });
for (const effect of effects)
  if (effect.type === 'save') await saveState(state); // one awaited write per commit
```

### Test Realization & Case Quality

Does the delivered test code actually realize the strategy? Are the projection tests formula-driven across every placement (detent × rail) rather than asserting the three constants in isolation? Are boundaries enumerated (every detent and rail; screen bounds; the `puppet.x === lamp.x` divide-by-zero guard)? Is monotonicity asserted (near-lamp bigger, near-screen smaller)? Do the machine tests use injected schedulers rather than real waits? Do E2E specs drive the bridge signals instead of sleeps, with test names stating behavior (no "and" names)?

Read the projection, machine, save, and E2E test files. Check case tables, boundary enumeration, and assertions against the Test Matrix rows. Verify every Test Cases to Cover entry exists. Place the artifact against the anchors: constant-only assertions pull toward `score_2`; a table-driven formula sweep — with bounds, monotonicity, and lane-offset cases in the surrounding suite — pulls past `score_4`.

#### Anchors

**contrast**: The detent scales are asserted through the projection formula over a named case table, not hard-coded as isolated constants.

**score_2**:

```text
expect(scaleFor(360)).toBe(3.25);
expect(scaleFor(460)).toBe(2.0);
expect(scaleFor(600)).toBe(1.3);
```

**score_4**:

```text
const cases = [{ detent: 360, scale: 3.25 }, { detent: 460, scale: 2.0 }, { detent: 600, scale: 1.3 }];
for (const { detent, scale } of cases) {
  it(`projects scale ${scale} from detent ${detent}`, () => {
    expect(projectScale(GEOMETRY, detent)).toBeCloseTo(scale);
  });
}
```

### Game Documentation Fidelity & Traceability

Do the four game docs form a traceable chain? Does each business rule (BR-SHADOW-*) anchor a use case (UC-SHADOW-*) and a test case (TC-SHADOW-*) with an explicit automated/manual channel? Does the design doc carry the Goal → Story → Mission chain, the five BR-25 answers, and the word-moment table? Do the platform doc edits link to the game docs rather than restating game detail?

Read the four game docs. Build the trace matrix rule → use case → test case and check for orphan rules. Confirm the platform doc edits link instead of duplicating. Place the artifact against the anchors: a bare checklist without rule/use-case/channel linkage pulls toward `score_2`; a complete trace matrix pulls past `score_4`.

#### Anchors

**contrast**: Every test case traces to its business rule and use case with an explicit channel, instead of a bare unchecked checklist.

**score_2**:

```text
## Test cases
- [ ] shadows appear (manual)
- [ ] the show plays (manual)
```

**score_4**:

```text
| ID           | Business rule | Use case     | Scenario / expected                              | Channel   |
|--------------|---------------|--------------|--------------------------------------------------|-----------|
| TC-SHADOW-01 | BR-SHADOW-01  | UC-SHADOW-01 | Lamp + moon -> first shadow; `light`+`shadow` moments | automated |
| TC-SHADOW-14 | BR-SHADOW-04  | UC-SHADOW-04 | Playtest sessions 1+2 recorded; 4/5 gate          | manual    |
```

### Project Guidelines Alignment

Does the implementation honor the discovered project guidelines — CLAUDE.md (docs layout, product constraints: original IP, local-only, pre-reader 96 px, no fail states, science-first), the `.claude/rules/` files (`log-before-swallowing`, `reuse-existing-helpers`, `immutable-snapshots`, `verification-gates-must-fail`), and the mandated `vite-phaser-minigame-platform` skill (extension pattern, manifest purity, Phaser destroy lifecycle, no Phaser in unit tests, bridge-driven E2E)? Walk each discovered rule and check whether the code honors or violates its explicit requirement.

Classify each discovered guideline: HIGH-criticality — CLAUDE.md product constraints, the four `.claude/rules/` files, and the skill's binding patterns; STYLE-only — none found in this project. Quote the applicable rule and the code that honors or violates it; a HIGH-criticality violation is stronger evidence than any style issue. Then place the gathered evidence against the anchors.

#### Anchors

**contrast**: The intentionally swallowed save error is logged in DEV with context before play continues, per the project rule `log-before-swallowing`, instead of vanishing into an empty catch.

**score_2**:

```text
// rule (.claude/rules/log-before-swallowing.md): an intentionally swallowed
// error must still log in DEV with context
this.host.storage.set('story', snapshot).catch(() => undefined);
```

**score_4**:

```text
// rule (.claude/rules/log-before-swallowing.md): an intentionally swallowed
// error must still log in DEV with context
try { await ctx.save(ctx.state); }
catch (error) {
  if (import.meta.env.DEV) console.warn('[shadow-puppet] save failed, continuing.', error);
}
```

**Test Strategy:**

**Criticality:** MEDIUM-HIGH

**Test Matrix:**

| Type | Size | Framework | Dependencies | Gate |
|------|------|-----------|--------------|------|
| unit | small | vitest | in-memory StorageApi fake; injectable clock/scheduler; no Phaser imports | Gate 1 |
| integration | medium | vitest (`.integration.test.ts` idioms) | real registry/content globs, real lexicon, docs on disk, fake-indexeddb where storage behavior is exercised | Gate 2 |
| e2e | large | Playwright | production + E2E builds, speech fake, seed/profile helpers, canvas test bridge | Gate 3 |

**Test Cases to Cover**

#### HR-1: third extension with zero shell/hub/registry edits and the hub fallback
- [integration] the registry catalogue contains a valid shadow-puppet entry discovered from the folder (id equals the folder name, matching loader, resolvable target words)
- [e2e] enabling all three games shows the third station and the designed even-row fallback (duplicate Cog host); tapping the station opens the game and exits back to the hub

#### HR-2: frozen contract and text-free game UI
- [unit] static audit: every game import outside the platform contract seam is absent
- [unit] static audit: the game source contains no rendered text nodes — all spoken content flows through host.guide / narration lines

#### HR-3: manifest purity and pinned fields
- [unit] the manifest exports id `shadow-puppet`, version 1, hostPup `cog`, a valid icon path, and exactly six targetWordIds; a static check finds no side-effecting or Phaser-importing statements
- [unit] the manifest passes the registry's strict (safeParse) validation

#### HR-4: exactly the six shared words
- [unit] the shared lexicon resolves all six IDs and the required-word count is 18, with the new topic group exported from the index
- [unit] the manifest's `targetWordIds` equal the six lexicon IDs with no duplicates
- [integration] content lint accepts the new GameContent (six words, no duplicate IDs, 6–8 range satisfied)

#### HR-5: word moments at the specified actions and Word Garden receipt
- [unit] the machine emits the `light` moment when the lamp lands on the stand and `shadow` at the first shadow (M1)
- [unit] the machine emits `puppet` when the first puppet leaves the rack, `block` when the rabbit enters the beam, and `screen` when the bird's shadow lands (M2)
- [unit] the machine emits `stage` when the show begins (M3)
- [e2e] the word card for each of the six words opens at its moment, skips cleanly via the word-card helper, and the find lands in the Word Garden as a recorded exposure

#### HR-6: save contract
- [unit] every committed action (lamp placed, puppet placed, detent changed, mission done, badge/star earned) triggers a save of the exact v:1 shape and the write is awaited

#### HR-7: save guards
- [unit] a stored version newer than the running version is never overwritten: run without saving, DEV log, value intact
- [unit] a corrupt stored value starts a fresh run and is overwritten on the next save
- [unit] a failed write logs in DEV and play continues (no throw to the host)
- [unit] a test asserts `manifest.version` equals the save `v`

#### HR-8: replay and reset semantics
- [unit] replay resets `missionsDone` and placements but keeps `badgeEarned` and stars
- [unit] a full replay after a parent star reset re-earns stars within the cap (at most three awards)
- [unit] parent-reset behavior (stars cleared; story save and badge remain) is reflected in the game docs

#### HR-9: no-fail behaviors
- [unit] a wrong-rail drop produces the wobble-and-return beat with state unchanged
- [unit] a wrong detent is accepted and yields the corresponding different shadow size (no error state)
- [unit] a premature bell tap wobbles the bell and keeps the size-match requirement active
- [unit] with a fake scheduler: ~6 s repeat + pulse, ~12 s ghost-hand demo, then non-critical steps auto-advance with a cheer while critical steps (lamp, first shadow, first size match, bell) wait indefinitely
- [e2e] completing every mission with the guide confirms no dead ends on a full playthrough

#### HR-10: targets and reduced motion
- [e2e] the named targets (lamp, stand, puppets, rack slots, detents, bell, quest strip, recap continue) resolve to rects ≥96 CSS px at the 1024×768 reference
- [e2e] with reduced motion emulated, lantern flicker / shadow sway / celebration sparkles are absent while puppet sliding still changes shadow size

#### HR-11: the projection formula
- [unit] table-driven: for each detent x in {360, 460, 600} the formula `scale = (screen.x − lamp.x) / (puppet.x − lamp.x)` yields 3.25 / 2.0 / 1.3 and each rail (y 320/360/400) maps within the screen
- [unit] BVA: scales are monotonic from near-lamp to near-screen; every allowed placement keeps the projected shadow within screen bounds; lane offsets map moon-left, bird-center, rabbit-right; the `puppet.x === lamp.x` divide-by-zero guard holds

#### HR-12: no audio, no network, no in-game text
- [unit] static audit: no Web Audio reachable from the new game code and no audio assets shipped
- [unit] static audit: the game folder exports no word-entry records (centralization constraint)
- [e2e] the existing offline and networking-integrity specs still pass with the third game enabled

#### HR-13: the four game docs
- [integration] the documentation audit reports shadow-puppet among the documented game slugs; all four files exist with BR-SHADOW-* rules, Gherkin use cases, and TC-SHADOW-* cases; no platform BR/TC ID is redefined

#### HR-14: platform doc chain and updates
- [integration] documentation-boundary checks accept the new slug; platform design carries the §3 note, §6.2 word count, §10.1 prototype subsection, and §13 link; platform test-cases game links and the README post-v1 note + game link are updated
- [unit] the lexicon test expects 18 required words

#### HR-15: assets and provenance
- [integration] the provenance audit matches the manifest set (14 game SVGs + 6 word SVGs) with valid entries; no AI-generated asset shipped; the owner sign-off request is on record

#### HR-16: hardcoded two-game updates
- [integration] contentLint covers the new manifest and GameContent with updated wording (no stale "both games"); playSurfaceAudit includes the new scene with updated wording; build output contains exactly 3 lazy game chunks and no fixture chunks

#### HR-17: can-fail proof (manual)
- [manual] the can-fail proof ran (invert the projection formula or remove a line → red → revert) and is recorded

#### HR-18: scope hygiene
- [e2e] the existing volcano and teach-cog kid specs still pass unchanged; shadow-puppet is absent from `LAUNCH_GAME_IDS` while a story seed enables all three games for the new spec

#### HR-19: playtest evidence (manual)
- [manual] playtest sessions 1+2 ran per the script with all success signals recorded; the proceed / iterate / revise decision is documented; the front-on fallback applied or the deviation recorded

#### HR-20: game-local shell loop
- [unit] the quest strip shows three picture goals and stamps goal 1 after the first mission commit; the three-picture recap restores stamps plus the saved beat and placements on resume
- [e2e] dialogue cards show the Cô Đèn portrait with the pictogram bubble and the line spoken via the guide (no rendered text); tapping the quest strip re-speaks the current goal; the celebration plays the show, the thanks, the Shadow Maker badge, and the third star, then offers the replay prompt

#### CK-19: mount-failure safety (BR-3)
- [unit] with a fake host: when the mount path throws, `host.fail(error)` is called with the error and the failure is logged in DEV; window `error` / `unhandledrejection` listeners are registered while mounted and removed on unmount
- [e2e] failure injection via the existing failure-spec pattern: forcing the next mount to throw shows the friendly "game is napping" screen with a working home button and the hub unaffected

**Definition of Done:**

- [ ] Every `essential` checklist item answers YES; no pitfall item answers YES
- [ ] All Regular Checks pass: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run build:e2e`, `npm run test:e2e`
- [X] Every test case in Test Cases to Cover is implemented; the can-fail proof is recorded
- [X] The three missions complete end-to-end with all six word moments firing at the specified actions; the full game-local shell loop works (dialogue cards, quest strip with stamps, tap-to-re-speak, picture recap on resume); the celebration awards the Shadow Maker badge and the third star (replay-safe within the cap)
- [X] The save/resume contract holds in every direction: committed-action saves, picture-recap resume, newer-version guard, corrupt-fresh, failed-write DEV log, replay keeps badge + stars, parent reset clears stars only (documented), backup exclusion (documented)
- [X] No-fail and accessibility hold: wrong rail/detent/bell paths, escalation with critical waits, all named targets ≥96 CSS px at the 1024×768 reference, reduced-motion split, text-free game UI, no audio, no network
- [X] The four game docs with BR-SHADOW-* / TC-SHADOW-* and the science model exist; platform docs and README are updated; documentation and provenance audits pass; owner sign-off is requested
- [ ] The playtest ran with all success signals recorded and the proceed / iterate / revise decision documented (4 of 5 authorizes starting #1; the front-on fallback applied or the deviation recorded)
- [X] Zero scope drift: no Volcano Lab / Teach Cog behavior change, no contract or platform-schema change, no platform Story APIs, no other ideas built

---

## Architecture

> Sources: skill `.claude/skills/vite-phaser-minigame-platform/SKILL.md`.

### Solution Strategy

**Approach**: Mirror Volcano Lab's proven layering inside a new game folder. Pure domain modules (`projection`, `storyMachine`, `storySave`, `science`, `content/*`) hold every rule; the scene consumes them through one `storyKit` seam; the platform is reached exclusively through the frozen `GameHost` port (`src/platform/contract/types.ts:75-92`). The platform's own change surface is limited to the R11 hardcoded-two-game test/doc updates.

**Architecture Pattern**: **Hexagonal (Ports & Adapters) at the platform boundary + Layered inside the game folder.** The port is the frozen `GameHost`; the platform (storage, guide, narration, progress) is the adapter side a game never imports (`src/test/gameImportChecks.ts:36-50` enforces contract-only game imports). Inside the game: pure core (layer 1–2), scene layer (layer 3), module adapters (`index`/`manifest`/`sceneConfig`/`testAdapter`, layer 3). Codebase precedent: `src/games/volcano/logic.ts` + `scenes/stageKit.ts` (pure state, scene kit), `src/games/teach-cog/scenes/dragInput.ts` (scene input layer), contract header comment "games mount in isolation".

**Key Decisions**:
1. **Data-driven story machine** — `storyMachine.ts` is a pure, Phaser-free module of named beats + typed effects (`say`/`word`/`awardStar`/`save`) that `FestivalScene` consumes via `storyKit`. This is the rubric's Story Shell Seam contrast verbatim; the alternative (flow-in-scene callbacks) is pitfall CK-15.
2. **`storySave.ts` is the first game-state persistence module** — hand-rolled structural guard (zod is boundary-forbidden inside games), version guards as the skill's §"Game-local save & versioning" pins, `structuredClone` detaches on snapshot accessors (`.claude/rules/immutable-snapshots.md`).
3. **One `awardStar(3)` per completed mission** — volcano's per-stage star analogue; cap 3; replay clears `missionsDone`/placements only, badge + stars survive (volcano `logic.ts` replay discipline).
4. **Tinted puppet texture for shadows (D8)** — `setTint` dark or Tint fill mode (verify exact overload against the installed `phaser/types/phaser.d.ts`); scale display size by the projection factor through `artScale`. No silhouette SVGs.
5. **`index.ts` extends the volcano skeleton with window `error`/`unhandledrejection` listeners → `host.fail`, removed on unmount** (CK-19; the skill's mount-safety pattern).

**Trade-offs Accepted**:
- Game-local `motionPreference.ts` copy — a recorded deviation forced by D3 (contract frozen) + R15 (volcano behavior frozen); the contract seam may own it only when a future task opens the contract.
- No continuous drag (D7): three snap detents per rail on `DRAG_END`.
- A newer stored save render the run read-only (no saving) instead of migrating down.

### Architecture Decomposition

Pure = no Phaser, no platform imports beyond contract types. "Follow X" = copy the file's structure with this game's content.

| Component | File Path | Responsibilities | Reuses From |
|-----------|-----------|-----------------|-------------|
| Manifest | `src/games/shadow-puppet/manifest.ts` | Pure data: id `shadow-puppet`, bilingual title/blurb, accent, icon `/assets/games/shadow-puppet/icon.svg`, no stationArt (hub draws icon), `hostPup: 'cog'`, `version: 1`, exactly the six targetWordIds | Follow `src/games/volcano/manifest.ts` |
| Design surface | `src/games/shadow-puppet/designSurface.ts` | `FESTIVAL_WIDTH=1280`, `FESTIVAL_HEIGHT=720` (split: cutaway 0–760, audience 780–1280) | Follow `src/games/volcano/designSurface.ts` |
| Game module | `src/games/shadow-puppet/index.ts` | mount/unmount: single `active`, Phaser.Game, adapter bind, window error/unhandledrejection → `host.fail` while mounted (CK-19), unmount = cancelFlow → guide.cancelAll → narration.cancel → destroyPhaserGame | Extend `src/games/volcano/index.ts:29-60`; `destroyPhaserGame` (contract) |
| Scene config | `src/games/shadow-puppet/sceneConfig.ts` | `createFestivalGameConfig(parent, scene)` via `createSurfacePolicy(Phaser.Scale)` + `renderSurfaceSize` | Follow `src/games/volcano/sceneConfig.ts:27-44` |
| Test adapter | `src/games/shadow-puppet/testAdapter.ts` | `FestivalTestSnapshot` (JSON-safe: status, mission, beat, lamp, placed, detents, missionsDone, badgeEarned, quest stamps, activeStepIds, inShow), `loadingFestivalSnapshot()`, `bindGameTestAdapter` | Follow `src/games/volcano/testAdapter.ts:63-82` |
| Projection (pure) | `src/games/shadow-puppet/projection.ts` | Pinned geometry — lamp (200,360), screenX 720, detent x 360/460/600 → scales 3.25/2.0/1.3, rails y 320/360/400, per-puppet lane x offsets; `projectScale`, `projectShadowY`, `shadowRect` clamped inside the screen, `detentFor(x)`, `puppet.x === lamp.x` guard | New — no projection code exists |
| Science model (pure) | `src/games/shadow-puppet/science.ts` | BR-25 spine as data: phenomenon, causal chain, cited sources (Exploratorium / SciAm / NASA), simplifications, story-trigger vs science-model separation, size-rule direction (nearer lamp = bigger) | New — feeds the game docs + tests |
| Story machine (pure) | `src/games/shadow-puppet/storyMachine.ts` | `StoryState`, per-mission `Beat[]` tables with named beats + checkpoints + `critical` steps, `advance(state, event) => {state, effects}` with event guards (wrong rail/bell = no state change), `replay()`, `restoreState(save)`, `placementFor(puppet, rail)` predicate | Adapt `src/games/volcano/logic.ts` transition shape; beat/effect structure is new |
| Save & versioning (pure) | `src/games/shadow-puppet/storySave.ts` | `StorySave` v1 shape, hand-rolled structural guard, `parseStorySave`, `toSave`, `commit(storage, save)` (await; DEV-log + continue on failure), newer-v read-only run, corrupt → fresh, `structuredClone` snapshot detaches | New — mirrors platform `storage/migrations.ts` version-last discipline at game scale |
| Content modules | `src/games/shadow-puppet/content/{index,lines,steps,targets,words}.ts` | `lines.ts`: all bilingual narration lines + `WORD_MOMENTS` (M1 light/shadow; M2 puppet/block/screen; M3 stage); `steps.ts`: guide steps (tap/drag + `dragTo`; `critical` for lamp, first shadow, first size match, bell); `targets.ts`: `TARGET_RECTS` (lamp 160, stand 180, puppets 140, rack slots 160, detents 120, bell 160, quest strip 120, recap continue 160 design px); `words.ts`: stable ID literals only — **no WordEntry records** (CK-13) | Follow `src/games/volcano/content/*`; content lint globs this folder |
| Scene | `src/games/shadow-puppet/scenes/FestivalScene.ts` | preload → create once → `applySurfaceCamera` → kit → story loop; try/catch → `host.fail`; SHUTDOWN: reset kit, killAll tweens, removeAllEvents, dispose input; test bridge readers | Follow `src/games/volcano/scenes/VolcanoScene.ts:55-150` |
| Textures | `src/games/shadow-puppet/scenes/textures.ts` | One spec table for the 14 game SVGs; `loadFestivalTextures(scene, assetUrl)` via `renderSurfaceSize` | Follow `src/games/volcano/scenes/textures.ts:25-48` |
| Stage art | `src/games/shadow-puppet/scenes/art.ts` | createFestivalArt: cutaway, audience screen, lamp, three rails, rack, bell, lanterns, Cô Đèn portrait poses, M3 ghost outlines; created once in `create()` | New assembly; pattern per volcano `art.ts` |
| Shadow layer | `src/games/shadow-puppet/scenes/projectionShadows.ts` | Shadows = tinted puppet texture, display size = puppet × projection scale via `artScale`; lane offsets; updates on committed placement/detent; screen bounds; reduced motion kills sway only | Contract `artScale`; skill §"Silhouette rendering" |
| Drag + snap | `src/games/shadow-puppet/scenes/dragControls.ts` | Scene-level DRAG_START/DRAG/DRAG_END installed once, disposed on teardown; one active object, bringToTop, texture-px hit areas; DRAG_END: home-rail → snap tween to nearest detent; wrong rail → wobble + return + guide re-prompt; `dragTo` guard | Adapt `src/games/teach-cog/scenes/dragInput.ts:42-105` |
| Prompt controller | `src/games/shadow-puppet/scenes/promptController.ts` | prompt() wrapping, viewport rects via `gameRectToViewport`, completeStep, activeStepIds; critical flags from step content | Follow `src/games/volcano/scenes/promptController.ts` |
| Story kit (scene seam) | `src/games/shadow-puppet/scenes/storyKit.ts` | The one scene-facing seam: holds pure state, `apply(event)` dispatches typed effects (say → guide.say; word → guide.word + cancel checks; awardStar → progress.awardStar(3); save → storySave.commit), reset/replay, viewportRect, completeStep | Follow `src/games/volcano/scenes/stageKit.ts:69-97`; effect dispatcher is the new rubric seam |
| Mission controllers | `src/games/shadow-puppet/scenes/missionStages.ts` | One controller per mission: step waits, drop → machine event, word moments, missionDone + stamp; M1 lamp-first rule (moon first → hangs, no shadow, lamp prompt remains) | Follow volcano stage files + `stepWait.ts` |
| Dialogue cards | `src/games/shadow-puppet/scenes/dialogueCards.ts` | Cô Đèn portrait pose + pictogram bubble; line spoken via `host.guide.say`; **renders no text**; short fades under reduced motion | New game-local UI (platform Dialogue API deferred) |
| Quest strip | `src/games/shadow-puppet/scenes/questStrip.ts` | Three picture goals + stamps; tap re-speaks the current goal line; viewport rect for E2E | New game-local UI |
| Celebration | `src/games/shadow-puppet/scenes/celebration.ts` | Bell → show → Cô Đèn thanks → badge → third star → replay prompt; sparkles off under reduced motion | `host.progress.awardStar` + `celebrate()`; new visuals |
| Resume recap | `src/games/shadow-puppet/scenes/resumeRecap.ts` | Three-picture recap with stamps + continue target (160); restores saved beat + placements via `restoreState` | New game-local UI |
| Motion preference | `src/games/shadow-puppet/scenes/motionPreference.ts` | Game-local media-query probe; failing probe → false, never blocks | Copy — recorded deviation (D3/R15) |
| Game unit tests | `projection/storyMachine/storySave/content/sceneConfig/sceneAudit/teardownAudit/motion`.test.ts in the game folder | Pin formula case tables, beats/effects, save guards, manifest purity, audits, teardown | Follow `src/games/volcano/*.test.ts` set |
| Lexicon topic | `src/platform/content/lexicon/light.ts` | `LIGHT_WORDS`: six `WordEntry` records, topic `light`, images `/assets/words/<id>.svg` | Follow `src/platform/content/lexicon/science.ts:9-16` |
| E2E support | `e2e/support/kidShadowPuppet.ts` | Story seed (all three enabled), canvas drag driving, story snapshot reads, target-rect measurement, reduced-motion emulation | Follow `e2e/support/kidVolcano.ts`; bridge signals only |
| E2E spec | `e2e/kid/shadowPuppet.spec.ts` | Three missions, word cards at moments, resume, replay badge+stars, no-fail paths, ≥96 CSS px targets, reduced motion | `e2e/support/kidFlow.ts` helpers as-is |

Interactions:

```
hub tap ─► mount(host) ─► FestivalScene ─► storyKit ─► storyMachine.advance(state, event)
                                                              │ effects
                             ┌────────────────────────────────┼───────────────────────────────┐
                             ▼                                ▼                               ▼
                      guide.say/word                   progress.awardStar               storySave.commit
                      (Word Garden)                    (third star on wall)             (game:shadow-puppet:story)
                             │
                  projectionShadows ─ tinted texture scaled via artScale ─ audience screen 780–1280
```

### Expected Changes

```
src/games/shadow-puppet/
├── manifest.ts · index.ts · sceneConfig.ts · designSurface.ts · testAdapter.ts   # NEW
├── projection.ts · storyMachine.ts · storySave.ts · science.ts · motionPreference (scenes) # NEW
├── content/{index,lines,steps,targets,words}.ts                                   # NEW
├── scenes/{FestivalScene,textures,art,projectionShadows,dragControls,
│          promptController,storyKit,missionStages,dialogueCards,questStrip,
│          celebration,resumeRecap,motionPreference}.ts                            # NEW
└── *.test.ts (projection/storyMachine/storySave/content/sceneConfig/
    sceneAudit/teardownAudit/motion)                                               # NEW
public/assets/games/shadow-puppet/ (14 SVGs incl. icon)                            # NEW
public/assets/words/{shadow,light,puppet,screen,block,stage}.svg                   # NEW
src/platform/content/lexicon/light.ts                                              # NEW
e2e/support/kidShadowPuppet.ts · e2e/kid/shadowPuppet.spec.ts                      # NEW
docs/game/shadow-puppet/{design,business-rules,use-cases,test-cases}.md            # NEW

src/platform/content/lexicon/index.ts                                              # UPDATE: append LIGHT_WORDS
src/platform/content/lexicon.test.ts                                               # UPDATE: 12→18 + 'light' group
src/platform/content/wordGardenCoverage.test.ts                                    # UPDATE: third manifest + wording
src/platform/content/assetProvenance.test.ts                                       # UPDATE: 12→18 word SVGs
src/platform/contentLint.integration.test.ts                                       # UPDATE: manifest + GameContent + wording
src/platform/buildOutput.test.ts                                                   # UPDATE: 3 lazy chunks + entry
src/platform/playSurfaceAudit.test.ts                                              # UPDATE: CAMERA_SCENE_FILES ×2 spots + wording
src/platform/centralization.test.ts                                                # UPDATE: light.ts owner + manifest loop
src/platform/architectureBoundary.test.ts                                          # UPDATE: folder + wording
src/test/documentationBoundaryChecks.ts                                            # UPDATE: rename →DOCUMENTED_GAME_SLUGS + slug + BR-SHADOW/TC-SHADOW scope
src/test/documentationDefinitionChecks.ts                                          # UPDATE: gameOwnershipViolations branch
src/test/gameImportChecks.ts                                                       # UPDATE: GAME_ID_LITERALS += 'shadow-puppet'
e2e/support/kidFlow.ts                                                             # UPDATE: story seed; LAUNCH_GAME_IDS stays the v1 pair
e2e/platform/extensions.spec.ts                                                    # UPDATE: pin 5 stationIds assertions to the v1 pair
assets-src/provenance.json                                                         # UPDATE: 20 in-house entries + sha256 refresh
README.md · docs/features/science-pups-platform/design.md (§3, §6.2, §10.1, §11 wording, §13)   # UPDATE
docs/features/science-pups-platform/test-cases.md                                  # UPDATE: game links
```

No deletions. No shell/hub/registry/contract edits (R1, R5, D3).

### Building Block View

```
┌────────────────────────── src/games/shadow-puppet ──────────────────────────┐
│  adapters:       manifest · index (GameModule) · sceneConfig · testAdapter  │
│  scene layer:    FestivalScene · storyKit · promptController · dragControls  │
│                  missionStages · dialogueCards · questStrip · celebration    │
│                  resumeRecap · textures · art · projectionShadows           │
│  pure core:      projection · storyMachine · storySave · science · content  │
└──────────────────────────────────┬───────────────────────────────────────────┘
                    imports ONLY phaser + own folder + contract
                         ┌─────────▼──────────────┐
                         │  platform contract     │  frozen (D3/R5)
                         │  GameHost · surface/   │
                         │  geometry helpers      │
                         └─────────┬──────────────┘
                  platform adapters: storage · guide · narration · progress · shell
```

Outputs: guide narration + word cards → Word Garden; stars → hub sticker wall; story save → IndexedDB `game:shadow-puppet:*`; celebration + replay loop.

### Runtime Scenarios

**Fresh M1 → first shadow**: hub → mount → no save → M1 intro (Cô Đèn worried, line via guide) → lamp drag (critical) → commit `lampPlaced` → `light` word moment + save → Mr. Moon drag to top rail → `shadow` word moment + first shadow + save → stamp 1 → M2.

**No-fail paths**: wrong rail → `wrongDrop` → machine unchanged → wobble + return + guide re-prompt. Any detent on the correct rail → allowed, its shadow size reflects the detent. Premature bell → wobble, size-match requirement stays active. Idle: ~6 s repeat → ~12 s ghost-hand (dragTo) → non-critical auto-advance with cheer; critical steps (lamp, first shadow, first size match, bell) wait.

**Resume → replay**: mount with saved v1 → recap with stamps + guide line → `restoreState` → exact beat + placements. Celebration end → replay prompt → `replay()` clears `missionsDone` + placements, keeps `badgeEarned` + stars. Parent reset clears stars only; platform JSON backup excludes `game:*` (documented — D5).

**State transitions (story machine)**:
```
ready ─lampPlaced─► m1-lamp ─moonPlaced─► m1-shadow ─► missonDone ─► m2-rack ─puppetPlaced×2─►
m2-three-shadows ─missionDone─► m3-detents ─sizeMatch×3─► m3-ready ─bellTapped─► show ─showFinished─►
complete ─replayPrompt─► ready         wrongDrop / bellTooSoon ──► (no state change; scene authors the wobble)
```

### Architecture Decisions

**ADR-1 — Story machine ownership: game-local, data-driven.** Status: Accepted. Context: D2 forbids a platform Story API; the rubric scores seam quality; CK-15 flags scene-coupled callbacks. Options: (1) scene-inlined flow callbacks; (2) pure beat/effect machine + scene consumer; (3) platform Story Director now. Decision: Option 2 — `storyMachine.ts` pure beats + typed effects, `storyKit.ts` dispatches to ports. Consequences: unit-testable without Phaser; a future platform Story Director can replay the same beats; scene stays a consumer.

**ADR-2 — Mission star cadence.** Status: Accepted. Context: "third star on the hub sticker wall" + cap 3; volcano precedent is per-stage stars. Decision: `progress.awardStar(3)` once per completed mission; replay-safe via `missionsDone` reset. Consequences: incremental reward feedback per mission; single star cap respected by the platform (`profileMutations.ts:137-144`).

**ADR-3 — Save guards live in `storySave.ts` (pure).** Status: Accepted. Context: HR-6/HR-7 guard behavior; `log-before-swallowing` and `immutable-snapshots` rules bind the module. Decision: hand-rolled structural validation (no zod — games are contract-only), `commit()` awaits, failures DEV-log then continue; newer `v` → read-only run; corrupt → fresh. Consequences: the scene never touches storage directly; every guard is unit-testable with a fake StorageApi.

**ADR-4 — extensions.spec.ts pins its lanes to the v1 pair.** Status: Accepted. Context: 5 `stationIds` assertions (`e2e/platform/extensions.spec.ts:50,69,78,94,112`) break when discovery includes the third game in the default seed. Decision: preserve the spec's intent (toggle/opt-out lanes) by seeding the v1 pair there, while the new kid spec enables all three via the story seed. Consequences: no behavioral weakening of the opt-out coverage; the "all games" case is covered by kidFlow's story seed.

**ADR-5 — First-boot seed sees the third game; existing profiles do not.** Status: Accepted (decision note; no code change). Context: the first-boot seed auto-enables all discovered IDs (`src/platform/storage/profileMutations.ts:97-115`), so a fresh profile gets `shadow-puppet` enabled, while profiles seeded before this task keep the v1 pair until the parent opts in. Decision: record and accept this asymmetry as intended post-v1 onboarding. Consequences: fresh installs show the third station immediately post-release (subject to the playtest gate D16); upgraded devices keep the v1 pair until the parent enables the game.

### Workflow Steps

**Note:** This historical workflow numbering predates decomposition; the dependency graph is unchanged, and review checkpoints are consolidated in the Phase Overview. Do not renumber these historical phases.

**Phase 1 — Content, science, lexicon.** Game docs ×4 (`BR-SHADOW-*` rules → `UC-SHADOW-*` Gherkin → `TC-SHADOW-*` with channels — trace matrix); `lexicon/light.ts` + `lexicon/index.ts` append + `lexicon.test.ts` 18; game `content/*`, `science.ts`, `projection.ts` + unit tests.
- Reuse: `SCIENCE_WORDS` structure (`science.ts:9-16`); `findDuplicateValues` via the lexicon index (never re-implement).
- Ordering risk: lexicon entries MUST exist before any manifest file is created, or discovery quarantines the game (`discovery.ts:53-59`).

**Phase 2 — Manifest, module, state.** `manifest.ts` (pure data, version 1), `designSurface.ts`, `sceneConfig.ts` + test, `index.ts` (with CK-19 window listeners), `testAdapter.ts`, `storyMachine.ts` + test, `storySave.ts` + test, `motionPreference.ts` + test.
- Reuse: volcano `index.ts:29-60` skeleton; `createSurfacePolicy`, `destroyPhaserGame` (contract); `logic.ts` transition discipline.

**Phase 3 — Scene & interaction.** All `scenes/*` files + scene/teardown/motion tests; update `playSurfaceAudit.test.ts` (both scene lists + wording), `gameImportChecks.ts`, `architectureBoundary.test.ts`, `centralization.test.ts`.
- Reuse: `dragInput.ts:42-105` (detent snap + wobble added at DRAG_END); volcano `promptController.ts`/`stepWait.ts`; contract `applySurfaceCamera`/`artScale`/`gameRectToViewport`.

**Phase 4 — Assets & provenance.** 20 SVGs + `assets-src/provenance.json` entries + `scripts/refresh-provenance.mjs` (sha256) in one change; `assetProvenance.test.ts` 12→18; `wordGardenCoverage.test.ts` third manifest + wording.
- Reuse: provenance tooling as-is (set-equality + sha256 audit).

**Phase 5 — Platform integration, docs, E2E.** `contentLint.integration.test.ts`, `buildOutput.test.ts` (chunk set 3), `documentationBoundaryChecks.ts` (rename + slug + `BR-SHADOW-\d+|TC-SHADOW-\d+` scope) + `documentationDefinitionChecks.ts` branch, `kidFlow.ts` story seed, `extensions.spec.ts` v1-pair pins, new `kidShadowPuppet.ts` + `shadowPuppet.spec.ts`, platform design §3/§6.2/§10.1/§13, platform test-cases links, README.
- Reuse: `bindGameTestAdapter` seam; `kidFlow.ts` word-card/bridge helpers; the existing failure-injection spec pattern.
- Ordering risk: the slug rename and the platform test-cases links must land in the same change as the four game docs (structure/definition checks).

**Phase 6 — Verification.** Full gate (`typecheck`, `lint`, `test`, `build`, `build:e2e`, `test:e2e`); can-fail proof (invert the projection formula → red → revert); child playtest sessions 1+2 with recorded signals; owner sign-off request.
- Reuse: None — gate commands are the project's named scripts; the playtest script is in the task.

### Game-internal module contracts

These contracts are game-internal seams only: HR-11 pins the projection module's formula, and the platform contract stays frozen per D3/R5.

**Projection (pure, `projection.ts`)** — pinned constants: lamp `(200, 360)`, screen `x = 720`, detents `x = 360/460/600` → scales `3.25/2.0/1.3`, rails `y = 320/360/400`, per-puppet lane x offsets (moon left, bird center, rabbit right).

```ts
projectScale(geometry: Geometry, puppetX: number): number   // (screen.x − lamp.x)/(puppet.x − lamp.x); guard puppet.x === lamp.x
projectShadowY(lampY: number, puppetY: number, scale: number): number  // lamp.y + (puppet.y − lamp.y) × scale
shadowRect(placement: Placement): ShadowRect                // clamped inside the screen; lane offset applied
detentFor(x: number): DetentId                              // nearest of near-lamp | middle | near-screen
```

**Story machine (pure, `storyMachine.ts`)**:

```ts
type StoryEvent = { type: 'lampPlaced' } | { type: 'puppetLeftRack'; puppet } | { type: 'puppetPlaced'; puppet; rail }
  | { type: 'detentChanged'; puppet; detent } | { type: 'bellTapped' } | { type: 'showFinished' }
  | { type: 'wrongDrop' } | { type: 'replayStart' };
type StoryEffect = { type: 'say'; lineId } | { type: 'word'; wordId } | { type: 'awardStar'; mission }
  | { type: 'save' } | { type: 'celebrate' };
advance(state: StoryState, event: StoryEvent): { state: StoryState; effects: StoryEffect[] }
// wrongDrop and premature bellTapped: state unchanged, no effects (scene authors the wobble + guide re-prompt)
```

**Save (pure, `storySave.ts`)** — under `game:shadow-puppet:*`, relative key `story` (no `:` in the key):

```ts
type StorySave = { v: 1; mission: 1|2|3; beat: string; lamp: 'floor'|'stand';
  placed: { moon?: RailId; bird?: RailId; rabbit?: RailId };
  detents: { moon?: DetentId; bird?: DetentId; rabbit?: DetentId };
  missionsDone: number[]; badgeEarned: boolean; updatedAt: number };
parseStorySave(value: unknown): StorySave | undefined   // narrow hand-rolled guard; corrupt → undefined → fresh
commit(storage: StorageApi, save: StorySave): Promise<void>  // await; failure → DEV warn `[shadow-puppet] save failed, continuing.`
// newer stored v → run without saving (DEV log, value intact); manifest.version === save.v asserted by a unit test
```

**E2E snapshot (`testAdapter.ts`)**: `{ status: 'loading'|'playing'|'complete', mission, beat, lamp, placed, detents, missionsDone, badgeEarned, stamps: number[], activeStepIds: string[], inShow: boolean }` — JSON-safe; exposed through the existing bridge via `bindGameTestAdapter`.

### Shared Ownership Map

Every shared concept has one owner. A consumer imports the owner's export; it never re-declares the concept, its constants, or its rules.

| Concept | Single owner | Consumers | Rule |
|---------|--------------|-----------|------|
| Six word IDs (`SHADOW_WORD_IDS`) | `src/games/shadow-puppet/content/words.ts` (step 03) | `manifest.ts` (05), `storyMachine.ts` (06), `testAdapter.ts` (11), E2E spec (14) | Import the IDs; never redeclare literals; no `WordEntry` records outside `lexicon/light.ts` (CK-13) |
| Shared lexicon word entries | `src/platform/content/lexicon/light.ts` (step 01) | `manifest.ts` target IDs, Word Garden | One `WORD_ENTRIES` source; append-only |
| Projection constants and formula | `src/games/shadow-puppet/projection.ts` (step 02) | `scenes/art.ts` and `scenes/projectionShadows.ts` (07), `dragRules.ts` (09), tests (15) | One formula and one constants table; no second geometry copy |
| Science spine data | `src/games/shadow-puppet/science.ts` (step 02) | `docs/game/shadow-puppet/design.md` (04), tests | Docs cite the same sources; no contradictory rule text |
| Target rectangles (`TARGET_RECTS`) | `src/games/shadow-puppet/content/targets.ts` (step 03) | `scenes/art.ts` (07), `scenes/promptController.ts` (09), UI modules (10), E2E target checks (14) | One size table; all hit areas derive from it |
| Story machine events, effects, state | `src/games/shadow-puppet/storyMachine.ts` (step 06) | `scenes/storyKit.ts` (09), `questState.ts` (10), `testAdapter.ts` (11) | Scene consumes the machine; no transition rules re-implemented in scene code |
| Save shape and version guards | `src/games/shadow-puppet/storySave.ts` (step 06) | `scenes/storyKit.ts` (09), tests | One parser/guard; scene never touches storage directly |
| Story kit seam | `src/games/shadow-puppet/scenes/storyKit.ts` (step 09) | `scenes/FestivalScene.ts` (11) | The only scene-facing seam; effects dispatched, not reimplemented |
| Drop/snap decisions | `src/games/shadow-puppet/dragRules.ts` (step 09) | `scenes/dragControls.ts` (09) | One wobble/snap decision implementation |
| Quest and recap derivation | `src/games/shadow-puppet/questState.ts` (step 10) | `scenes/questStrip.ts` and `scenes/resumeRecap.ts` (10), scene (11) | One stamps/recap derivation; the scene reads it |
| Mount failure routing | `src/games/shadow-puppet/mountGuard.ts` (step 11) | `src/games/shadow-puppet/index.ts` (11) | One listener/route implementation; `host.fail` only |
| Word-art provenance entries | `assets-src/provenance.json` — word section (step 01) | provenance test | Append-only; run `scripts/refresh-provenance.mjs` after edits |
| Game-art provenance entries | `assets-src/provenance.json` — game section (step 08) | provenance test | Same file, disjoint entries appended in step 08 (after step 01); never concurrent |
| Word-record owners assertion | `src/platform/centralization.test.ts` — owners array (step 01) | — | Preserve the `light.ts` entry when step 11 edits the manifest loop |
| Manifest target-ID loop assertion | `src/platform/centralization.test.ts` — manifest loop (step 11) | — | Disjoint from step 01's edit; preserve both |

No concept is unowned. The two split-file entries are append-only, disjoint, and sequential by phase order.

---

## Implementation Process

You MUST launch for each step a separate agent, instead of performing all steps yourself. And for each step marked as parallel, you MUST launch separate agents in parallel.

**CRITICAL:** For each agent you MUST:
1. Use the **Model** and **Agent** type specified in the step's sub-task file (e.g., `haiku`, `sonnet`, `tech-writer`)
2. Provide the path to THIS task file AND the path to that step's sub-task file
3. Require agent to implement exactly that step, not more, not less, not other steps

**CRITICAL:** Verification is done at PHASE level, not per step. When every step of a phase is complete, you MUST launch the code reviewer ONCE for that phase, at the **Reviewer model** named for that phase in the Phase Overview.

### Parallelization Overview

```
Phase 1 — foundation (dispatch {01, 02, 03, 04}; width 4)
Step 01-six-shared-words  Step 02-projection-science  Step 03-content-modules  Step 04-game-docs
[sonnet, sdd:developer]   [sonnet, sdd:developer]     [sonnet, sdd:developer]  [sonnet, sdd:developer]
(four parallel; disjoint file trees — 04 owns the two doc-audit checker files + platform test-cases links)
════════════════════════ end of Phase 1 (review: opus) ════════════════════════
      │  (manifest waits for the finished lexicon (01) AND content/words (03) —
      │   discovery quarantine ordering + SHADOW_WORD_IDS import)
      ▼
Phase 2 — state spine (dispatch 05 → 06; width 1)
Step 05-manifest-skeleton [sonnet, sdd:developer] (needs 01, 03)
      │
      ▼
Step 06-story-machine-save [sonnet, sdd:developer]
════════════════════════ end of Phase 2 (review: opus) ════════════════════════
      │
      ├────────────────────────────┐
      ▼                            ▼
Phase 3 — scene assembly (dispatch {07, 08} → {09, 10} → 11; peak width 2)
Step 07-stage-visuals          Step 08-game-art-assets
[sonnet, sdd:developer]        [sonnet, sdd:developer]
(parallel, width 2; 07 = code only — needs 02, 03, 05 · 08 = SVGs + provenance.json only, needs none)
      │                            │
      └──────────┬─────────────────┘
                 ▼
Step 09-interaction-layer        Step 10-story-ui-layer
[sonnet, sdd:developer]          [sonnet, sdd:developer]
(parallel, width 2; disjoint new files — 09 needs 02, 03, 06 · 10 needs 03, 06, 07)
                 │                  │
                 └────────┬─────────┘
                          ▼
Step 11-game-boot-integration [sonnet, sdd:developer]
(needs 05, 07, 09, 10; playability needs 08) — carries buildOutput 2→3
════════════════════════ end of Phase 3 (review: opus) ════════════════════════
      │
      ├──────────────────────────┬──────────────────────────┐
      ▼                          ▼                          ▼
Phase 4 — platform integration, verification & release (dispatch {12, 13, 14} → 15 → 16; peak width 3)
Step 12-platform-test-integration   Step 13-platform-docs-readme   Step 14-e2e-suite
[sonnet, sdd:developer]             [sonnet, sdd:tech-writer]     [sonnet, sdd:developer]
(src/** only)                       (docs/** + README.md only)    (e2e/** only)
      │                          │                          │
      └──────────────────────────┼──────────────────────────┘
                                 ▼
Step 15-full-gate-verification [sonnet, sdd:developer]
      │
      ▼
Step 16-playtest-record [sonnet, sdd:developer]
════════════════════════ end of Phase 4 (review: sonnet) ════════════════════════
```

| Step | Phase | Model | Agent | Depends on | Parallel with | Sub-Task File |
|------|-------|-------|-------|------------|---------------|---------------|
| `01-six-shared-words` [DONE] | Phase 1 | sonnet | sdd:developer | None | `02-projection-science`, `03-content-modules`, `04-game-docs` | `.specs/sub-tasks/implement-shadow-puppet-festival/01-six-shared-words.md` |
| `02-projection-science` [DONE] | Phase 1 | sonnet | sdd:developer | None | `01-six-shared-words`, `03-content-modules`, `04-game-docs` | `.specs/sub-tasks/implement-shadow-puppet-festival/02-projection-science.md` |
| `03-content-modules` [DONE] | Phase 1 | sonnet | sdd:developer | None | `01-six-shared-words`, `02-projection-science`, `04-game-docs` | `.specs/sub-tasks/implement-shadow-puppet-festival/03-content-modules.md` |
| `04-game-docs` [DONE] | Phase 1 | sonnet | sdd:developer | None | `01-six-shared-words`, `02-projection-science`, `03-content-modules` | `.specs/sub-tasks/implement-shadow-puppet-festival/04-game-docs.md` |
| `05-manifest-skeleton` [DONE] | Phase 2 | sonnet | sdd:developer | `01-six-shared-words`, `03-content-modules` | None | `.specs/sub-tasks/implement-shadow-puppet-festival/05-manifest-skeleton.md` |
| `06-story-machine-save` [DONE] | Phase 2 | sonnet | sdd:developer | `03-content-modules`, `05-manifest-skeleton` | None | `.specs/sub-tasks/implement-shadow-puppet-festival/06-story-machine-save.md` |
| `07-stage-visuals` [DONE] | Phase 3 | sonnet | sdd:developer | `02-projection-science`, `03-content-modules`, `05-manifest-skeleton` | `08-game-art-assets` | `.specs/sub-tasks/implement-shadow-puppet-festival/07-stage-visuals.md` |
| `08-game-art-assets` [DONE] | Phase 3 | sonnet | sdd:developer | None | `07-stage-visuals` | `.specs/sub-tasks/implement-shadow-puppet-festival/08-game-art-assets.md` |
| `09-interaction-layer` [DONE] | Phase 3 | sonnet | sdd:developer | `02-projection-science`, `03-content-modules`, `06-story-machine-save` | `10-story-ui-layer` | `.specs/sub-tasks/implement-shadow-puppet-festival/09-interaction-layer.md` |
| `10-story-ui-layer` [DONE] | Phase 3 | sonnet | sdd:developer | `03-content-modules`, `06-story-machine-save`, `07-stage-visuals` | `09-interaction-layer` | `.specs/sub-tasks/implement-shadow-puppet-festival/10-story-ui-layer.md` |
| `11-game-boot-integration` [DONE] | Phase 3 | sonnet | sdd:developer | `05-manifest-skeleton`, `07-stage-visuals`, `09-interaction-layer`, `10-story-ui-layer`, `08-game-art-assets` | None | `.specs/sub-tasks/implement-shadow-puppet-festival/11-game-boot-integration.md` |
| `12-platform-test-integration` [DONE] | Phase 4 | sonnet | sdd:developer | `03-content-modules`, `05-manifest-skeleton`, `11-game-boot-integration` | `13-platform-docs-readme`, `14-e2e-suite` | `.specs/sub-tasks/implement-shadow-puppet-festival/12-platform-test-integration.md` |
| `13-platform-docs-readme` [DONE] | Phase 4 | sonnet | sdd:tech-writer | `04-game-docs`, `11-game-boot-integration` | `12-platform-test-integration`, `14-e2e-suite` | `.specs/sub-tasks/implement-shadow-puppet-festival/13-platform-docs-readme.md` |
| `14-e2e-suite` [DONE] | Phase 4 | sonnet | sdd:developer | `11-game-boot-integration` | `12-platform-test-integration`, `13-platform-docs-readme` | `.specs/sub-tasks/implement-shadow-puppet-festival/14-e2e-suite.md` |
| `15-full-gate-verification` [DONE] | Phase 4 | sonnet | sdd:developer | `12-platform-test-integration`, `13-platform-docs-readme`, `14-e2e-suite` | None | `.specs/sub-tasks/implement-shadow-puppet-festival/15-full-gate-verification.md` |
| `16-playtest-record` | Phase 4 | sonnet | sdd:developer | `15-full-gate-verification` | None | `.specs/sub-tasks/implement-shadow-puppet-festival/16-playtest-record.md` |

**Scheduling note:** Phase 1 dispatches all four steps together (width 4). Phase 2 is sequential (05 → 06). Phase 3 dispatches `{07, 08}` (width 2), then `{09, 10}` (width 2), then 11. Phase 4 dispatches `{12, 13, 14}` (peak width 3), then 15, then 16. Cross-phase parallelism does not occur: a phase is the review checkpoint, and the next phase starts only after its predecessor is reviewed.

### Review Strategy

**Mode:** Guarded — risk score 7/10: a new shared kernel used across parallel lanes (+2), a persisted storage format with version compatibility (+2), 16 steps and ~32 new files (+1), strict quality gates (+1), and cross-cutting parallel lanes with overlapping domain concepts (+1).

**Command:** `sdd:implement-task .specs/tasks/todo/implement-shadow-puppet-festival.feature.md --max-iterations 1`

**Final review:** not needed in guarded mode — each consolidated phase runs `sdd:code-reviewer` at its Reviewer model, and the DoD verification phase runs automatically.

**Checkpoints:** 4 phase reviews — Phase 1 `opus`, Phase 2 `opus`, Phase 3 `opus`, Phase 4 `sonnet`.

### Phase Overview

#### Phase 1: Words, Science, Content, Docs Foundation [REVIEWED]

Steps: `01-six-shared-words`, `02-projection-science`, `03-content-modules`, `04-game-docs`
Reviewer model: `opus`
Reviewer model rationale: the shared lexicon kernel and documentation-audit checkers feed every later phase — architecture-heavy.
Note: the four tracks run in parallel over disjoint file trees (01 owns `src/platform/content/**`; 02/03 own the new game folder's pure modules; 04 owns the doc checkers + platform test-cases links). Concurrent siblings may observe mid-edit repo states — each step's own targeted test runs and deliverables are authoritative, and the full green gate lands at step 15.
Acceptance Criteria that should be fulfiled:
Checklist items:
- `HR-11` — Do unit tests pin the projection formula (scale/screenY mapping), the detent x values (360/460/600), rail heights (320/360/400), the 3.25/2.0/1.3 scales, monotonicity, screen bounds, lane offsets, and the `puppet.x === lamp.x` divide-by-zero guard?
- `HR-13` — Do the four game docs exist (`docs/game/shadow-puppet/design.md`, `business-rules.md`, `use-cases.md`, `test-cases.md`) with BR-SHADOW-* rules, Gherkin use cases, and TC-SHADOW-* cases — without redefining any platform BR/TC ID?

Rubrics:
- `Science Model Integrity (BR-25)`
- `Game Documentation Fidelity & Traceability`

#### Phase 2: State Spine (Manifest, Story Machine, Save) [REVIEWED]

Steps: `05-manifest-skeleton`, `06-story-machine-save`
Reviewer model: `opus`
Reviewer model rationale: the state machine plus the persisted save format and version guards are structural.
Acceptance Criteria that should be fulfiled:
Checklist items:
- `HR-3` — Is the manifest pure data (no side effects, no Phaser import, no throw at evaluation) with `id: shadow-puppet`, `version: 1`, exactly six target word IDs, `hostPup: 'cog'`, and a valid icon path, with no station art?
- `HR-4` — Are exactly the six words `shadow`, `light`, `puppet`, `screen`, `block`, `stage` the new shared-lexicon records, the manifest's `targetWordIds`, and the shipped word-card SVGs, with no duplicate IDs?
- `HR-7` — Do the save guards hold: a newer stored version is never overwritten (run without saving + DEV log + value intact); a corrupt value starts fresh and is overwritten on the next save; a failed write logs in DEV and play continues; a test asserts `manifest.version` equals the save `v`?

Rubrics:
- `Story Shell Seam Quality`

#### Phase 3: Scene Assembly & Game Boot

Steps: `07-stage-visuals`, `08-game-art-assets`, `09-interaction-layer`, `10-story-ui-layer`, `11-game-boot-integration`
Reviewer model: `opus`
Reviewer model rationale: shared scene seams (story kit, projection, drag rules) are consumed by the boot step and E2E — architecture-heavy.
Note: Phase 3 runs two parallel pairs (07‖08, then 09‖10) before the sequential boot step 11. Concurrent siblings may observe mid-edit repo states — each step's own tests and the playable milestone asserted by step 11 are authoritative, and the full green gate lands at step 15.
Acceptance Criteria that should be fulfiled:
Checklist items:
- `HR-2` — Does the diff contain zero changes to the platform contract (`GameHost` / `src/platform/contract/*`), and does the game render no text of its own — every narration and dialogue line flowing through the existing guide?
- `HR-6` — Is the save stored under key `story` in `game:shadow-puppet:*` with the exact shape `{ v: 1, mission, beat, lamp, placed, detents, missionsDone, badgeEarned, updatedAt }`, written and awaited after every committed action?
- `HR-8` — Does replay reset `missionsDone` and placements while keeping `badgeEarned` and stars; can a full replay after a parent star reset re-earn stars within the cap; and are "parent reset clears stars only" and "platform JSON backup excludes game state" documented?
- `HR-9` — Do wrong-rail drops wobble and return, wrong detents stay allowed with a different shadow, premature bell taps wobble, no timer exists, critical steps wait while non-critical steps auto-advance after the ghost-hand demo — with no dead ends?
- `HR-20` — Does the game-local shell deliver the full loop without platform help — dialogue cards, a three-picture quest strip with stamps whose tap re-speaks the current goal, the three-mission flow ending in the Big Fix, the celebration (show, thanks, Shadow Maker badge, third star, replay prompt), and a three-picture recap with stamps on resume?
- `CK-6` — Is the new code free of function/logic/concept duplication that already exists elsewhere?
- `CK-7` — Does the implementation honor existing code it should reuse (guide API, storage API, motion-preference pattern, bridge/seed helpers, shared surface policy) rather than reimplementing it?
- `CK-13` — Does any game-local module export word-entry records instead of referencing the shared lexicon IDs? (YES = problem)
- `CK-14` — Do any new unit tests import Phaser or scene classes instead of testing extracted pure modules? (YES = problem)
- `CK-15` — Is the story machine implemented as scene-coupled callbacks rather than a data-driven beat/effect structure the scene consumes? (YES = problem)
- `CK-16` — Are any intentionally swallowed errors caught without a DEV log (empty catch)? (YES = problem)
- `CK-19` — Does the game's mount path lack a try/catch routing failures through `host.fail` ("game is napping") with window `error`/`unhandledrejection` listeners while mounted? (YES = problem)

Rubrics:
- `Story Shell Seam Quality`
- `No-Fail & Accessibility Depth`
- `Code Quality & Convention Adherence`
- `Project Guidelines Alignment`

#### Phase 4: Platform Integration, Verification & Release Record
<!-- consolidated from Phase 4 + Phase 5 -->

Steps: `12-platform-test-integration`, `13-platform-docs-readme`, `14-e2e-suite`, `15-full-gate-verification`, `16-playtest-record`
Reviewer model: `sonnet`
Reviewer model rationale: platform test/docs/e2e integration plus the full-gate verification and release record — documentation, e2e, verification, and mechanical propagation with no new architecture.
Note: the three integration tracks (12/13/14) run in parallel over disjoint trees (`src/**`, `docs/**` + README, `e2e/**`); their in-phase test runs are informational while siblings are mid-edit. Step 15 is the authoritative full gate in dependency order; step 16 is human-dependent and records only observed playtest values.
Acceptance Criteria that should be fulfiled:
Checklist items:
- `HR-1` — Does the hub show a third station (above Cog, or the designed even-row fallback when the duplicate host is enabled alongside Teach Cog) that lazily mounts `shadow-puppet`, with zero edits to shell, hub, or registry code?
- `HR-5` — Do the word moments fire at the specified actions — M1 `light` at lamp-landing and `shadow` at the first shadow; M2 `puppet` when the first puppet leaves the rack, `block` when the rabbit enters the beam, `screen` when the bird's shadow lands; M3 `stage` when the show begins — and do completed cards land in the Word Garden as `found` exposures?
- `HR-10` — Are all named targets ≥96 CSS px at the 1024×768 reference (lamp 160, stand 180, puppets 140, rack slots 160, detents 120, bell 160, quest strip 120, recap continue 160), and does reduced motion disable lantern flicker, shadow sway, and celebration sparkles while keeping the functional shadow scaling?
- `HR-12` — Does the slice ship zero audio files, use no Web Audio, make no network calls, and include no in-game rendered text?
- `HR-14` — Does the game design doc carry the Goal → Story → Mission chain, the science model, and the word-moment table; are platform design §3 (v1 scope note), §6.2 (12→18 word count), §10.1 (Story Adventure prototype subsection), §13 (link), platform test-cases game links, and the README post-v1 note + game link updated — linking to, not restating, game detail?
- `HR-16` — Are the hardcoded two-game assumptions updated — lexicon test 12→18, contentLint covers the new manifest and `GameContent` with updated wording, buildOutput expects 3 lazy chunks, playSurfaceAudit includes the new scene with updated wording, documentationBoundaryChecks adds the slug — with no stale "both games" wording anywhere?
- `HR-18` — Is the diff free of Volcano Lab / Teach Cog behavior changes, other catalogue ideas, contract changes, platform Story APIs, platform schema changes, and release/deploy changes; is shadow-puppet absent from `LAUNCH_GAME_IDS` (post-v1); and does kidFlow keep `LAUNCH_GAME_IDS` as the v1 pair while a story seed enables `['volcano', 'teach-cog', 'shadow-puppet']`?
- `CK-17` — Does any test, doc, or README passage still assert stale two-game wording ("both games", 12 words, 2 chunks, two play surfaces) where the third game now counts? (YES = problem)
- `CK-18` — Do the new E2E specs rely on fixed sleeps or fragile selectors instead of the existing bridge signals? (YES = problem)
- `CK-8` — Were meaningful, small, scope-appropriate improvements made to touched code (renames, dead-code removal, wording fixes) without expanding scope beyond R11's list?
- `CK-1` — Does `npm run typecheck` pass with zero errors once the task is complete?
- `CK-2` — Does `npm run lint` pass with zero errors or warnings (oxlint `--deny-warnings`)?
- `CK-3` — Does `npm test` run to completion with zero failing tests (unit, integration, and static audits)?
- `CK-4` — Does `npm run build` pass (typecheck + production bundle)?
- `CK-5` — Do the E2E build and suite pass (`npm run build:e2e` + `npm run test:e2e`, including the new kid spec) on all viewport projects?
- `CK-9` — Does every test type selected in the Test Strategy (unit / integration / e2e) have at least one corresponding test in the implementation?
- `CK-10` — Does every row of the Test Matrix (every main, edge, and error case across the selected types) have a corresponding implemented test?
- `CK-11` — Does every testable checklist item resolve to at least one real, passing test (no orphans per the coverage map)?
- `CK-12` — Does every entry in the Test Cases to Cover list have an implemented test?
- `HR-15` — Are all 20 SVGs listed in `assets-src/provenance.json` with valid entries; does the provenance test pass; is no AI-generated asset shipped; and is owner sign-off requested?
- `HR-17` — Was the can-fail proof for the new tests performed (invert the projection formula or remove a line, observe red, then revert)?
- `HR-19` — Was the playtest run per the provided script (sessions 1 and 2), were all success signals recorded, was the proceed / iterate / revise decision documented, and was the front-on fallback applied (or the deviation recorded) if the split view failed?

Rubrics:
- `Test Realization & Case Quality`
- `Game Documentation Fidelity & Traceability`