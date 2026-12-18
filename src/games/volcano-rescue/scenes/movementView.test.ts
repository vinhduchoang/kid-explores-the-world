import { describe, expect, it } from 'vitest';

import { ANIMAL_LOG_PATH, JUMP_APEX, createMovementState } from '../movementRules';
import { rectCenter } from './targetGeometry';
import {
  PAD_RECTS,
  TAP_GROUND_RECT,
  WALK_GROUND_Y,
  fallFeedbackPlan,
  padDirectionAt,
  pathXForScreenX,
  screenXForPathX,
  walkerPoseFor,
} from './movementLayout';

/**
 * The movement view's pure layout and pose mapping (CK-33, CK-16).
 *
 * The reducer's physics is covered by the step-04 suites; these tests pin what
 * the view adds: the screen band projection, the 140 px pads, the tap band,
 * the rendered jump arc, and the reduced-motion split of fall feedback.
 */

describe('the walk band projection', () => {
  it('maps path space onto the band and back without drift', () => {
    expect(screenXForPathX(0)).toBe(120);
    expect(screenXForPathX(1280)).toBe(1160);
    expect(pathXForScreenX(120)).toBeCloseTo(0, 5);
    expect(pathXForScreenX(1160)).toBeCloseTo(1280, 5);
  });

  it('clamps taps outside the band instead of walking off the world', () => {
    expect(pathXForScreenX(-200)).toBe(0);
    expect(pathXForScreenX(2400)).toBe(1280);
  });
});

describe('the authored pads and tap band', () => {
  it('keeps both move pads at the blueprint 140 design px', () => {
    expect(PAD_RECTS.left.width).toBe(140);
    expect(PAD_RECTS.left.height).toBe(140);
    expect(PAD_RECTS.right.width).toBe(140);
  });

  it('reads a left or right pad press and nothing between them', () => {
    expect(padDirectionAt(rectCenter(PAD_RECTS.left))).toBe('left');
    expect(padDirectionAt(rectCenter(PAD_RECTS.right))).toBe('right');
    expect(padDirectionAt({ x: 170, y: 630 })).toBeUndefined();
    expect(padDirectionAt(rectCenter(TAP_GROUND_RECT))).toBeUndefined();
  });

  it('keeps the tap band clear of the right control column and on the ground line', () => {
    expect(TAP_GROUND_RECT.x + TAP_GROUND_RECT.width).toBeLessThanOrEqual(1128);
    expect(TAP_GROUND_RECT.y + TAP_GROUND_RECT.height).toBe(WALK_GROUND_Y);
  });

  it('rests the walker on the backdrop ground band', () => {
    // Every backdrop's ground band starts at y=560.
    expect(WALK_GROUND_Y).toBe(560);
  });
});

describe('the rendered walker pose', () => {
  it('draws the reducer jump arc with no view gate', () => {
    const state = { ...createMovementState(), x: 300, y: JUMP_APEX };

    const pose = walkerPoseFor(state);

    expect(pose.x).toBe(screenXForPathX(300));
    expect(pose.y).toBe(WALK_GROUND_Y - JUMP_APEX);
  });

  it('flips the walker when the reducer faces left', () => {
    const ground = { ...createMovementState(ANIMAL_LOG_PATH), facing: 'left' as const };

    expect(walkerPoseFor(ground).flipX).toBe(true);
    expect(walkerPoseFor({ ...ground, facing: 'right' }).flipX).toBe(false);
  });
});

describe('fall feedback under reduced motion', () => {
  it('always cheers and only drops the decorative wobble', () => {
    expect(fallFeedbackPlan(false)).toEqual({ bounce: true, cheer: true });
    expect(fallFeedbackPlan(true)).toEqual({ bounce: false, cheer: true });
  });
});