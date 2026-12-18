import { createDevLogger } from './devLogger';
import type { TargetRect } from './types';

/** A broken target resolver's development trace, tagged for the contract seam. */
const logDev = createDevLogger('contract');

/**
 * Phaser `Scale.FIT` letterbox geometry, in pure arithmetic.
 *
 * There are two coordinate spaces and this module is the only bridge:
 * - game space: the fixed design surface (for example 1280x720) that game code
 *   uses for every sprite and target;
 * - viewport space: CSS pixels measured from the page origin, which is what the
 *   DOM guide overlay positions bubbles, pulses, and ghost hands against.
 *
 * No DOM and no Phaser import: the same math runs in unit tests, the overlay,
 * and the E2E bridge.
 */

/** Inputs for `gameRectToViewport`: the design surface and the measured canvas. */
export type FitOptions = {
  /** Game design width in game-space pixels. */
  baseWidth: number;
  /** Game design height in game-space pixels. */
  baseHeight: number;
  /** Canvas position and size, in viewport CSS pixels. */
  canvasRect: TargetRect;
};

/** A rect with no area, used when a target cannot be resolved. */
const emptyRect = (): TargetRect => ({ x: 0, y: 0, width: 0, height: 0 });

/** Guards against `null`, missing fields, and `NaN`/infinite coordinates. */
const isTargetRect = (value: unknown): value is TargetRect => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const rect = value as Record<string, unknown>;
  return (
    Number.isFinite(rect['x']) &&
    Number.isFinite(rect['y']) &&
    Number.isFinite(rect['width']) &&
    Number.isFinite(rect['height'])
  );
};

/**
 * Resolves a target that may be supplied directly or as a resolver.
 *
 * Resolvers are re-evaluated on every call because targets move (a pulsing
 * button, a canvas resize). Evaluation is defensive: a resolver that throws or
 * returns a malformed value yields an empty rect, so a broken game cannot crash
 * the guide overlay that is drawn on top of it. A throwing resolver is still
 * reported in development, where the broken target should be noticed and fixed;
 * production stays silent.
 */
export const resolveRect = (target: TargetRect | (() => TargetRect)): TargetRect => {
  try {
    const resolved: unknown = typeof target === 'function' ? target() : target;
    return isTargetRect(resolved) ? resolved : emptyRect();
  } catch (error) {
    logDev('Target resolver threw; using an empty rect.', error);
    return emptyRect();
  }
};

/**
 * Maps a game-space rect to viewport CSS pixels for a `Scale.FIT` canvas.
 *
 * Phaser keeps the game aspect ratio by picking the smaller of the two axis
 * ratios; the leftover canvas space is letterboxed evenly on both sides of the
 * constrained axis. The canvas' own page position is added last, so the result
 * can be used directly as overlay coordinates.
 */
export const gameRectToViewport = (gameRect: TargetRect, options: FitOptions): TargetRect => {
  const { baseWidth, baseHeight, canvasRect } = options;
  const scale = Math.min(canvasRect.width / baseWidth, canvasRect.height / baseHeight);
  const letterboxX = (canvasRect.width - baseWidth * scale) / 2;
  const letterboxY = (canvasRect.height - baseHeight * scale) / 2;

  return {
    x: canvasRect.x + letterboxX + gameRect.x * scale,
    y: canvasRect.y + letterboxY + gameRect.y * scale,
    width: gameRect.width * scale,
    height: gameRect.height * scale,
  };
};