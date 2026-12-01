import { describe, expect, it, vi } from 'vitest';

import { lanternFlickerPlan, startLanternFlicker, type LanternFlickerHost } from './lanternFlicker';

/** Records the tween configs the starter would hand to Phaser. */
const recordingHost = (): {
  host: LanternFlickerHost;
  added: ReturnType<typeof vi.fn>;
} => {
  const added = vi.fn();
  return { host: { tweens: { add: added } }, added };
};

/** Three lantern stand-ins; alpha is the only field the tween touches. */
const lanterns = (): { alpha: number }[] => [{ alpha: 1 }, { alpha: 1 }, { alpha: 1 }];

describe('lanternFlickerPlan', () => {
  it('plans nothing under reduced motion', () => {
    expect(lanternFlickerPlan(3, { reducedMotion: true })).toEqual([]);
  });

  it('plans one short alpha yoyo per lantern when motion is welcome', () => {
    const plan = lanternFlickerPlan(3, { reducedMotion: false });

    expect(plan).toHaveLength(3);
    for (const tween of plan) {
      expect(tween.yoyo).toBe(true);
      expect(tween.repeat).toBe(-1);
      expect(tween.alpha.from).toBe(1);
      expect(tween.alpha.to).toBeGreaterThanOrEqual(0.8);
      expect(tween.alpha.to).toBeLessThan(1);
      expect(tween.duration).toBeLessThanOrEqual(500);
    }
  });

  it('staggers every lantern so the wing does not pulse in unison', () => {
    const plan = lanternFlickerPlan(3, { reducedMotion: false });
    const delays = plan.map((tween) => tween.delay);

    expect(delays[0]).toBe(0);
    expect(new Set(delays).size).toBe(plan.length);
  });
});

describe('startLanternFlicker', () => {
  it('starts no tween under reduced motion', () => {
    const { host, added } = recordingHost();

    startLanternFlicker(host, lanterns(), { reducedMotion: true });

    expect(added).not.toHaveBeenCalled();
  });

  it('targets each lantern with its own planned yoyo', () => {
    const { host, added } = recordingHost();
    const sprites = lanterns();

    startLanternFlicker(host, sprites, { reducedMotion: false });

    expect(added).toHaveBeenCalledTimes(sprites.length);
    sprites.forEach((sprite, index) => {
      expect(added).toHaveBeenNthCalledWith(
        index + 1,
        expect.objectContaining({ targets: sprite, repeat: -1 }),
      );
    });
  });
});