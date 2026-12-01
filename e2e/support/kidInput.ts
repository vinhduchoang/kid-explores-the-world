import type { CDPSession, Page } from '@playwright/test';

import type { TargetRect } from '../../src/platform/contract/types';
import { centreOf, dragPath } from './pointerGeometry';
import { nextFrame, nextFrames } from './pollUntil';

/** Re-exported so the existing kid-flow importers keep one frame-wait owner. */
export { nextFrame };

/**
 * Pointer input for the kid-flow specs (step 24; CK-20, CK-22).
 *
 * Every target rect comes from the E2E bridge in viewport CSS pixels, so no
 * spec hardcodes a canvas coordinate. Playwright's `touchscreen` only taps, so
 * a real touch drag goes through Chromium's DevTools touch protocol while the
 * mouse lane uses ordinary mouse events.
 */

/**
 * Turns on Chromium touch emulation and keeps the session attached.
 *
 * Phaser detects touch support once while booting, so a page loaded without
 * touch never creates its touch manager. Emulation therefore has to be active
 * before a reload, and detaching the session would clear it again. The caller
 * keeps the returned session until the touch flow is done.
 */
export const enableTouchEmulation = async (page: Page): Promise<CDPSession> => {
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setTouchEmulationEnabled', {
    enabled: true,
    maxTouchPoints: 1,
  });
  return session;
};

/** Taps one rect with the mouse, or one point inside it. */
export const mouseTap = async (
  page: Page,
  rect: TargetRect,
  point: { x: number; y: number } = centreOf(rect),
): Promise<void> => {
  await page.mouse.click(point.x, point.y);
};

/**
 * Holds one rect with the mouse for `holdMs`, then releases.
 *
 * The Volcano pressure step accumulates only while the pointer is down, so a
 * real hold must keep the button pressed for the whole duration.
 */
export const mouseHold = async (
  page: Page,
  rect: TargetRect,
  holdMs: number,
): Promise<void> => {
  const point = centreOf(rect);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.waitForTimeout(holdMs);
  await page.mouse.up();
  await nextFrames(page, 2);
};

/**
 * Drags with native touch events through the Chromium DevTools protocol.
 *
 * Touch emulation is page-wide, so its ownership must be explicit. When the
 * caller passes the session from `enableTouchEmulation`, emulation already
 * belongs to that caller's touch lane and this helper leaves it enabled. With
 * no session, the helper opens its own transient emulation and restores the
 * mouse lane afterwards. One rendered frame between touch events mirrors how a
 * finger movement reaches the canvas across game-loop ticks.
 */
export const touchDrag = async (
  page: Page,
  from: TargetRect,
  to: TargetRect,
  emulationSession?: CDPSession,
): Promise<void> => {
  const start = centreOf(from);
  const ownsEmulation = emulationSession === undefined;
  const session = emulationSession ?? (await page.context().newCDPSession(page));

  try {
    if (ownsEmulation) {
      await session.send('Emulation.setTouchEmulationEnabled', {
        enabled: true,
        maxTouchPoints: 1,
      });
    }
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: start.x, y: start.y, id: 1 }],
    });
    await nextFrame(page);

    for (const point of dragPath(start, centreOf(to))) {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: point.x, y: point.y, id: 1 }],
      });
      await nextFrame(page);
    }

    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    // Chromium derives the pointer release from `touchend`; two frames let the
    // compatibility pointer events reach Phaser before emulation is restored.
    await nextFrames(page, 2);
  } finally {
    if (ownsEmulation) {
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await session.detach();
    }
  }
};

/**
 * Holds one rect with native touch events for `holdMs`, then releases.
 *
 * A long press is the one new motor skill Volcano Lab teaches; the touch lane
 * proves the pressure step accumulates from a real finger, not only the mouse.
 */
export const touchHold = async (
  page: Page,
  rect: TargetRect,
  holdMs: number,
  emulationSession?: CDPSession,
): Promise<void> => {
  const point = centreOf(rect);
  const ownsEmulation = emulationSession === undefined;
  const session = emulationSession ?? (await page.context().newCDPSession(page));

  try {
    if (ownsEmulation) {
      await session.send('Emulation.setTouchEmulationEnabled', {
        enabled: true,
        maxTouchPoints: 1,
      });
    }
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: point.x, y: point.y, id: 1 }],
    });
    await page.waitForTimeout(holdMs);
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    // Chromium derives the pointer release from `touchend`; two frames let the
    // compatibility events reach Phaser before the caller detaches emulation.
    await nextFrames(page, 2);
  } finally {
    if (ownsEmulation) {
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await session.detach();
    }
  }
};