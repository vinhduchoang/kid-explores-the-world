/**
 * Authored target rectangles on Teach Cog's fixed 1280x720 design surface.
 *
 * The scene places every object inside one of these rects, and the guide/E2E
 * adapters convert the live object bounds with `gameRectToViewport`. Every
 * interactive rect is at least 120 game pixels, so at the smallest supported
 * 4:3 fit scale (0.8 on a 1024x768 viewport) it still renders at 96 CSS px.
 */

import type { TargetRect } from '../../../platform/contract';
import type { TeachTargetId } from './steps';

/** The landscape design surface shared by every Science Pups play surface. */
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

/** Minimum rendered size of a kid control, in CSS pixels (CK-20). */
export const MIN_TOUCH_TARGET_CSS_PX = 96;

/** Fit scale of the design surface on the 1024x768 4:3 reference viewport. */
export const FOUR_THREE_FIT_SCALE = 0.8;

/** Authored targets must survive the 4:3 fit unscaled below 96 CSS px. */
export const MIN_GAME_TARGET_PX = MIN_TOUCH_TARGET_CSS_PX / FOUR_THREE_FIT_SCALE;

/** Builds a rect from its top-left corner and size; all targets use this shape. */
const rect = (x: number, y: number, width: number, height: number): TargetRect => ({
  x,
  y,
  width,
  height,
});

/**
 * Every target the scene, guide, and E2E adapter reference.
 *
 * `Record<TeachTargetId, TargetRect>` makes a missing target a compile error,
 * so a step can never point at an object the scene does not create.
 */
export const TEACH_TARGETS: Readonly<Record<TeachTargetId, TargetRect>> = {
  'bin-red': rect(540, 310, 280, 220),
  'bin-blue': rect(880, 310, 280, 220),
  cog: rect(30, 120, 220, 300),
  'guess-toy': rect(560, 100, 180, 180),
  replay: rect(1110, 30, 160, 160),
  'toy-star-red': rect(265, 215, 130, 130),
  'toy-circle-red': rect(405, 215, 130, 130),
  'toy-square-blue': rect(265, 365, 130, 130),
  'toy-circle-blue': rect(405, 365, 130, 130),
};

/** The centre of a target rect; scene objects are placed on their centre. */
export const centerOf = (target: TargetRect): { x: number; y: number } => ({
  x: target.x + target.width / 2,
  y: target.y + target.height / 2,
});