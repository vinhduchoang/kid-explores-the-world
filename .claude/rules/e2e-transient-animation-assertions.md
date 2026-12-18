# E2E Transient-Animation Assertions Must Sample Inside the Effect's Lifetime

An e2e assertion on a transient visual effect (a tweened rise, flash, wobble, or pulse with a finite authored lifetime) must capture frames WHILE the effect can be visible. Sampling once AFTER the effect's authored window elapses — for example, after answering word cards in between — produces an assertion that stays green under both the correct and the regressed behavior, so the lane silently proves nothing.

## Incorrect

The sample is placed after card interactions and a fixed offset; the plume's authored maximum lifetime (max delay + duration, 1260 ms) has already elapsed, so the sky band is unchanged under normal motion too:

```ts
// e2e/kid/volcanoRescueUsability.spec.ts — the vacuum case this rule fixes
await sprayRescueRound(page, 1);
await findRescueWordCard(page, 'steam');   // the plume runs and finishes here
await findRescueWordCard(page, 'cool');
await page.waitForTimeout(RESCUE_STEAM_SAMPLE_MS);  // ~2.7s after commit
await expectRescueRegionUnchanged(page, RESCUE_STEAM_SKY_REGION, skyBefore, '...');
// plume lifetime is 1260 ms (bigFixHudArt.ts delays+durations); already gone.
```

## Correct

Anchor the check to the commit instant and poll frames across the authored lifetime window, before any intervening interaction — the consecutive-frame-polling idiom the project already uses for transient visuals:

```ts
// e2e/kid/volcanoRescueUsability.spec.ts — reworked
await sprayRescueRound(page, 1);           // commit instant
const skySamples: Buffer[] = [];
await expect
  .poll(async () => {
    // Sample the sky band across the authored 0-1300 ms plume window
    // (delays 0-360, durations 900-1100: bigFixHudArt.ts STEAM_POOL_SPECS).
    // Answer the word cards only after this loop settles.
    skySamples.push(await captureRescueRegion(page, RESCUE_STEAM_SKY_REGION));
    return Date.now() - commitTime > 1300;   // window covered
  }, { timeout: STEP_TIMEOUT_MS })
  .toBe(true);
// If any sample differs from the pre-spray baseline, the rise regressed.
for (const sample of skySamples) expect(sample.equals(skyBefore)).toBe(true);
await findRescueWordCard(page, 'steam');   // interact after sampling
```

Precedent: `expectFestivalCanvasStill` (e2e/support/kidShadowPuppetEvidence.ts) compares consecutive frames across time for exactly this reason. If a deterministic option exists below the pixel level — a unit test of the tween configuration (e.g. the reduced-motion branch never sets the `y`/`rise` target) — prefer it and keep the e2e lane for the observable outcome (what stays off, what still plays).