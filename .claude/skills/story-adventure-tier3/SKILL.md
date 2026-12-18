---
name: Story Adventure Tier 3
description: Design and build Tier 3 Story Adventure mini-games (three chapters, three zones, NPC quest chain, assembly, Big Fix, celebration, six to eight target words, save/resume) on the Science Pups platform, following the reference blueprint and the verified volcano/lava-cooling science for game #1 Volcano Rescue.
topics: story-adventure, tier3-expedition, phaser, game-local-story-machine, side-scroll-movement, quest-scroll, assembly-bench, tool-belt, big-fix, save-resume, volcano, lava-cooling, br-25-science, science-pups
created: 2026-12-07
updated: 2026-12-07
---

# Story Adventure Tier 3

## Overview

Tier 3 ("Expedition", 10–15 min) is the flagship Story Adventure format of the Science Pups catalogue: three chapters in three zones with one named NPC quest chain, one multi-use tool, an assembly step, a three-step Big Fix, a celebration with badge, six to eight target words, and chapter save/resume. M2 builds the reference blueprint itself, game #1 Volcano Rescue: The Village Below; M3 (#11 The Village Without Rain) and 35 other catalogue entries share the same shape. Platform mechanics come from the companion skill `vite-phaser-minigame-platform` (stack, registry, story machine, save versioning) — do not duplicate them; this skill adds the Tier 3 shape, the new game systems, and the volcano science.

## Authoritative Documents (read these first)

| Doc (repo path) | What it gives |
|-----------------|---------------|
| `docs/features/game-ideas/design.md` §5, §6 | The Story Adventure model (tiers, chapter shape, control model, science contract, Goal→Story→Mission chain) and §6 = the full Volcano Rescue blueprint |
| `docs/features/game-ideas/ideas/01-earth-and-fire.md` (entry 1) | The catalogue entry version of the M2 story |
| `docs/features/science-pups-platform/milestones.md` | M2 scope (three chapters, three zones, NPC quest chain, assembly, Big Fix, celebration, 6–8 words, save/resume) and the gate (owner plays the build; child sessions optional) |
| `docs/features/science-pups-platform/business-rules.md` | BR-6 (pre-reader), BR-7 (no fail), BR-9 (original IP), BR-13 (6–8 words), BR-17 (namespaced storage), BR-25 (science) |
| `docs/game/shadow-puppet/design.md` | M1 story-adventure precedent: Goal→Story→Mission, science model, word moments, save/resume, accessibility, playtest record |
| `docs/game/volcano/design.md` | The gas-pressure eruption science model and the reusable volcano assets |
| `.claude/skills/vite-phaser-minigame-platform/SKILL.md` | Stack pins, registry, Phaser-in-React, game-local story machine + save versioning, testing, PWA, pitfalls |

## The Tier 3 Shape

| Chapter | Child experience | Science job | Interface |
|---------|------------------|-------------|-----------|
| 1. Meet and explore | Arrive somewhere new, meet a named friend, notice something is wrong | One "wow" interaction shows the phenomenon; one word moment | Side-scroll zone, NPC portrait, first quest card, one simple gesture |
| 2. Prepare and build | Travel to a second place, collect 3–5 items, assemble a tool, test it | The causal mechanism shown in a small safe test; 2–3 word moments | Collection trail, assembly bench, tool belt, portal/ride |
| 3. Apply and celebrate | Return, use the tool in three visible steps, watch the world change, be thanked | The full causal chain at child scale; the science IS the fix | Big Fix, celebration, badge, sticker, group photo |

Checklist (design doc §5.9): 3 chapters, 3 zones, 1 named NPC + 1–2 supporting, 1 tool with 3 uses, 2–3 retellable causal chains, 1 collection trail (3–5 items), 1 assembly, 1 Big Fix (3 visible steps), 1 optional discovery, 6–8 target words, 1 celebration + badge.

**Control model** (design §5.4): one-finger, no reading. Hold a large left/right pad OR tap a ground destination to auto-walk (no analog stick dead zone); auto-jump at ledges; one large context button (icon changes with target); drag the tool from the three-slot belt onto glowing targets (auto-snaps, a miss wobbles and returns); tap the companion for the in-world hint; no combat, no inventory management.

**Story delivery without reading** (§5.5): storybook panels (3–5 per chapter, one short voiced line each), NPC portraits with pictogram bubbles, the 3-slot quest scroll (stamp per goal, spoken "done"), environmental clues, and a celebration that names what the child did. Display language large, mother language small underneath.

### Goal → Story → Mission chain (§5.10, apply to every game)

