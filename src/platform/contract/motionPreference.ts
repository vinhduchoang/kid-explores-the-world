/**
 * The one place every scene asks the OS whether decorative motion is welcome
 * (CK-17, CK-24).
 *
 * The platform's CSS collapses DOM animation under `prefers-reduced-motion`,
 * but a Phaser canvas ignores that media query. Reading the preference once per
 * mount keeps the scene branches simple: every effect checks one boolean.
 *
 * The media source is a parameter so jsdom-based tests can inject a fake; the
 * default is the real `window`. A failing probe resolves to `false` and never
 * blocks play, keeping the failure observable in development.
 */

import { createDevLogger } from './devLogger';

/** The exact media query the scenes honour. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** A failing probe's development trace, tagged for the contract seam. */
const logDev = createDevLogger('contract');

/** The slice of `window` this helper needs; tests pass a plain object. */
export type MotionPreferenceSource = {
  matchMedia(query: string): { matches: boolean };
};

/**
 * True when the OS asks for reduced motion; false on any missing or failing
 * media-query source so a probe failure never blocks the game.
 */
export const readReducedMotion = (
  source: MotionPreferenceSource | undefined = typeof window === 'undefined'
    ? undefined
    : window,
): boolean => {
  if (source === undefined || typeof source.matchMedia !== 'function') {
    return false;
  }
  try {
    return source.matchMedia(REDUCED_MOTION_QUERY).matches;
  } catch (error) {
    logDev('the reduced-motion preference could not be read.', error);
    return false;
  }
};