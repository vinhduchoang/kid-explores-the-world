# Teach Cog — Business Rules

Game-specific rules for Teach Cog. Platform-wide rules (BR-1–BR-25) live in [the platform business rules](../../features/science-pups-platform/business-rules.md) and are not repeated here.

- **BR-COG-1 — Fixed phase order.** A play follows teach → guess → correct and ends with the celebration.
- **BR-COG-2 — Teach phase.** The kid drags 4–6 shape/color toys into two bins to give Cog examples.
- **BR-COG-3 — Guess phase.** Cog predicts a new toy's bin from the last example; the prediction is deterministic and sometimes confidently wrong by design. A wrong guess is part of the lesson, not a failure.
- **BR-COG-4 — Correction phase.** The kid teaches one more example; Cog "learns" the corrected rule and celebrates.
- **BR-COG-5 — Drag-only input.** All interactions are drags; the game has no physics.
- **BR-COG-6 — No cross-game dependency.** Teach Cog does not require Volcano Lab and remains fully playable when Volcano Lab is disabled (platform BR-2 and BR-4).