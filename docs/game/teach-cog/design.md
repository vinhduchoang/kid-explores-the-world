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

## Target words

| Word ID |
|---------|
| `robot` |
| `learn` |
| `shape` |
| `sort` |

## Assets

- Shape/color toys
- Two bins
- A new toy for the guess
- Cog the inventor

All assets follow the shared cut-paper style and the original-or-CC0 rule (platform design §7; BR-9). Provenance and licensing: [asset-provenance.md](../../features/science-pups-platform/asset-provenance.md).

## Related documentation

- [Business rules](business-rules.md)
- [Use cases](use-cases.md)
- [Test cases](test-cases.md)
- [Volcano Lab design](../volcano/design.md)
- [Platform design](../../features/science-pups-platform/design.md)
- [Platform business rules](../../features/science-pups-platform/business-rules.md)