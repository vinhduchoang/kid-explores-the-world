---
title: Reuse Existing Helpers Instead of Restating Them
impact: HIGH
---

# Reuse Existing Helpers Instead of Restating Them

Before writing a pure helper, search the codebase for an existing function that already does the same thing. Reuse it, or generalize the existing one minimally. A second copy of the same algorithm diverges silently when one copy is edited and the other is not.

## Incorrect

A new module restates a duplicate-detection loop that another module already exports (accessor-only difference):

```ts
// src/platform/content/contentRules.ts
const findDuplicateValues = (values: readonly string[]): string[] => {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    else seen.add(value);
  }
  return [...duplicates];
};
// lexicon/index.ts already exported findDuplicateWordIds(entries) with the same body.
```

## Correct

One module owns the generic body; consumers import it and adapt only the element accessor at their call sites:

```ts
// src/platform/content/wordRules.ts owns the generic body
export const findDuplicateValues = (values: readonly string[]): string[] => { /* ... */ };

// src/platform/content/contentRules.ts
import { findDuplicateValues } from './wordRules';

// call sites
findDuplicateValues(targetWordIds);
findDuplicateValues(lexicon.map((entry) => entry.id));
```

`findDuplicateWordIds` in `lexicon/index.ts` delegates to the same owner rather than keeping its own loop.

If two helpers differ only by an element accessor (`value` vs `entry.id`), generalize rather than duplicate.

## Boundary-constrained modules

When an import rule forbids the natural shared module (games may import only `src/platform/contract/*`; the hub may not import games), route the duplicated policy through the ONE allowed seam instead of copying it a third time. Precedent: the contract already hosts game-facing Phaser helpers in `src/platform/contract/phaserLifecycle.ts`.

```ts
// Incorrect: the same Phaser surface policy copied per surface —
// src/games/volcano/sceneConfig.ts, src/games/teach-cog/sceneConfig.ts, src/hub/ClubhouseGame.ts
scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
audio: { noAudio: true },
input: { windowEvents: false },
```

```ts
// Correct: one policy owner inside the contract seam; each surface passes the Phaser constants
// it already imports, and keeps its own size/theme/scene.
// src/platform/contract/phaserSurface.ts (zero imports — contract-pure)
export interface SurfaceScaleConstants { FIT: number; CENTER_BOTH: number }
export const createSurfacePolicy = (scale: SurfaceScaleConstants) => ({
  scale: { mode: scale.FIT, autoCenter: scale.CENTER_BOTH },
  audio: { noAudio: true },
  input: { windowEvents: false },
});

// src/games/volcano/sceneConfig.ts
new Phaser.Game({
  ...createSurfacePolicy(Phaser.Scale),
  parent, width: 1280, height: 720, backgroundColor: '#fde7c4',
  scene: [scene],
});
```

When a policy change must touch N files, it does not have an owner — the seam module is the owner.