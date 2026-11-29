# Volcano Lab — Game Design

- Status: Draft (extracted from the platform design, 2026-11-27; science model added 2026-11-29)
- Game ID: `volcano`
- Host: Pip the geologist
- Platform documentation: [platform design](../../features/science-pups-platform/design.md)

Volcano Lab is the flagship science mini-game in the Science Pups clubhouse.

## Overview

Roughly 3 minutes per play. The platform no-fail and replay rule (BR-7) applies.

## Stage flow

1. **Pressure stage** — A cutaway stratovolcano shows the deep magma source, the magma chamber, the conduit, the crater, and a dry channel down the right flank. The chamber keeps a subtle pulse, bubbles rise, and heat shimmers in the conduit even between presses. The kid holds the magma pump; gas-rich magma enters the chamber, bubbles quicken, the chamber glows brighter, and the pressure tube fills smoothly. Above 60% pressure a small fumarole wisps from the crater. Teaches "magma" and "hot".
2. **Eruption stage** — At full pressure the volcano erupts **automatically**, with no separate control: one warm flash and a screen shake, a billowing smoke column, rising embers, eight lava bombs on fixed arcs, lava racing down the dry flank channel, two pulsing lava jets, and a surface lava river whose shimmer follows the flow. The awaited blast settles in about 2.5 seconds; the smoke and flow keep moving behind the word moments for "volcano", "lava", and "boom".
3. **Cool-down stage** — The kid drags water drops onto the lava river; each drop flies to the flow, hisses into a pair of steam puffs, and darkens the river. The second drop stops the channel and river flow and crossfades the hot lava to a cooled rock colour; the third fades it out, turns it into rock with a short dust puff, and sprouts the flower. Teaches "rock".

The full gauge and its rapid bubbles keep pulsing during the pressure lines and word cards, so the eruption stays visibly attached to the pressure the child just built.

## Motion and accessibility

The motion layers are decorative: they never gate a step, hide a target, or award anything. All display objects are created once when the scene mounts; effects only tween pre-created pools (`sceneAudit.test.ts` enforces this). Every authored path, offset, and duration is a fixed table in `scenes/motion.ts`, so a replay repeats the same staged motion and no game code chooses a random source. The only non-authored jitter is Phaser's internal camera-shake offset.

- **Ambient magma** — the chamber glow and deep-source glow breathe, five heat wisps shimmer in the conduit, and bubbles rise continuously. Above 60% pressure the crater emits a small fumarole wisp until the eruption's own smoke takes over. Ambient motion keeps running behind guide lines, word cards, and a replay.
- **Eruption** — one ~300 ms flash (peak alpha 0.30), a 900 ms camera shake at half the authored intensity, four looping smoke puffs, twelve embers, eight one-shot lava bombs, five channel-flow followers, four river-shimmer followers, and two double-pulse jets. The awaited part settles after 2450 ms; the looping layers continue behind the word cards.
- **Cool-down** — two steam puffs per drop, a 700 ms hot-to-cooled river crossfade, four dust puffs at the rock, and a fade-out on the third drop.
- **Reduced motion** — when the OS `prefers-reduced-motion` setting is on, the scene skips the flash, camera shake, ambient loops, embers, lava bombs, and flow followers, and uses short opacity fades for smoke, jets, river, steam, cooling, rock, and flower. The preference is read once per mount; changing it applies on the next mount.
- **Camera safety** — shake starts only after the pressure prompt has settled, so a DOM cue never separates from the art; every intensity goes through `surfaceShakeIntensity`.

## Science model

**Phenomenon:** an explosive volcanic eruption driven by gas pressure. This is the mechanism that USGS, NPS, and Volcano World use as the central explanation of why volcanoes erupt.

**Real causal chain:**

1. Magma at depth contains dissolved volatiles (water vapour and CO₂). The high pressure at depth keeps them dissolved.
2. Gas-rich magma rises into the chamber (magma recharge), or the chamber decompresses. The pressure drops and the gas **exsolves** into bubbles.
3. The bubbles expand enormously and turn the magma into a foam. Sticky, viscous magma traps the gas, so the chamber over-pressurises.
4. When the bubble pressure exceeds the strength of the overlying rock, the volcano erupts, releasing gas, ash, and lava.
5. On the surface the lava loses heat and gas, cools, and solidifies into rock.

**Sources:**

