# Volcano Lab — Game Design

- Status: Draft (extracted from the platform design, 2026-11-27)
- Game ID: `volcano`
- Host: Pip the geologist
- Platform documentation: [platform design](../../features/science-pups-platform/design.md)

Volcano Lab is the flagship science mini-game in the Science Pups clubhouse.

## Overview

Roughly 3 minutes per play. The platform no-fail and replay rule (BR-7) applies.

## Stage flow

1. **Heat stage** — A cutaway volcano shows the magma chamber, conduit, and crater. The kid drags glowing hot stones into the chamber; the magma brightens, bubbles rise, and the ground rumbles. Teaches "magma" and "hot".
2. **Eruption stage** — A pulsing tap/hold button triggers the eruption: screen shake, smoke, lava fountains, flowing lava, and a confetti cheer. Word moments for "volcano", "lava", and "boom".
3. **Cool-down stage** — The kid drags water drops onto the lava; it hisses, darkens into rock, and a flower sprouts. Teaches "rock".

## Scoring

Each stage awards one star, so a full play awards three. A finished play can be replayed: replay resets the stages, keeps earned stars within the cap, and never awards more than one star per stage (BR-20).

## Host and guide usage

Pip the geologist hosts Volcano Lab and idles beside its clubhouse station. Guidance uses the Lumi guide engine (platform design §6.1); word moments use the shared word bank (§6.2).

## Target words

Volcano Lab declares exactly six target words: `magma`, `hot`, `volcano`, `lava`, `boom`, and `rock`.

| Word ID | Stage | Surfacing |
|---------|-------|-----------|
| `magma` | Heat | Taught during the heat stage |
| `hot` | Heat | Taught during the heat stage |
| `volcano` | Eruption | Word moment |
| `lava` | Eruption | Word moment |
| `boom` | Eruption | Word moment |
| `rock` | Cool-down | Taught during the cool-down stage |

## Assets

- Cutaway volcano with magma chamber, conduit, and crater
- Glowing hot stones
- Pulsing eruption control
- Smoke, lava fountains, flowing lava, and confetti effects
- Water drops
- Rock and sprouting flower

All assets follow the shared cut-paper style and the original-or-CC0 rule (platform design §7; BR-9). Provenance and licensing: [asset-provenance.md](../../features/science-pups-platform/asset-provenance.md).

## Related documentation

- [Business rules](business-rules.md)
- [Use cases](use-cases.md)
- [Test cases](test-cases.md)
- [Teach Cog design](../teach-cog/design.md)
- [Platform design](../../features/science-pups-platform/design.md)
- [Platform business rules](../../features/science-pups-platform/business-rules.md)