# Volcano Lab — Business Rules

Game-specific rules for Volcano Lab. Platform-wide rules (BR-1–BR-24) live in [the platform business rules](../../features/science-pups-platform/business-rules.md) and are not repeated here.

- **BR-VOL-1 — Fixed stage order.** A play follows heat → eruption → cool-down; each stage completes before the next begins.
- **BR-VOL-2 — Heat stage.** Dragging hot stones into the magma chamber brightens the magma, raises bubbles, and completes the heat stage.
- **BR-VOL-3 — Eruption stage.** The pulsing tap/hold control triggers the eruption and awards the eruption star; the eruption shows screen shake, smoke, lava fountains, flowing lava, and a confetti cheer, with word moments for "volcano", "lava", and "boom".
- **BR-VOL-4 — Cool-down stage.** Dragging water drops onto the lava makes it hiss and darken into rock, sprouts a flower, and awards the cool-down star.
- **BR-VOL-5 — Scoring.** Each stage awards one star; a full play awards three.
- **BR-VOL-6 — No cross-game dependency.** Volcano Lab does not require Teach Cog and remains fully playable when Teach Cog is disabled (platform BR-2 and BR-4).