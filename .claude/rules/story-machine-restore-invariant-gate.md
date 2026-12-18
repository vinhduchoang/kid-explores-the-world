---
title: Story Machine Transitions Re-check Invariants Before Gating Rewards
impact: HIGH
paths:
  - "src/games/**/*.ts"
---

# Story Machine Transitions Re-check Invariants Before Gating Rewards

A reward-gating transition may only trust beat reachability for in-run states. A restored save (resume, or a hand-edited valid-shaped record) can place the state on any beat of its chapter, so the reward transition itself must re-check the accumulated invariant it gates on — exactly like the chapter-2 truck-drive guard re-checks the assembly. Otherwise a foreign record can walk the celebration and earn the badge and star without completing the chain.

## Incorrect

The celebration gate trusts the beat position only; a restored record at `celebration-bread` with `roundsDone: 0` still walks the celebration and awards the third star:

```ts
// storySpray.ts — the celebration advance checks chapter and nextBeat only
const advanceCelebrationBeat = (state: StoryState): StoryAdvance => {
  const nextBeat = NEXT_CELEBRATION_BEAT[state.beat];
  if (state.chapter !== 3 || nextBeat === undefined) {
    return unchanged(state);
  }
  // ... badged, stickered, awardStar(3) — reachable with roundsDone: 0
};
```

## Correct

The very transition that gates the reward re-checks the invariant, so no foreign state can earn it:

```ts
const advanceCelebrationBeat = (state: StoryState): StoryAdvance => {
  const nextBeat = NEXT_CELEBRATION_BEAT[state.beat];
  if (
    state.chapter !== 3 ||
    state.roundsDone < MAX_ROUNDS || // the invariant the reward gates on
    nextBeat === undefined
  ) {
    return unchanged(state);
  }
  // ... badge/sticker/star now require three sprayed rounds in ANY state
};
```

Pin the re-check with a unit test that restores a valid-shaped save at each reward beat with the invariant unmet and asserts the beat does not advance — the same pattern the truck-drive tests use for the assembly guard.