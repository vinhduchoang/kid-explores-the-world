import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  REDUCED_MOTION_QUERY,
  prefersReducedMotion,
  type MotionPreferenceSource,
} from './motionPreference';

const sourceFor = (matches: boolean): MotionPreferenceSource & {
  matchMedia: ReturnType<typeof vi.fn>;
} => ({
  matchMedia: vi.fn(() => ({ matches })),
});

describe('prefersReducedMotion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reads the exact reduced-motion media query', () => {
    const source = sourceFor(true);

    expect(prefersReducedMotion(source)).toBe(true);
    expect(source.matchMedia).toHaveBeenCalledWith(REDUCED_MOTION_QUERY);
  });

  it('returns the source answer when motion is allowed', () => {
    expect(prefersReducedMotion(sourceFor(false))).toBe(false);
  });

  it('returns false when matchMedia is missing', () => {
    expect(prefersReducedMotion({} as MotionPreferenceSource)).toBe(false);
  });

  it('returns false and logs in DEV when matchMedia throws', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const source: MotionPreferenceSource = {
      matchMedia: () => {
        throw new Error('no media support');
      },
    };

    expect(prefersReducedMotion(source)).toBe(false);
    expect(warn).toHaveBeenCalledWith(
      '[shadow-puppet] the reduced-motion preference could not be read.',
      expect.any(Error),
    );
  });
});