- USGS, "How Do Volcanoes Erupt?" — dissolved gas, pressure drop on ascent, sticky magma traps gas (explosive) versus runny magma letting it escape: <https://www.usgs.gov/faqs/how-do-volcanoes-erupt>
- NPS, "Volcanic Eruptions" — shallow chambers can be triggered by "injection of more magma into the chamber" or "overpressure from increased volatile (gas) content"; explosions are driven by "the sudden release of energy by gas under pressure by rapid exsolution": <https://www.nps.gov/subjects/volcanoes/volcanic-eruptions.htm>
- Oregon State University, Volcano World, "Monitoring Volcanic Gases" — "As the magma travels upward, the overlying pressure decreases and the bubbles will expand and create a magmatic foam": <https://volcano.oregonstate.edu/node/3107>

**Game mapping:**

| Game action | Real cause it models |
|-------------|----------------------|
| Holding the magma pump | Gas-rich magma recharging the chamber from the deep source |
| Rising bubbles and the glowing chamber | Volatiles exsolving and expanding as pressure drops |
| The filling pressure tube | Rising chamber pressure (a readable instrument, not a real device) |
| The automatic eruption at full pressure | Bubble pressure exceeding the overlying rock |
| The surface lava river | Lava released onto the surface, flowing down the flank |
| Water drops, steam, darkening, rock | Lava cooling and solidifying |
| The flower | A playful growth cue after the rock forms; not volcanology |

**Simplifications (deliberate and honest):**

- The pump is a child-scale stand-in for magma rising from a deep source. The gas is dissolved in the magma, not pumped in as air.
- Real chambers have no gauge; the pressure tube is a readable instrument for the child.
- Eruption timing is compressed into a few seconds, and cooling and plant growth are compressed.
- The volcano is a generic stratovolcano. Viscosity is shown as thick magma trapping bubbles rather than varied by the child.
- Surface water cooling is accelerated; the resulting steam is real, but the flower is a reward, not a scientific outcome.
- Embers, lava bombs, and the looping smoke column are stylised emphasis. Real eruptions throw incandescent fragments and ash; this scene keeps every fragment inside the cutaway and never toward the viewer.
- The channel and river flow are accelerated and stop when the child cools the surface. Real lava can keep flowing after surface water is added.

## Learning goal

- Gas pressure builds until it exceeds the rock, and then the volcano erupts: the child causes the pressure, and the eruption follows automatically.
- Magma is molten rock underground; lava is the same molten rock once it reaches the surface.
- Lava cools and becomes solid rock.

## Scoring

Each stage awards one star, so a full play awards three. A finished play can be replayed: replay resets the stages, keeps earned stars within the cap, and never awards more than one star per stage (BR-20).

## Host and guide usage

Pip the geologist hosts Volcano Lab and idles beside its clubhouse station. Guidance uses the Lumi guide engine (platform design §6.1); word moments use the shared word bank (§6.2). The pressure step is critical and its ghost hand demonstrates a press-and-wait hold.

## Target words

Volcano Lab declares exactly six target words: `magma`, `hot`, `volcano`, `lava`, `boom`, and `rock`.

| Word ID | Stage | Surfacing |
|---------|-------|-----------|
| `magma` | Pressure | Taught during the pressure stage |
| `hot` | Pressure | Taught during the pressure stage |
| `volcano` | Eruption | Word moment |
| `lava` | Eruption | Word moment |
| `boom` | Eruption | Word moment |
| `rock` | Cool-down | Taught during the cool-down stage |

## Assets

- Cutaway stratovolcano with a deep magma source, magma chamber, conduit, crater, and a dry right-flank channel
- Magma pump with gas bubbles
- Surface lava river
- Smoke, lava fountains, and confetti effects
- Water drops
- Rock and sprouting flower

Chamber bubbles, the chamber glow, the pressure tube, and steam puffs are drawn as Phaser shapes, not shipped assets. The motion layers reuse those same assets: smoke puffs reuse the smoke texture, channel and river flow reuse the lava-fountain texture, and the chamber pulse, source glow, heat wisps, embers, lava bombs, dust, flash, and cooled-river overlay are Phaser shapes or a tinted copy of the river texture. No new shipped asset is added. All shipped assets follow the shared cut-paper style and the original-or-CC0 rule (platform design §7; BR-9). Provenance and licensing: [asset-provenance.md](../../features/science-pups-platform/asset-provenance.md).

## Related documentation

- [Business rules](business-rules.md)
- [Use cases](use-cases.md)
- [Test cases](test-cases.md)
- [Teach Cog design](../teach-cog/design.md)
- [Platform design](../../features/science-pups-platform/design.md)
- [Platform business rules](../../features/science-pups-platform/business-rules.md)