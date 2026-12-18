import { type Locator, type Page } from '@playwright/test';

import { gameRectToViewport } from '../../src/platform/contract/geometry';
import type { TargetRect } from '../../src/platform/contract/types';
import { canvasViewportRect, type CanvasReadiness } from './canvasViewport';

/**
 * The one owner for design-space region screenshots of a game canvas.
 *
 * Shadow Puppet's audience-screen capture and Volcano Rescue's region checks
 * both snapshot a design-space rect through the shared FIT mapping, and the
 * rescue lane also samples one across a transient effect's lifetime. Keeping
 * both pipelines in one module means a mapping fix is one edit, never one per
 * game. Callers pass the DOM testids that sit above the canvas so a capture
 * is pure game pixels, never a guide bubble or word card.
 */

/** What one game's canvas needs before a design-space rect can be shot. */
export type DesignRegionCaptureOptions = {
  /** The game's design surface the rect lives in. */
  baseWidth: number;
  baseHeight: number;
  /** How the canvas must be ready before its box is trusted. */
  readiness?: CanvasReadiness;
  /** DOM testids hidden for the shot and restored afterwards. */
  hideOverlayTestIds?: readonly string[];
};

/** Toggles DOM overlays in one page pass; missing testids are a no-op. */
export const setOverlaysVisible = async (
  page: Page,
  testIds: readonly string[],
  visible: boolean,
): Promise<void> => {
  await page.evaluate(
    ({ testIds: targets, visible: shown }) => {
      for (const testId of targets) {
        const overlay = document.querySelector(`[data-testid="${testId}"]`);
        if (overlay instanceof HTMLElement) {
          overlay.style.visibility = shown ? '' : 'hidden';
        }
      }
    },
    { testIds, visible },
  );
};

/** A prepared region sampler; one call, one fresh canvas-region screenshot. */
export type RegionSample = () => Promise<Buffer>;

/**
 * Maps one design-space rect onto the canvas and returns a sampler that
 * screenshots it without re-reading the canvas box.
 *
 * The box and FIT mapping never change between frames of one lane, so batching
 * several samples through one prepared sampler avoids re-paying the geometry
 * cost per frame.
 */
export const createRegionSample = async (
  page: Page,
  canvas: Locator,
  label: string,
  designRect: TargetRect,
  options: DesignRegionCaptureOptions,
): Promise<RegionSample> => {
  const canvasRect = await canvasViewportRect(canvas, label, options);
  const rect = gameRectToViewport(designRect, {
    baseWidth: options.baseWidth,
    baseHeight: options.baseHeight,
    canvasRect,
  });
  const clip = {
    x: Math.floor(rect.x),
    y: Math.floor(rect.y),
    width: Math.ceil(rect.width),
    height: Math.ceil(rect.height),
  };
  return async (): Promise<Buffer> => page.screenshot({ clip });
};

/**
 * Screenshots one design-space rect of a game canvas once, with the named
 * DOM overlays hidden for the shot and restored afterwards.
 */
export const captureDesignRegion = async (
  page: Page,
  canvas: Locator,
  label: string,
  designRect: TargetRect,
  options: DesignRegionCaptureOptions,
): Promise<Buffer> => {
  const sample = await createRegionSample(page, canvas, label, designRect, options);
  const overlays = options.hideOverlayTestIds ?? [];
  await setOverlaysVisible(page, overlays, false);
  try {
    return await sample();
  } finally {
    await setOverlaysVisible(page, overlays, true);
  }
};