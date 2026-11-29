import { describe, expect, it } from 'vitest';

import type { TargetRect } from '../contract';
import {
  isAtLeastTouchTarget,
  meetsTouchTarget,
  MIN_TOUCH_TARGET_PX,
} from './touchTarget';

/**
 * CK-20 boundary values: the predicate must reject 95, accept 96, and accept
 * 97 on each axis, because a control only counts as touch-sized when both its
 * width and its height reach the minimum.
 */
describe('touch-target predicate (CK-20)', () => {
  it('pins the 96 CSS px minimum', () => {
    expect(MIN_TOUCH_TARGET_PX).toBe(96);
  });

  it.each<[string, number, number, boolean]>([
    ['width below the minimum', 95, 96, false],
    ['width at the minimum', 96, 96, true],
    ['width above the minimum', 97, 96, true],
    ['height below the minimum', 96, 95, false],
    ['height at the minimum', 96, 96, true],
    ['height above the minimum', 96, 97, true],
  ])('evaluates %s', (_label, width, height, expected) => {
    expect(isAtLeastTouchTarget(width, height)).toBe(expected);
  });

  it('requires both axes for a rect-shaped target', () => {
    expect(meetsTouchTarget({ width: 95, height: 96 })).toBe(false);
    expect(meetsTouchTarget({ width: 96, height: 95 })).toBe(false);
    expect(meetsTouchTarget({ width: 96, height: 96 })).toBe(true);
  });

  it('accepts a guide contract rect without extra conversion', () => {
    const rect: TargetRect = { x: 10, y: 20, width: 96, height: 97 };

    expect(meetsTouchTarget(rect)).toBe(true);
  });
});