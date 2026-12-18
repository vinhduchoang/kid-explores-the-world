import { describe, expect, it } from 'vitest';

import { TARGET_RECTS } from '../content/targets';
import {
  frameHitArea,
  rectCenter,
  rectContains,
  rectContainsHitArea,
  targetCenter,
  targetRect,
  targetViewportRect,
} from './targetGeometry';

/**
 * Shared target geometry (CK-16, CK-5 drag rects).
 *
 * The views, the guide hints, and the E2E bridge all read one target table;
 * these tests pin the projections and the custom frame-space hit rect that
 * Phaser needs (anchored at the frame top-left, never centred).
 */

describe('target rect geometry', () => {
  it('reads centres and rects from the one shared target table', () => {
    expect(targetCenter('pad-left')).toEqual({ x: 90, y: 630 });
    expect(rectCenter({ x: 0, y: 0, width: 100, height: 40 })).toEqual({ x: 50, y: 20 });
    expect(targetRect('badge')).toBe(TARGET_RECTS.badge);
  });

  it('tests containment inclusively on the rect edges', () => {
    const rect = { x: 10, y: 20, width: 100, height: 50 };

    expect(rectContains(rect, { x: 10, y: 20 })).toBe(true);
    expect(rectContains(rect, { x: 60, y: 45 })).toBe(true);
    expect(rectContains(rect, { x: 110, y: 70 })).toBe(true);
    expect(rectContains(rect, { x: 9, y: 45 })).toBe(false);
    expect(rectContains(rect, { x: 111, y: 45 })).toBe(false);
  });

  it('anchors a custom hit rect at the frame top-left', () => {
    const hitArea = frameHitArea(200, 160);

    expect(hitArea).toEqual({ x: 0, y: 0, width: 200, height: 160 });
    expect(rectContainsHitArea(hitArea, 100, 80)).toBe(true);
    expect(rectContainsHitArea(hitArea, 0, 0)).toBe(true);
    expect(rectContainsHitArea(hitArea, -1, 80)).toBe(false);
    expect(rectContainsHitArea(hitArea, 100, 161)).toBe(false);
  });

  it('projects a target to viewport CSS at the 1024x768 reference', () => {
    const canvasRect = { x: 0, y: 0, width: 1024, height: 768 };

    expect(targetViewportRect('slot-wheels', canvasRect)).toEqual({
      x: 304,
      y: 352,
      width: 96,
      height: 96,
    });
    // Every named touch target is at least 96 CSS px at the 4:3 reference.
    expect(targetViewportRect('pad-left', canvasRect).width).toBe(112);
    expect(targetViewportRect('pump', canvasRect).width).toBe(96);
    expect(targetViewportRect('context-button', canvasRect).height).toBe(96);
  });
});