Design in the order **Science → Goal → Story → Mission**; check in reverse. A Goal is a causal promise ("The child can show that lava is molten rock that flows downhill and cools into solid rock, and can use a hose and hand pump to carry water and protect a village"), not a topic label. The chain check (5 yeses): does the story collapse without the science? does each mission follow from the story? does each teach a piece of the goal? does the final mission require the WHOLE goal? can the child retell the chain in three sentences? If a step needs a sentence to explain, redesign the step, not the sentence.

## The Volcano Rescue Blueprint (M2 content digest)

**Story:** Làng Núi at the foot of Núi Lửa, festival day. Bác Chũi the mole miner's dynamite cracks the rock above a gas-rich magma pocket (STORY TRIGGER ONLY); a fissure opens; lava flows toward the village. An and Pip rescue the animals, assemble the scattered fire truck (wheels, hose, tank, pump), connect the hose to the water tower, and spray the lava front — hand-pumping when the tank empties. Three spray rounds: each darkens the lava, adds a steam plume, and builds rock; the third stops the flow. Ending: festival bread, animals return, Bác Chũi apologizes and replants the slope. Badge: **Village Hero**. Sticker: mountain flower. Vietnamese parent summary exists in the blueprint — reuse it.

**Chapters:** 1) The mountain wakes — walk the village, guide deer/rabbit across a fallen log, tap the mountain to feel the rumble; `lava` target, `hot` heard. 2) The broken fire truck — cart ride to the repair station, three-item trail (plus Bác Thợ Máy's wrench side quest for the sticker), drag four parts onto the truck blueprint, connect hose, fill tank, test pump; `hose`, `pump`, `wheel` targets. 3) The big spray — truck drives to the front, tap lava to aim, hold spray, hand-pump five taps when the tank empties, three rounds, celebration; `cool`, `steam` targets.

**Words (6):** `lava`, `steam`, `hose`, `pump`, `wheel`, `cool` — spoken at the moment of action. Reuse `volcano`, `hot`, `rock`, `water` as heard words only.

**Science model:** primary = effusive eruption + lava cooling; engineering (truck/pump) and water pressure are supporting mechanisms. The blueprint §6.3 mapping table (8 rows: rumble/vent → gas pressure visual; flow → gravity-driven lava; hose connection → continuous path; pump → pressure moves water; spray → water absorbs heat, surface cools and crusts; steam puffs → vaporization; darkening → solidification; rock barrier → crust diverts flow) is the interaction→cause record the design doc and `science.ts` must carry. Simplifications are named: eruption compressed to seconds; cooling accelerated and safe (real water-on-lava contact can be explosive — the child sprays from behind a rock wall and steam is stylized); the flow stops after three rounds (real lava keeps flowing); the truck is child-scale; no one is hurt.

## New Systems (none exist in the codebase yet)

- **Side-scroll movement** — the first game with a walking character. Movement state machine must be pure (unit-test with fake timers), no analog stick; auto-jump at ledges is a REQUIREMENT, not polish (motor risk, blueprint §10). Broad platforms; a fall bounces back to the path with a cheer.
- **Zones and transitions** — village → repair station → lava front, each with a distinct silhouette; travel is a story beat (cart ride, truck drive), not a loading screen or a Phaser scene switch (keep one scene with phased layers, per the existing motion/scene discipline). One Web Audio map-song motif per zone, synthesized (no audio files).
- **Assembly bench** — drag parts onto a blueprint with ghost outlines; wrong part wobbles and returns; right part snaps with a click. Table-driven targets (which part, which slot) in a pure module.
- **Tool belt** — three slots, auto-collect with a satisfying pop, drag-to-use with glowing targets. One tool, three uses (this blueprint: connect, fill, spray).
- **Big Fix** — three visible rounds with a replenish sub-loop (spray → tank empties → five pump taps → spray again). State per round; lava advances only to a fixed safe line (never reaches the village — peril mitigation is structural).
- **Storybook panels + chapter checkpoints** — panels open each chapter; save at each chapter start and after each Big Fix round; resume = three-picture recap with stamps + a guide line, not a text log.
- **Companion** — Pip follows, points, demonstrates; the in-world hint (tap Pip), never a blocker.

## Reuse Map (generalize, do not rewrite)

| From | Pattern to reuse |
|------|------------------|
| `src/games/shadow-puppet/science.ts` | BR-25 spine as pure DATA: causal chain with sourceIds, interaction→realCause mapping, simplifications (gameModel vs realWorld), storyTrigger separation. Literal-type directions make a backwards science rule fail to compile. |
| `storyMachine.ts` + `storyEffects.ts` + `storyBeats.ts` | Pure reducer `advance(state, event) => { state, effects }`; effects (`say`, `word`, `awardStar`, `save`, `celebrate`) dispatched by the scene; no-fail events return unchanged state. Add chapter/zone dimensions to the state shape. |
| `storySaveSchema.ts` + `storySave.ts` | Pinned `v` (= `manifest.version`), exact-key structural guard (sorted keys, no extras), detached copies, corrupt → fresh, newer stored `v` → run without saving; one awaited write per committed action. Checkpoints: chapter starts + Big Fix rounds. |
| `content/words.ts` | ID LITERALS ONLY; shared lexicon owns `WordEntry` records (centralization audit). import in `manifest.ts` so targets cannot drift. |
| `src/games/shadow-puppet/scenes/questPictures.ts` + `src/games/shadow-puppet/scenes/questStrip.ts`, `src/games/shadow-puppet/scenes/resumeRecap.ts`, `src/games/shadow-puppet/scenes/dialogueCards.ts`, `src/games/shadow-puppet/scenes/promptController.ts`; contract seams `storyDemoGate.ts`, `motionPreference.ts`, `gameMountGuard.ts` | Quest scroll with stamps, three-picture recap, portrait+pictogram dialogue (no rendered text), guide-step prompting with one-demo-at-a-time gate, reduced-motion read once per mount, mount-failure routing with a caller tag. |
| `src/games/volcano/scenes/motion.ts`, lava/steam/rock textures, `art.ts` | Authored fixed motion tables; lava river, fumarole/steam wisps, cooled-rock visuals. |
| `src/platform/contract/*` | `phaserSurface.ts` (surface policy, `frameHitRect` for hit areas sized in design px), `phaserLifecycle.ts` (destroy waiter), `geometry.ts`, `gameMountGuard.ts` (mount-failure routing), `storyDemoGate.ts` (one-demo-at-a-time), `motionPreference.ts` (reduced-motion probe). Per `reuse-existing-helpers`: a policy shared across future story games must route through the ONE contract seam or stay game-local — do not copy it per game. |

The existing skill's "Adding a Post-v1 Game" checklist lists the hardcoded two-game assumptions; Volcano Rescue is the FOURTH game (volcano, teach-cog, shadow-puppet, volcano-rescue), so extend the same checklist (documented slugs, architecture-boundary folders via `arrayContaining`, content lint, build-output lazy chunk set, play-surface audit scenes + wording, lexicon counts, `kidFlow.ts` story seed, `GAME_ID_LITERALS` decision) and add the hub-layout decision: the manifest `hostPup` placement applies only while every enabled game declares a distinct host and at most three are enabled — a fourth game (or a second Pip) falls back to the even station row; decide and record the intent.

## Volcano Science Sources (re-verified 2026-12-07)

This table is specific to game #1 (Volcano Rescue) and its phenomenon; each future game records its own phenomenon's sources in its own design doc and `science.ts` rather than inheriting these.

| Source | Supports |
|--------|----------|
| USGS FAQ "How Do Volcanoes Erupt?" — https://www.usgs.gov/faqs/how-do-volcanoes-erupt | Dissolved gas, pressure drop on ascent, viscous magma traps gas; magma less dense than rock rises |
| USGS VHP "About Volcanoes" — https://www.usgs.gov/programs/VHP/about-volcanoes | Magma = molten rock + crystals + dissolved gas; soda-bottle analogy: bubbles expand as pressure drops |
| USGS HVO Volcano Watch "How do lava flows cool and how long does it take?" — https://www.usgs.gov/observatories/hvo/news/volcano-watch-how-do-lava-flows-cool-and-how-long-does-it-take | A flow stops when cooling raises viscosity until it cannot move; the surface crust thickens |
| USGS OFR 97-724 "Lava Cooling" — https://pubs.usgs.gov/of/1997/of97-724/32html/lavacool.html | A solid crust develops on the surface and INSULATES the still-flowing interior |
| USGS HVO "Lava and seawater interactions: a hotbed of diverse research" — https://www.usgs.gov/news/volcano-watch-lava-and-seawater-interactions-a-hotbed-diverse-research | Water on lava makes steam and rapid heat transfer; real contact can be explosive (the game's safety simplification) |
| NPS "Lava Flow Forms" — https://www.nps.gov/articles/000/lava-flow-forms.htm | Surface crusts of 'a'ā and pāhoehoe flows |
| NPS "Volcanic Eruptions" — https://www.nps.gov/subjects/volcanoes/volcanic-eruptions.htm | Gas exsolution and overpressure drive eruptions (from Volcano Lab) |
| OSU Volcano World "Monitoring Volcanic Gases" — https://volcano.oregonstate.edu/node/3107 | Bubbles expand as pressure drops (from Volcano Lab) |
| Wikipedia "Hand pump" — https://en.wikipedia.org/wiki/Hand_pump | Supporting engineering mechanism: piston + one-way valves lift water by pressure difference. Weakest source — re-verify with an engineering source before release |

Player action → real cause table (from the blueprint): rumble/steam vent → gas pressure visual; lava flowing downslope → gravity-driven flow; connecting the hose → a continuous path is required for water to flow; holding the pump handle → pressure moves water; spraying → water absorbs heat, lava cools and crusts; steam puffs → vaporization on contact; darkening → solidification; rock barrier → a solid crust can divert or block a surface flow (simplified).

## Constraints & Pitfalls

| Constraint / Pitfall | Rule |
|----------------------|------|
| Import boundary | A game imports only `phaser`, its own folder, and `src/platform/contract/*` (`src/test/gameImportChecks.ts`). No zod, no zustand, no React in games → the save guard is hand-rolled; the story machine is pure TS. |
| Zero remote URLs at runtime | `src/platform/networkAudit.test.ts` scans shipped runtime source; a citation URL as a string VALUE fails the whole `npm test` gate. URLs live ONLY in comments (see `science.ts`); titles stay in data. Run the platfom-wide `npm test`, not just game-folder runs. |
| Science authenticity (BR-25) | Design doc answers the five questions (phenomenon, causal chain, interaction mapping, simplifications, visible feedback); `science.ts` is the same record as data; the story trigger must never present dynamite as the true eruption cause. |
| Lexicon | 6–8 target word IDs; `lava` already exists in `lexicon/science.ts`; `steam`, `hose`, `pump`, `wheel`, `cool` are NEW entries — append to a new topic group file, never reorder (find-it distractors are order-driven); game `content/words.ts` declares IDs only. |
| Manifest | Pure data (eager-loaded, must not throw); `targetWordIds` imports the game's word array; `version` is coupled to the save `v` by a unit test. |
| No fail + pre-reader | Every step voiced and pictured; wrong actions wobble/reset; falling bounces; no timers; target sizes from the blueprint §6.5 (move pads 140, context 120, pump 120, tool cards 112 design units — all ≥ 96 CSS px). |
| Peril (BR) | Lava stops at a fixed safe line; houses are threatened, never destroyed; everyone unhurt; warm colors, resolve peril quickly. |
| Reduced motion | Read the OS preference once per mount through the contract's `readReducedMotion()` owner; decorative motion only. |
| Storage | `game:<id>:` namespace via `host.storage`; save after every committed action, never per tick; backup excludes `game:*` (device-local) — document the boundary. |
| Docs | Each game owns its four artifacts under `docs/game/<slug>/` (design, business-rules, use-cases Gherkin, test-cases); a `docsReflection.test.ts` pins the doc promises; leave no durable reference to the temporary SDD working directory. |

## Recommendations

1. **Follow the blueprint as the specification** — `docs/features/game-ideas/design.md` §6 IS the M2 spec; the new game's four doc artifacts are derived from it first (milestone next action), then the code implements those docs.
2. **Generalize the shadow-puppet modules, do not fork them** — story machine, save schema guard, science spine, quest strip, recap, demo gate are the proven seams; the new work is chapter/zone state dimensions plus the new systems (movement, assembly, belt, Big Fix).
3. **Separate the science record from the story trigger on day one** — `science.ts` with the storyTrigger field and literal-typed directions keeps the BR-25 gate green.
4. **Budget for the fourth-game platform updates** — the hardcoded two/three-game checklists are mechanical but wide; plan them as an explicit phase.
5. **Keep 6 target words**, with `volcano/hot/rock/water` heard-only — the ceiling is 8 and the blueprint names the overload risk.

## Sources & Verification

| Source | Type | Last Verified |
|--------|------|---------------|
| `docs/features/game-ideas/design.md` | Project blueprint (research draft) | 2026-12-07 (updated 2026-11-29) |
| `docs/features/science-pups-platform/milestones.md` | Project milestone | 2026-12-07 (updated 2026-12-07) |
| `docs/game/shadow-puppet/design.md` + `src/games/shadow-puppet/**` | Project precedent | 2026-12-07 |
| `docs/game/volcano/design.md` + `src/games/volcano/**` | Project precedent | 2026-12-07 |
| `src/platform/contract/types.ts` | Project contract | 2026-12-07 |
| USGS/NPS URLs above | Official science sources | 2026-12-07 (live search) |
| Wikipedia "Hand pump" | Engineering general reference | 2026-12-07 (flagged for re-verify) |

## Changelog

| Date | Changes |
|------|---------|
| 2026-12-07 | Initial creation for task: Implement M2 Volcano Rescue Tier 3 Story Adventure (fourth game, first Tier 3) |