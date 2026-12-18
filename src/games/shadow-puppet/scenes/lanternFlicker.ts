/**
 * The decorative lantern flicker (BR-SHADOW-12).
 *
 * The brief's motion list names the lantern flicker, and the game docs promise
 * reduced motion turns it off, so it is authored here as one short, subtle
 * alpha yoyo per lantern. The plan is pure data (unit-tested without Phaser);
 * the starter only hands Phaser's tween manager one config per lantern, so no
 * `update()` loop exists and nothing is allocated during play.
 *
 * The host is a structural slice of a Phaser scene — the same technique as the
 * contract's `motionPreference.ts` — so the reduced-motion gating can be
 * proven with a plain fake instead of a Phaser instance.
 *
 * Verified against the installed phaser@3.90.0: `TweenManager.add` accepts a
 * `TweenBuilderConfig`, and `builders/GetValueOp` resolves the `{ from, to }`
 * property form used for `alpha`, so this config is a real Phaser tween.
 */

/** The only lantern field the flicker touches. */
export type LanternFlickerTarget = { readonly alpha: number };

/** One lantern's authored alpha yoyo; `repeat: -1` loops inside the tween manager. */
export type LanternFlickerTween = {
  alpha: { from: number; to: number };
  duration: number;
  delay: number;
  yoyo: true;
  repeat: -1;
  ease: 'Sine.easeInOut';
};

/** The slice of the scene this starter needs; tests pass a plain object. */
export type LanternFlickerHost = {
  tweens: {
    add(config: LanternFlickerTween & { targets: LanternFlickerTarget }): unknown;
  };
};

/** Start at the lantern's resting alpha so no dip marks the moment of mount. */
const FLICKER_FROM_ALPHA = 1;
/** The dimmest the flame reads; shallow enough to stay decoration. */
const FLICKER_TO_ALPHA = 0.86;
/** Short: one dim-and-brighten cycle takes two-thirds of a second. */
const FLICKER_DURATION_MS = 320;
/** Each lantern starts later than the one before, so the wing never pulses in unison. */
const FLICKER_STAGGER_MS = 180;

/** One flicker yoyo per lantern; reduced motion plans none (BR-SHADOW-12). */
export const lanternFlickerPlan = (
  lanternCount: number,
  options: { reducedMotion: boolean },
): LanternFlickerTween[] => {
  if (options.reducedMotion) {
    return [];
  }
  return Array.from({ length: lanternCount }, (_, index) => ({
    alpha: { from: FLICKER_FROM_ALPHA, to: FLICKER_TO_ALPHA },
    duration: FLICKER_DURATION_MS,
    delay: index * FLICKER_STAGGER_MS,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  }));
};

/**
 * Starts the flicker on the lanterns; under reduced motion it starts nothing.
 * The loop lives in the tween manager (yoyo + repeat), never in `update()`.
 */
export const startLanternFlicker = (
  host: LanternFlickerHost,
  lanterns: readonly LanternFlickerTarget[],
  options: { reducedMotion: boolean },
): void => {
  const plan = lanternFlickerPlan(lanterns.length, options);

  plan.forEach((tween, index) => {
    host.tweens.add({ ...tween, targets: lanterns[index] });
  });
};