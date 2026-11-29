import { expect, type Locator } from '@playwright/test';

import type { TargetRect } from '../../src/platform/contract/types';

/**
 * The one owner for a Phaser canvas's viewport box (step 24; CK-19, CK-20).
 *
 * The hub, the play surface, and the usability audit all read the same box
 * from a canvas locator; they differ only in how long the canvas takes to
 * settle. Keeping the null-box failure here means every lane reports the same,
 * readable error instead of restating the check.
 */

/** How the canvas must be ready before its box is trusted. */
export type CanvasReadiness =
  /** Read the box now; the caller has already waited for the canvas. */
  | 'immediate'
  /** Wait for the canvas to be visible, then read its box. */
  | 'visible'
  /** Poll while a booting Phaser scene may still swap its canvas. */
  | 'boot-swap';

const readCanvasRect = async (canvas: Locator, label: string): Promise<TargetRect> => {
  const box = await canvas.boundingBox();
  if (box === null) {
    throw new Error(`The ${label} canvas has no bounding box.`);
  }
  return box;
};

/**
 * Polls the box until it exists.
 *
 * Visibility is only an instant of proof: Phaser can replace its canvas while a
 * scene boots, so one `boundingBox()` read can race that swap and return null.
 * Polling the box is a state wait, not a fixed sleep.
 */
const pollCanvasRect = async (canvas: Locator, label: string): Promise<TargetRect> => {
  let box: TargetRect | null = null;

  await expect
    .poll(
      async () => {
        box = await canvas.boundingBox();
        return box !== null;
      },
      { message: `The ${label} canvas never produced a bounding box.` },
    )
    .toBe(true);

  if (box === null) {
    throw new Error(`The ${label} canvas has no bounding box.`);
  }
  return box;
};

/**
 * Reads one canvas's viewport box after waiting as its lane requires.
 *
 * `label` names the canvas in failures (for example `clubhouse` or a game ID).
 */
export const canvasViewportRect = async (
  canvas: Locator,
  label: string,
  { readiness = 'immediate' }: { readiness?: CanvasReadiness } = {},
): Promise<TargetRect> => {
  if (readiness === 'boot-swap') {
    return pollCanvasRect(canvas, label);
  }
  if (readiness === 'visible') {
    await expect(canvas).toBeVisible();
  }
  return readCanvasRect(canvas, label);
};