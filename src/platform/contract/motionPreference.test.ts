import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  REDUCED_MOTION_QUERY,
  readReducedMotion,
  type MotionPreferenceSource,
} from './motionPreference';

/**
 * The shared reduced-motion probe (CK-17, CK-24).
 *
 * The merged suite keeps every assertion the two game-local copies carried:
 * the exact media query, the source's answer, the missing-source fallback,
 * and the failing probe that logs in DEV and never blocks play.
 */

const sourceFor = (matches: boolean): MotionPreferenceSource & {
  matchMedia: ReturnType<typeof vi.fn>;
} => ({
  matchMedia: vi.fn(() => ({ matches })),
});

describe('readReducedMotion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reads the exact reduced-motion media query', () => {
    const source = sourceFor(true);

    expect(readReducedMotion(source)).toBe(true);
    expect(source.matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
  });

  it('returns the source answer when motion is allowed', () => {
    expect(readReducedMotion(sourceFor(false))).toBe(false);
  });

  it('returns false when matchMedia is missing', () => {
    expect(readReducedMotion({} as MotionPreferenceSource)).toBe(false);
  });

  it('returns false and logs in DEV when matchMedia throws', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const source: MotionPreferenceSource = {
      matchMedia: () => {
        throw new Error('no media support');
      },
    };

    expect(readReducedMotion(source)).toBe(false);
    expect(warn).toHaveBeenCalledWith(
      '[contract] the reduced-motion preference could not be read.',
      expect.any(Error),
    );
  });
});