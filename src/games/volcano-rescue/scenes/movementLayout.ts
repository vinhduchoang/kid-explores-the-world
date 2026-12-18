/**
 * Pure movement-view geometry: the walk band, the pads, and the walker pose.
 *
 * The reducer works in path space (x 0..1280); the view draws on the design
 * surface. Keeping the mapping here makes the projection unit-testable without
 * a canvas and keeps `movementView.ts` a thin input/render adapter.
 */

import type { TargetRect } from '../../../platform/contract';
import { TARGET_RECTS } from '../content/targets';
import { RESCUE_WIDTH } from '../designSurface';
import type { MovementState } from '../movementRules';
import { rectContains, type ScenePoint } from './targetGeometry';

/** The authored walk band: path x 0..1280 maps onto this screen span. */
export const WALK_BANK = { x: 120, width: 1040 } as const;

/** The ground line the walker's feet rest on: every backdrop's ground band starts here. */
export const WALK_GROUND_Y = 560;

/** The tap-ground band; it stops before the right control column and ends on the walk line. */
export const TAP_GROUND_RECT: TargetRect = { x: 40, y: 340, width: 1060, height: 220 };

/** The two movement pads, read from the one target table. */
export const PAD_RECTS = {
  left: TARGET_RECTS['pad-left'],
  right: TARGET_RECTS['pad-right'],
} as const;

/** Pad paint; translucent so the backdrop reads through the large button. */
export const PAD_FILL = 0xf3c969;
export const PAD_ALPHA = 0.55;
export const PAD_DEPTH = 20;
export const TAP_DEPTH = 19;

/** The decorative fall wobble; the reposition itself is functional and always runs. */
export const FALL_WOBBLE_MS = 180;

/** A frame delta larger than this is a tab stall, not walking. */
export const MAX_FRAME_SECONDS = 0.05;

/** Maps a reducer x onto the design-surface walk band. */
export const screenXForPathX = (pathX: number): number =>
  WALK_BANK.x + (pathX / RESCUE_WIDTH) * WALK_BANK.width;

/** Maps a tapped screen x back onto the reducer's path space, clamped. */
export const pathXForScreenX = (screenX: number): number => {
  const pathX = ((screenX - WALK_BANK.x) / WALK_BANK.width) * RESCUE_WIDTH;
  return Math.max(0, Math.min(pathX, RESCUE_WIDTH));
};

/** The pad a design-space point presses, or undefined between the pads. */
export const padDirectionAt = (point: ScenePoint): 'left' | 'right' | undefined => {
  if (rectContains(PAD_RECTS.left, point)) {
    return 'left';
  }
  return rectContains(PAD_RECTS.right, point) ? 'right' : undefined;
};

/** The walker's rendered pose: the reducer's arc mapped to the surface. */
export type WalkerPose = { x: number; y: number; flipX: boolean };

/** Maps the reducer's path position and jump height onto the surface. */
export const walkerPoseFor = (state: MovementState): WalkerPose => ({
  x: screenXForPathX(state.x),
  y: WALK_GROUND_Y - state.y,
  flipX: state.facing === 'left',
});

/** The fall feedback split: the cheer is functional, the wobble is decoration. */
export const fallFeedbackPlan = (reducedMotion: boolean): { bounce: boolean; cheer: boolean } => ({
  bounce: !reducedMotion,
  cheer: true,
});