/**
 * The one place the Volcano scene asks the OS whether decorative motion is
 * welcome.
 *
 * The platform's CSS collapses DOM animation under `prefers-reduced-motion`,
 * but a Phaser canvas ignores that media query. Reading the preference once per
 * mount keeps the scene branches simple: every effect checks one boolean.
 */

/** The exact media query the scene honours. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** The slice of `window` this helper needs; tests pass a plain object. */
export type MotionPreferenceSource = {
  matchMedia(query: string): { matches: boolean };
};

/**
 * True when the OS asks for reduced motion; false on any missing or failing
 * media-query source so a probe failure never blocks the game.
 */
export const prefersReducedMotion = (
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
    if (import.meta.env.DEV) {
      console.warn('[volcano] the reduced-motion preference could not be read.', error);
    }
    return false;
  }
};