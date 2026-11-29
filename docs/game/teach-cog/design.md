# Teach Cog — Game Design

- Status: Draft (extracted from the platform design, 2026-11-27)
- Game ID: `teach-cog`
- Host: Cog the inventor
- Platform documentation: [platform design](../../features/science-pups-platform/design.md)

Teach Cog is the tiny AI mini-game in the Science Pups clubhouse.

## Overview

Roughly 2 minutes, drag-only, no physics. The input style intentionally differs from Volcano Lab. The platform no-fail and replay rule (BR-7) applies.

## Learning goal

The game teaches that machines learn from examples and can be corrected.

## Stage flow

1. **Teach** — The kid drags 4–6 shape/color toys into two bins to show Cog examples.
2. **Guess** — Cog predicts a new toy's bin from the last example. The prediction is deterministic and sometimes confidently wrong, which is cute and is the lesson.
3. **Correct** — The kid teaches one more example; Cog "learns" and celebrates.

## Scoring and completion

The correction and celebration complete the game. This design defines no separate points or star count.

## Host and guide usage

Cog the inventor hosts Teach Cog. Guidance uses the Lumi guide engine (platform design §6.1); word moments use the shared word bank (§6.2).

## Feedback audio

Teach Cog synthesizes its two short feedback tones in-game (a soft drop blip
and a correction rise) with the Web Audio API, so no audio files ship. Because
the extension contract exposes no audio capability, these tones sit outside the
shared audio bus, the parent effects volume, and speech ducking; this is a
known contract limitation to be replaced by a future host SFX port. Both
recipes are registered in
[asset-provenance.md](../../features/science-pups-platform/asset-provenance.md).

## Target words

Teach Cog declares six target words: `robot`, `learn`, `shape`, `sort`, `color`, `toy`.

| Word ID |
|---------|
| `robot` |
| `learn` |
| `shape` |
| `sort` |
| `color` |
| `toy` |

Together with Volcano Lab's six words, the two launch games yield 12 distinct collectible English word IDs (platform design §6.2; BR-13).

## Assets

- Two bins
- A new toy for the guess
- Cog the inventor

### Toy assets

Six shape/color toys ship in `/assets/games/teach-cog/`:

- `toy-circle-blue.svg` — blue circle
- `toy-circle-red.svg` — red circle
- `toy-hexagon-blue.svg` — blue hexagon
- `toy-square-blue.svg` — blue square
- `toy-star-red.svg` — red star
- `toy-triangle-red.svg` — red triangle

Three toys are red and three are blue across five shapes, so the same set supports both shape sorting and color sorting (BR-COG-2).

All assets follow the shared cut-paper style and the original-or-CC0 rule (platform design §7; BR-9). Provenance and licensing: [asset-provenance.md](../../features/science-pups-platform/asset-provenance.md).

## Related documentation

- [Business rules](business-rules.md)
- [Use cases](use-cases.md)
- [Test cases](test-cases.md)
- [Volcano Lab design](../volcano/design.md)
- [Platform design](../../features/science-pups-platform/design.md)
- [Platform business rules](../../features/science-pups-platform/business-rules.md)