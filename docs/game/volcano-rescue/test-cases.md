# Volcano Rescue — The Village Below — Test Cases

Maps to game rules: [business-rules.md](business-rules.md), game use cases: [use-cases.md](use-cases.md), and design: [design.md](design.md). Platform-wide cases live in [the platform test cases](../../features/science-pups-platform/test-cases.md). Every case carries its business rule, its use case, and its channel. An `automated` row names the suite that owns the assertion, and a row is automated only when that suite fails if the stated outcome regresses. When a planned outcome has a mechanical half and a visual or documentary half, the entry appears as an automated row plus a manual review row rather than one row claiming both.

## Unit and integration tests (Vitest)

| ID | Business rule | Use case | Scenario / expected | Channel |
|----|---------------|----------|---------------------|---------|
| TC-RESCUE-01 | BR-RESCUE-01 | UC-RESCUE-17 | The registry discovers the game from its own folder with a valid manifest (fourth discovered game, zero quarantined), and enabling it is a profile-only change with no shell, registry, or other-game edit | automated — `src/games/volcano-rescue/discovery.integration.test.ts` and `src/platform/registry/fixtureDiscovery.test.ts` |
| TC-RESCUE-03 | BR-RESCUE-02 | UC-RESCUE-01 | Chapter guard: chapter 2 opens only after the chapter-1 closing beat, and chapter 3 only after the assembled truck and the connected hose | automated — `src/games/volcano-rescue/storyMachine.test.ts` |
| TC-RESCUE-04 | BR-RESCUE-02 | UC-RESCUE-01 | Each chapter closing beat emits exactly one save effect carrying that chapter's checkpoint state | automated — `src/games/volcano-rescue/storyMachineRules.test.ts` |
| TC-RESCUE-05 | BR-RESCUE-03 | UC-RESCUE-08 | Zone progression: the cart ride unlocks the repair station, and the truck drive unlocks the lava front | automated — `src/games/volcano-rescue/zoneRules.test.ts` |
| TC-RESCUE-07 | BR-RESCUE-04 | UC-RESCUE-01 | Quest-goal derivation exposes three picture goals and stamps each only after its authored commit | automated — `src/games/volcano-rescue/questState.test.ts` |
| TC-RESCUE-08 | BR-RESCUE-05 | UC-RESCUE-04 | The 4×4 part/slot decision table snaps each part kind only to its matching slot and wobbles on every other slot (four rows) | automated — `src/games/volcano-rescue/assemblyRules.test.ts` |
| TC-RESCUE-09 | BR-RESCUE-05 | UC-RESCUE-04 | A wrong-part drop changes no state: the collected parts and the assembly progress are identical after the failed drop | automated — `src/games/volcano-rescue/assemblyRules.test.ts` |
| TC-RESCUE-11 | BR-RESCUE-06 | UC-RESCUE-01 | A spray with a full tank increments the round and empties the tank | automated — `src/games/volcano-rescue/bigFixRules.test.ts` |
| TC-RESCUE-12 | BR-RESCUE-06 | UC-RESCUE-05 | Pump-refill BVA: four taps leave the tank empty, the fifth fills it, and a sixth leaves it full | automated — `src/games/volcano-rescue/bigFixRules.test.ts` |
| TC-RESCUE-13 | BR-RESCUE-06 | UC-RESCUE-05 | A round cannot advance while the tank is empty, and the flow stops only when the round equals 3 | automated — `src/games/volcano-rescue/bigFixRules.test.ts` |
| TC-RESCUE-14 | BR-RESCUE-06 | UC-RESCUE-14 | Per-round feedback flags: the lava darkens and steam appears on every round, and the rock barrier appears on the third | automated — `src/games/volcano-rescue/bigFixRules.test.ts` |
| TC-RESCUE-16 | BR-RESCUE-14 | UC-RESCUE-06 | The celebration sequence table authors the village party, the animals' return, the apology and replanting, the badge, and the sticker as beats gated behind the third round | automated — `src/games/volcano-rescue/storyMachineMissions.test.ts` |
| TC-RESCUE-17 | BR-RESCUE-12 | UC-RESCUE-03 | The badge and sticker effects fire exactly once per completion, and the earned rewards persist across reload | automated — `src/games/volcano-rescue/storyMachineMissions.test.ts` and `e2e/kid/volcanoRescue.spec.ts` |
| TC-RESCUE-19 | BR-RESCUE-07 | UC-RESCUE-10 | The word-moment table fires lava at the flow appearance, hose at the connection, pump at a pump cycle, wheel at the truck roll, steam at the first spray steam, and cool at the lava darkening | automated — `src/games/volcano-rescue/storyMachineMissions.test.ts` |
| TC-RESCUE-21 | BR-RESCUE-07 | UC-RESCUE-10 | Steam, hose, pump, wheel, and cool each resolve to exactly one shared WordEntry with a card picture, lava resolves to the existing entry, and no duplicate word ID exists | automated — `src/platform/content/lexicon.test.ts` |
| TC-RESCUE-22 | BR-RESCUE-07 | UC-RESCUE-10 | The five new entries append without reordering the existing entries (the find-it distractors are order-driven) | automated — `src/platform/content/lexicon.test.ts` |
| TC-RESCUE-23 | BR-RESCUE-08 | UC-RESCUE-02 | A committed action writes to the game namespace, and a simulated remount reads back the identical state | automated — `src/games/volcano-rescue/storySave.integration.test.ts` |
| TC-RESCUE-24 | BR-RESCUE-08 | UC-RESCUE-01 | A committed action writes exactly one awaited save and never one per tick | automated — `src/games/volcano-rescue/storySave.test.ts` |
| TC-RESCUE-25 | BR-RESCUE-10 | UC-RESCUE-02 | Mutating a returned snapshot never alters the stored state | automated — `src/games/volcano-rescue/storySave.test.ts` |
| TC-RESCUE-27 | BR-RESCUE-09 | UC-RESCUE-11 | A stored save with a newer version is left intact while the run continues without saving | automated — `src/games/volcano-rescue/storySave.integration.test.ts` |
| TC-RESCUE-28 | BR-RESCUE-09 | UC-RESCUE-11 | A failed write logs in development and resolves without throwing to the host | automated — `src/games/volcano-rescue/storySave.integration.test.ts` |
| TC-RESCUE-29 | BR-RESCUE-09 | UC-RESCUE-11 | A corrupt stored value starts a fresh run and is overwritten on the next save | automated — `src/games/volcano-rescue/storySave.test.ts` |
| TC-RESCUE-30 | BR-RESCUE-09 | UC-RESCUE-11 | `manifest.version` equals the save schema `v` | automated — `src/games/volcano-rescue/manifest.test.ts` |
| TC-RESCUE-31 | BR-RESCUE-12 | UC-RESCUE-03 | Replay clears the run state while keeping the badge, sticker, and stars, and a full replay awards at most three stars with one per chapter | automated — `src/games/volcano-rescue/storyMachineReplay.test.ts` |
| TC-RESCUE-33 | BR-RESCUE-20 | UC-RESCUE-14 | Content audit: no line or step text derives the eruption from the dynamite, and the eruption narration uses the woken wording | automated — `src/games/volcano-rescue/content.test.ts` |
| TC-RESCUE-34 | BR-RESCUE-20 | UC-RESCUE-14 | Docs reflection: the design doc contains the five BR-25 answers, the mapping table names every implemented interaction, and the hand-pump source is flagged for pre-release re-verification | automated — `src/games/volcano-rescue/docsReflection.test.ts` |
| TC-RESCUE-35 | BR-RESCUE-21 | UC-RESCUE-19 | No remote URL string exists in runtime data; citations live only in comments or docs | automated — `src/platform/networkAudit.test.ts` |
| TC-RESCUE-36 | BR-RESCUE-15 | UC-RESCUE-18 | The lava advance clamps at the fixed safe line for an arbitrarily long idle | automated — `src/games/volcano-rescue/bigFixRules.test.ts` |
| TC-RESCUE-37 | BR-RESCUE-15 | UC-RESCUE-09 | A fall returns the child to the last safe spot with no state loss | automated — `src/games/volcano-rescue/movementRules.test.ts` |
| TC-RESCUE-38 | BR-RESCUE-15 | UC-RESCUE-18 | The spray auto-aims at the lava front so no precision is required | automated — `src/games/volcano-rescue/bigFixRules.test.ts` |
| TC-RESCUE-39 | BR-RESCUE-15 | UC-RESCUE-18 | Static audit: no timer exists anywhere in the game modules | automated — `src/games/volcano-rescue/sceneAudit.test.ts` |
| TC-RESCUE-40 | BR-RESCUE-17 | UC-RESCUE-15 | The target-rect table keeps the move pads at 140, the context button at 120, the pump at 120, and the tool cards at 112 design units | automated — `src/games/volcano-rescue/content.test.ts` |
| TC-RESCUE-42 | BR-RESCUE-18 | UC-RESCUE-12 | The reduced-motion probe is read once per mount, and a failing probe returns false without blocking play | automated — `src/platform/contract/motionPreference.test.ts` |
| TC-RESCUE-44 | BR-RESCUE-19 | UC-RESCUE-13 | Static audit: the game renders no text nodes, every line has non-empty display and mother text, and every word ID resolves in the shared lexicon | automated — `src/games/volcano-rescue/sceneAudit.test.ts` and `src/games/volcano-rescue/content.test.ts` |
| TC-RESCUE-46 | BR-RESCUE-21 | UC-RESCUE-19 | Static audits: no audio file ships, no runtime network call exists, no remote URL string exists in runtime data, and the zone motifs are Web Audio-synthesized | automated — `src/games/volcano-rescue/sceneAudit.test.ts` and `src/games/volcano-rescue/scenes/zoneMusic.test.ts` |
| TC-RESCUE-47 | BR-RESCUE-24 | UC-RESCUE-20 | The four artifacts exist in the game docs folder with game-local BR, UC, and TC IDs | automated — `src/platform/documentationStructure.test.ts` |
| TC-RESCUE-48 | BR-RESCUE-24 | UC-RESCUE-20 | Traceability audit: every test-case row resolves to an in-folder business rule and use case | automated — `src/platform/documentationTraceLinkage.test.ts` |
| TC-RESCUE-49 | BR-RESCUE-24 | UC-RESCUE-20 | No durable artifact references a working-task path | automated — `src/games/volcano-rescue/docsReflection.test.ts` |
| TC-RESCUE-50 | BR-RESCUE-01 | UC-RESCUE-21 | The enumeration audits include the fourth game: documented slugs, architecture-boundary folders, content-lint surface, build-output bundled-game set, play-surface audit, lexicon counts, story seed, and game-ID literals | automated — `src/platform/documentationStructure.test.ts`, `src/platform/architectureBoundary.test.ts`, `src/platform/contentLint.integration.test.ts`, `src/platform/buildOutput.test.ts`, `src/platform/playSurfaceAudit.test.ts`, `src/platform/content/wordGardenCoverage.test.ts`, and `src/test/playwrightLanes.test.ts` |
| TC-RESCUE-51 | BR-RESCUE-01 | UC-RESCUE-21 | Registry fixture discovery yields exactly four shipped games with zero quarantined | automated — `src/platform/registry/fixtureDiscovery.test.ts` |
| TC-RESCUE-52 | BR-RESCUE-01 | UC-RESCUE-21 | Four to six enabled games use the fallback station row with 96 px+ targets and no overlap (the fourth game's even-row layout) | automated — `src/hub/HubStationLayout.test.ts` |
| TC-RESCUE-53 | BR-RESCUE-01 | UC-RESCUE-21 | The game imports only the platform contract and its own folder; the architecture-boundary audit is green | automated — `src/platform/architectureBoundary.test.ts` |
| TC-RESCUE-54 | BR-RESCUE-22 | UC-RESCUE-22 | Static audit: game code chooses no random source, and effects draw from pre-created pools only | automated — `src/games/volcano-rescue/sceneAudit.test.ts` |
| TC-RESCUE-55 | BR-RESCUE-16 | UC-RESCUE-09 | The movement reducer advances on hold-pad and tap-ground events with fake timers and stops on release | automated — `src/games/volcano-rescue/movementRules.test.ts` |
| TC-RESCUE-56 | BR-RESCUE-16 | UC-RESCUE-09 | Auto-jump at a ledge fires the jump without a jump command | automated — `src/games/volcano-rescue/movementRules.test.ts` |
| TC-RESCUE-57 | BR-RESCUE-16 | UC-RESCUE-09 | No analog-stick dead zone exists: a pad press advances the full pad path without a centre-position hold | automated — `src/games/volcano-rescue/movementRules.test.ts` |
| TC-RESCUE-58 | BR-RESCUE-20 | UC-RESCUE-14 | Docs reflection: the design names the re-verified 2026-12-07 source set and marks the hand-pump source for re-verification before release | automated — `src/games/volcano-rescue/docsReflection.test.ts` |
| TC-RESCUE-59 | BR-RESCUE-15 | UC-RESCUE-07 | The demo-gate decision table never auto-advances a critical step, and a non-critical step auto-advances only after the ghost-hand demonstration | automated — `src/platform/contract/storyDemoGate.test.ts` |
| TC-RESCUE-61 | BR-RESCUE-23 | UC-RESCUE-21 | Provenance audit: every new shipped asset has an origin, author or tool, license, date, checksum, and retained-source entry, and the refreshed-hash manifest is green | automated — `src/platform/content/assetProvenance.test.ts` |

| TC-RESCUE-71 | BR-RESCUE-19 | UC-RESCUE-24 | A line's dialogue card hides when that line ends (also when the voice line fails), and a superseded line never hides a newer line's card | automated — `src/platform/contract/storyPorts.test.ts`, `src/games/volcano-rescue/scenes/storyPorts.test.ts`, `src/games/volcano-rescue/scenes/storyApplyQueue.test.ts`, and `src/games/volcano-rescue/sceneAudit.test.ts` |
| TC-RESCUE-72 | BR-RESCUE-03 | UC-RESCUE-23 | Beat-gated stage props: no cart during the crossing; the wrench only at ch2-wrench; the hose from ch2-hose; the pump dial from ch2-pump-test; the bench only from ch2-assembly | automated — `src/games/volcano-rescue/scenes/zoneVisibility.test.ts` |
| TC-RESCUE-73 | BR-RESCUE-16 | UC-RESCUE-23 | The walker's feet and the tap band share the backdrop ground line at y=560, and the cart's fitted art sits on the foreground road below the rooftops | automated — `src/games/volcano-rescue/scenes/movementView.test.ts` and `src/games/volcano-rescue/scenes/sceneLayout.test.ts` |
| TC-RESCUE-74 | BR-RESCUE-15 | UC-RESCUE-23 | The Big Fix HUD anchors at the lava leading edge (800,430), the spray stays hidden until spraying, and aim/spray/pump input outside the lava front cannot show HUD feedback | automated — `src/games/volcano-rescue/scenes/bigFix.test.ts`, `src/games/volcano-rescue/scenes/bigFixHud.test.ts`, and `src/games/volcano-rescue/scenes/bigFixMount.test.ts` |

## End-to-end tests (Playwright)

| ID | Business rule | Use case | Scenario / expected | Channel |
|----|---------------|----------|---------------------|---------|
| TC-RESCUE-02 | BR-RESCUE-01 | UC-RESCUE-17 | The story seed enables the game and the station launches from the hub | automated — `e2e/kid/volcanoRescue.spec.ts` |
| TC-RESCUE-06 | BR-RESCUE-03 | UC-RESCUE-08 | The full playthrough passes through the village, repair station, and lava front with the cart ride and truck drive in order | automated — `e2e/kid/volcanoRescue.spec.ts` |
| TC-RESCUE-10 | BR-RESCUE-05 | UC-RESCUE-04 | A wrong-part drop leaves no dead end, and the guided playthrough still completes | automated — `e2e/kid/volcanoRescue.spec.ts` |
| TC-RESCUE-15 | BR-RESCUE-06 | UC-RESCUE-06 | The big-fix playthrough reaches the celebration only after three sprayed rounds | automated — `e2e/kid/volcanoRescue.spec.ts` |
| TC-RESCUE-18 | BR-RESCUE-14 | UC-RESCUE-06 | After the third spray round the celebration runs its authored beats in order as reported by the story adapter, the Village Hero badge is recorded in the story save, and every found rescue word appears in the Word Garden | automated — `e2e/kid/volcanoRescue.spec.ts` |
| TC-RESCUE-20 | BR-RESCUE-07 | UC-RESCUE-10 | Each word card opens at its authored moment, and the answered find-it records exactly one found exposure in the profile | automated — `e2e/kid/volcanoRescue.spec.ts` |
| TC-RESCUE-26 | BR-RESCUE-08 | UC-RESCUE-02 | Reload mid-story shows the three-picture recap with stamps, and continue restores the chapter, beat, parts, and round state | automated — `e2e/kid/volcanoRescue.spec.ts` |
| TC-RESCUE-32 | BR-RESCUE-12 | UC-RESCUE-03 | After the celebration, replay restarts at chapter 1 with the badge and three stars intact | automated — `e2e/kid/volcanoRescue.spec.ts` |
| TC-RESCUE-41 | BR-RESCUE-17 | UC-RESCUE-15 | Every named target resolves to at least 96 CSS px at the 1024×768 reference | automated — `e2e/kid/volcanoRescueUsability.spec.ts` |
| TC-RESCUE-43 | BR-RESCUE-18 | UC-RESCUE-12 | With reduced motion emulated, the rumble and steam decorations are absent while the functional lava darkening still plays | automated — `e2e/kid/volcanoRescueUsability.spec.ts` |
| TC-RESCUE-45 | BR-RESCUE-19 | UC-RESCUE-13 | Dialogue lines are spoken through the guide, and the replay bubble is available during a story line | automated — `e2e/kid/volcanoRescueUsability.spec.ts` |
| TC-RESCUE-60 | BR-RESCUE-15 | UC-RESCUE-07 | A guided playthrough completes with no dead end: when the child is idle at a critical step, the guide repeats a shorter line and demonstrates, and the step stays available | automated — `e2e/kid/volcanoRescueUsability.spec.ts` |

## Manual checks

| ID | Business rule | Use case | Scenario / expected | Channel |
|----|---------------|----------|---------------------|---------|
| TC-RESCUE-62 | BR-RESCUE-24 | UC-RESCUE-20 | Channel audit: every automated row names a test that fails when the stated outcome regresses, and no row claims an outcome that only a device run could show | manual |
| TC-RESCUE-63 | BR-RESCUE-01 | UC-RESCUE-21 | The accepted four-game hub-layout decision is recorded in the platform design and linked from the platform test inventory | manual |
| TC-RESCUE-64 | BR-RESCUE-19 | UC-RESCUE-13 | Owner or child play: the story is completable from voice, pictures, and glow with no reading | manual |
| TC-RESCUE-65 | BR-RESCUE-14 | UC-RESCUE-06 | Celebration review: the party, the animals' return, the apology and replanting, the badge, and the sticker read as authored, with no beat missing or out of order | manual |
| TC-RESCUE-66 | BR-RESCUE-18 | UC-RESCUE-12 | Reduced-motion review: the still glow and soft fade read as deliberate, and the functional darkening stays legible | manual |
| TC-RESCUE-67 | BR-RESCUE-21 | UC-RESCUE-19 | Tone check: the three zone motifs are synthesized, distinct, and quiet, and silence never shows a visible error | manual |
| TC-RESCUE-68 | BR-RESCUE-20 | UC-RESCUE-14 | Mother-language science review: the spoken narration says the mountain was woken, never that the dynamite made it erupt | manual |
| TC-RESCUE-69 | BR-RESCUE-11 | UC-RESCUE-02 | Recap-gate review: no recap picture is visible on a fresh run, the three pictures are visible while the recap waits, and they hide after continue | manual |
| TC-RESCUE-70 | BR-RESCUE-13 | UC-RESCUE-16 | Parent reset: the hub stars clear while the story save, badge, and sticker remain; a JSON backup restores stars and words but not the game state | manual |
| TC-RESCUE-75 | BR-RESCUE-03 | UC-RESCUE-23 | Three-zone visual review: village crossing (card gone after its line, no cart over the roofs), repair trail/assembly (one prop set at a time, feet on the ground), lava spray (reticle and water splash on the lava leading edge, the shipped hand-pump art on its target, no stray box) | manual |
