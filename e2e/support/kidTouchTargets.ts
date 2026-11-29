import { expect, type Page } from '@playwright/test';

import { meetsTouchTarget } from '../../src/platform/content/touchTarget';
import type { TargetRect } from '../../src/platform/contract/types';
import { getTargetRect } from './bridge';
import { hubStationViewportRects } from './navigation';

/**
 * The 96 px audit shared by the usability specs (step 24; CK-20).
 *
 * DOM controls are measured from their real bounding boxes. Phaser controls
 * live on the canvas, so they are measured from the bridge's viewport rects -
 * the same rects the guide points at, which includes the FIT scale.
 */

/** Every native or ARIA control a kid or parent can activate. */
export const INTERACTIVE_SELECTOR = [
  'button',
  'a[href]',
  'input',
  'select',
  'textarea',
  'summary',
  '[role="button"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="slider"]',
].join(', ');

/** One measured control, labelled for a readable failure. */
export type MeasuredControl = { label: string; width: number; height: number };

/** One labelled viewport rect, for rect-based (canvas) controls. */
export type MeasuredRect = { label: string; rect: TargetRect };

/** Collects every visible DOM control with its CSS-pixel size. */
export const collectDomControls = async (page: Page): Promise<MeasuredControl[]> =>
  page.evaluate((selector) => {
    return Array.from(document.querySelectorAll<HTMLElement>(selector))
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          rect.width > 0 &&
          rect.height > 0
        );
      })
      .map((element) => ({
        label: element.dataset.testid ?? element.getAttribute('aria-label') ?? element.tagName,
        width: element.getBoundingClientRect().width,
        height: element.getBoundingClientRect().height,
      }));
  }, INTERACTIVE_SELECTOR);

/** Asserts every visible DOM control on the current screen meets 96 px. */
export const expectDomControlsMeetTouchTarget = async (
  page: Page,
  scope: string,
): Promise<void> => {
  const controls = await collectDomControls(page);
  expect(controls.length, `No visible interactive control was found on ${scope}.`).toBeGreaterThan(0);

  for (const control of controls) {
    expect(
      meetsTouchTarget(control),
      `${scope}: ${control.label} is ${control.width}x${control.height} CSS px.`,
    ).toBe(true);
  }
};

/** Asserts every labelled viewport rect meets 96 px on both axes. */
export const expectRectsMeetTouchTarget = (
  rects: readonly MeasuredRect[],
  scope: string,
): void => {
  expect(rects.length, `No canvas target was measured on ${scope}.`).toBeGreaterThan(0);

  for (const { label, rect } of rects) {
    expect(
      meetsTouchTarget(rect),
      `${scope}: ${label} is ${rect.width}x${rect.height} CSS px.`,
    ).toBe(true);
  }
};

/** Reads bridge target rects for the given IDs. */
export const bridgeTargetRects = async (
  page: Page,
  targetIds: readonly string[],
): Promise<MeasuredRect[]> => {
  const measured: MeasuredRect[] = [];
  for (const id of targetIds) {
    measured.push({ label: id, rect: await getTargetRect(page, id) });
  }
  return measured;
};

/**
 * Measures the enabled station hit areas from the same pure layout and FIT
 * mapping the hub scene draws. `navigation.ts` owns that mapping; this helper
 * only labels each rect for the touch-target audit.
 */
export const hubStationRects = async (
  page: Page,
  stationIds: readonly string[],
): Promise<MeasuredRect[]> =>
  (await hubStationViewportRects(page, stationIds)).map(({ gameId, rect }) => ({
    label: `station ${gameId}`,
    rect,
  }));

/** Asserts the screen exposes no text-entry control (kid flows stay reading-free). */
export const expectNoTextEntry = async (page: Page, scope: string): Promise<void> => {
  const count = await page.evaluate(
    () => document.querySelectorAll('input, textarea').length,
  );
  expect(count, `${scope} exposes ${count} text-entry control(s).`).toBe(0);
};