# Shadow Puppet Festival — Test Cases

Maps to game rules: [business-rules.md](business-rules.md), game use cases: [use-cases.md](use-cases.md), and design: [design.md](design.md). Platform-wide cases live in [the platform test cases](../../features/science-pups-platform/test-cases.md). Every case below carries its business rule, its use case, and its channel; automated cases live in the game folder and the E2E suite, and manual cases are recorded in the [playtest record](design.md#playtest-record).

## Unit and static tests (Vitest)

| ID | Business rule | Use case | Scenario / expected | Channel |
|----|---------------|----------|---------------------|---------|
| TC-SHADOW-01 | BR-SHADOW-01 | UC-SHADOW-09 | Table-driven projection: each detent x 360 / 460 / 600 yields scale 3.25 / 2.0 / 1.3 through `(screen.x − lamp.x) / (puppet.x − lamp.x)`, and each rail y 320 / 360 / 400 maps to a screenY inside the screen | automated |
| TC-SHADOW-02 | BR-SHADOW-01 | UC-SHADOW-09 | Projection bounds: scales increase as a puppet nears the lamp; every allowed placement stays inside the screen; lane offsets put Mr. Moon left, Bé Sẻ center, Bé Thỏ right; `puppet.x === lamp.x` is guarded | automated |
| TC-SHADOW-03 | BR-SHADOW-05 | UC-SHADOW-01 | Story machine, mission 1: `light` fires when the lamp lands on the stand and `shadow` at the first shadow, in both lamp-first and moon-first order | automated |
| TC-SHADOW-04 | BR-SHADOW-05 | UC-SHADOW-01 | Story machine, missions 2 and 3: `puppet` at the first rack exit, `block` when the rabbit enters the beam, `screen` when the bird's shadow lands, `stage` when the show begins | automated |
| TC-SHADOW-05 | BR-SHADOW-06 | UC-SHADOW-01 | Every committed action emits exactly one `save` effect with the v1 shape, and the write is awaited once per commit | automated |
| TC-SHADOW-06 | BR-SHADOW-07 | UC-SHADOW-14 | A stored `v` newer than the running version: the run continues without saving, logs in development, and leaves the stored value intact | automated |
| TC-SHADOW-07 | BR-SHADOW-07 | UC-SHADOW-14 | A corrupt stored value starts a fresh run and is overwritten on the next save; a failed write logs in development and does not throw to the host | automated |
| TC-SHADOW-08 | BR-SHADOW-07 | UC-SHADOW-14 | `manifest.version` equals the save `v`, and `parseStorySave` round-trips every v1 field | automated |
| TC-SHADOW-09 | BR-SHADOW-08 | UC-SHADOW-07 | Replay clears `missionsDone` and placements while keeping `badgeEarned` and stars; a full replay after a parent star reset re-earns at most three star awards | automated |
| TC-SHADOW-10 | BR-SHADOW-02 | UC-SHADOW-01 | Mission guards: mission 3 starts only after mission 2, the bell is accepted only after three size matches, and a moon-first mission 1 keeps the lamp prompt active | automated |
| TC-SHADOW-11 | BR-SHADOW-10 | UC-SHADOW-03 | A wrong-rail drop changes no state and authors the wobble-and-return beat with a guide re-prompt | automated |
| TC-SHADOW-12 | BR-SHADOW-10 | UC-SHADOW-04 | Any detent on the home rail is accepted with no error state and yields its own shadow size | automated |
| TC-SHADOW-13 | BR-SHADOW-10 | UC-SHADOW-05 | A premature bell tap changes no state and keeps the size-match requirement active | automated |
| TC-SHADOW-14 | BR-SHADOW-10 | UC-SHADOW-06 | With a fake scheduler: about 6 s repeats and pulses, about 12 s shows the ghost hand, non-critical steps auto-advance with a cheer, and critical steps wait indefinitely | automated |
| TC-SHADOW-15 | BR-SHADOW-03 | UC-SHADOW-10 | Static audit: the game source renders no text nodes, and every spoken line goes through the guide | automated |
| TC-SHADOW-16 | BR-SHADOW-13 | UC-SHADOW-12 | Static audit: no Web Audio is reachable from the game and no audio file is referenced or shipped | automated |
| TC-SHADOW-17 | BR-SHADOW-04 | UC-SHADOW-10 | Quest state derivation: three picture goals, stamp 1 after the first mission commit, stamps 2 and 3 after the later commits, and the recap lists the same stamps | automated |
| TC-SHADOW-18 | BR-SHADOW-05 | UC-SHADOW-01 | Content lint accepts the six-word `GameContent`, and the manifest target IDs match the shared lexicon with no duplicates | automated |
| TC-SHADOW-19 | BR-SHADOW-12 | UC-SHADOW-11 | The reduced-motion probe is read once per mount; decorative layers branch on it while the shadow scale function is unchanged, and a failing probe returns false | automated |
| TC-SHADOW-20 | BR-SHADOW-11 | UC-SHADOW-13 | `TARGET_RECTS` keeps lamp 160, stand 180, puppets 140, rack slots 160, detents 120, bell 160, quest strip 120, and recap continue 160 design units | automated |
| TC-SHADOW-21 | BR-SHADOW-01 | UC-SHADOW-01 | Scene wiring (fake-sprite unit test): `applyProjectionToSprite` positions each puppet shadow at the pure `shadowRect` centre and sets its scale through `artScale` for every puppet × rail × detent placement — `positions the <puppet> shadow at the pure shadowRect centre for <rail>/<detent>` (27 cases) and `scales the <puppet> shadow through artScale for <rail>/<detent>` (27 cases) — so the size rule is wired, not painted | automated — `src/games/shadow-puppet/scenes/projectionShadows.test.ts` |
| TC-SHADOW-38 | BR-SHADOW-13 | UC-SHADOW-12 | Static audit (the TC-SHADOW-16 audit): no Web Audio API and no Phaser loader audio call (`load.audio`, `load.audioSprite`) is reachable from the game sources, and no audio file ships under the game asset folder; the runtime voice-only observation is manual (TC-SHADOW-55) | automated |
| TC-SHADOW-41 | BR-SHADOW-16 | UC-SHADOW-17 | Paint order: `ART_DEPTH.ghostOutlines` is above `SHADOW_LAYER_DEPTH` and below the cutaway portraits, and `art.ts` wires the ghost sprites to `ART_DEPTH.ghostOutlines`; the gold-on-shadow legibility itself is manual (TC-SHADOW-57) | automated |
| TC-SHADOW-42 | BR-SHADOW-10 | UC-SHADOW-18 | `firstUnmatchedPuppet` returns the first placed off-target puppet in story order (moon, bird, rabbit) and ignores unplaced puppets; `bellTooSoonLineFor` selects the moon/bird/rabbit lines and falls back to `bellTooSoon` | automated |
| TC-SHADOW-45 | BR-SHADOW-17 | UC-SHADOW-18 | The three mission-3 size steps use the distinct `m3MoonSizePrompt` / `m3BirdSizePrompt` / `m3RabbitSizePrompt` lines, every new line has complete bilingual display/mother/repeat text, and `dialogueLooks` covers each new line with its puppet picture | automated |
| TC-SHADOW-58 | BR-SHADOW-03 | UC-SHADOW-10 | The dialogue card hides when its line settles, and a superseded line never hides a newer line's card | automated — `src/platform/contract/storyPorts.test.ts` and `src/games/shadow-puppet/sceneAudit.test.ts` |

## End-to-end tests (Playwright)

| ID | Business rule | Use case | Scenario / expected | Channel |
|----|---------------|----------|---------------------|---------|
| TC-SHADOW-30 | BR-SHADOW-02 | UC-SHADOW-01 | Full run: mission 1 lamp + moon, mission 2 rabbit + bird, mission 3 three detents + bell; the celebration shows the badge and third star, then offers replay | automated |
| TC-SHADOW-31 | BR-SHADOW-05 | UC-SHADOW-01 | The six word cards open at their authored moments and each records a `heard` exposure; the five skipped cards close cleanly through the word-card helper, and the answered `light` find-it records exactly one `found` exposure, with no other card yielding `found` | automated |
| TC-SHADOW-32 | BR-SHADOW-06 | UC-SHADOW-02 | Reload after the mission-1 commit and resume: the three-picture recap with stamps appears, then the saved beat and placements are restored | automated |
| TC-SHADOW-33 | BR-SHADOW-08 | UC-SHADOW-07 | Replay after the celebration restarts at mission 1 while the badge and three stars remain | automated |
| TC-SHADOW-34 | BR-SHADOW-10 | UC-SHADOW-03 | Wrong-rail, wrong-detent, and premature-bell paths leave no dead ends, and a guided full playthrough completes | automated |
| TC-SHADOW-35 | BR-SHADOW-11 | UC-SHADOW-13 | Every named target resolves to a rect of at least 96 CSS px at the 1024×768 reference | automated |
| TC-SHADOW-36 | BR-SHADOW-12 | UC-SHADOW-11 | With reduced motion emulated, lantern flicker, shadow sway, and celebration sparkles are absent while sliding a puppet still changes the shadow size | automated |
| TC-SHADOW-37 | BR-SHADOW-03 | UC-SHADOW-10 | Dialogue lines are spoken through the guide with no rendered game text, and tapping the quest strip re-speaks the current goal; the portrait/pictogram visual itself is manual (TC-SHADOW-56) | automated |
| TC-SHADOW-39 | BR-SHADOW-14 | UC-SHADOW-15 | An off-centre press (80% right, 50% down) inside Bé Thỏ's visible picture starts the drag and commits the rabbit to the bottom rail | automated |
| TC-SHADOW-40 | BR-SHADOW-15 | UC-SHADOW-16 | No recap picture is visible on a fresh stage; the three pictures are visible while the resume recap is open and hidden after continue | automated |
| TC-SHADOW-43 | BR-SHADOW-10 | UC-SHADOW-18 | The matched moon knocked off its target while the rabbit step waits reopens `m3-moon-size` before the bell; a premature bell names the moon; the repair completes and the show starts | automated |
| TC-SHADOW-44 | BR-SHADOW-10 | UC-SHADOW-18 | A premature bell at the start of mission 3 names Mr. Moon and leaves the moon size step active | automated |

## Manual checks

| ID | Business rule | Use case | Scenario / expected | Channel |
|----|---------------|----------|---------------------|---------|
| TC-SHADOW-50 | BR-SHADOW-01 | UC-SHADOW-09 | Science review: the design's five BR-25 answers are present, its sources match the causal chain, and every size-rule sentence points nearer-the-lamp-bigger | manual |
| TC-SHADOW-51 | BR-SHADOW-01 | UC-SHADOW-09 | Playtest session 2: with a real lamp, screen, and toy, the child puts the toy between the light and the surface and moves it closer to the light to make a bigger shadow | manual |
| TC-SHADOW-52 | BR-SHADOW-02 | UC-SHADOW-01 | Playtest session 1: the child completes the three missions unaided in ≤12 min and retells at least two of lamp / puppet / screen / block / size | manual |
| TC-SHADOW-53 | BR-SHADOW-09 | UC-SHADOW-08 | Parent reset: the hub stars clear while the story save and badge remain; a JSON backup restores stars and words but not game state | manual |
| TC-SHADOW-54 | BR-SHADOW-10 | UC-SHADOW-06 | Observe the idle escalation live: about 6 s repeat and pulse, about 12 s ghost hand, non-critical auto-advance with a cheer, critical steps wait | manual |
| TC-SHADOW-55 | BR-SHADOW-13 | UC-SHADOW-12 | Tone check: voice only, no audio files, no sudden sounds; every line can be replayed through the guide | manual |
| TC-SHADOW-56 | BR-SHADOW-03 | UC-SHADOW-10 | Playtest session 1: Cô Đèn's portrait and pictogram bubble show the problem without reading, and the worried/happy pose and the bubble picture match the spoken line | manual |
| TC-SHADOW-57 | BR-SHADOW-16 | UC-SHADOW-17 | Playtest session 1: in mission 3, the three ghost targets read above the live shadows, including under a near-lamp shadow, and a matched target reads gold | manual |

## Related platform tests

These platform cases exercise the third game without adding game-scoped IDs: a broken extension tap shows the "game is napping" screen (TC-EXT-07), the offline reload covers the enabled games (TC-RES-03), the provenance audit covers the 14 game SVGs and 6 word SVGs (TC-ASSET-01), and the hub station with the duplicate-host fallback is covered with all three games enabled (TC-UI-02). The documentation audit reads the four game documents through the documented-game slug list.