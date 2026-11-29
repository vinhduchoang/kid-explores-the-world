import { expect, type Page } from '@playwright/test';

import { getSettings } from '../platform/platformBridge';
import { waitForBridge } from './bridge';
import { gotoHub } from './navigation';
import { centreOf } from './pointerGeometry';

/**
 * Parent-gate helpers (step 20; CK-17).
 *
 * The PIN is always entered through the shipped keypad, so the credential is
 * hashed by the production PBKDF2 path rather than a test-only shortcut. A
 * helper that needs a PIN existing calls `setupPin`; the rest assume one does.
 */

/** The pin every helper uses unless a spec passes its own. */
export const DEFAULT_PIN = '1234';

/** The production hold duration (`HOLD_DURATION_MS` in `useHoldToActivate.ts`). */
const PARENT_HOLD_MS = 3_000;

/**
 * Extra hold time past the threshold so pointer-up cannot race the activation
 * timer.
 *
 * The shipped gate is a real 3 000 ms timer; under four parallel Playwright
 * workers the page's main thread can be busy enough that a 250 ms settle
 * occasionally releases the pointer first. One extra second keeps every
 * real-time helper deterministic without changing the shipped threshold — the
 * 2 999/3 000 boundary itself is pinned with Playwright's frozen clock in the
 * platform parent-gate spec.
 */
const HOLD_MARGIN_MS = 1_000;

/** The centre of the parent gear, failing loudly when it is not rendered. */
export const parentGearCentre = async (page: Page): Promise<{ x: number; y: number }> => {
  const box = await page.getByTestId('parent-gate-gear').boundingBox();
  if (box === null) {
    throw new Error('The parent gear is not visible.');
  }
  return centreOf(box);
};

/**
 * How the hold between `mouse.down` and `mouse.up` elapses.
 *
 * Most lanes use the real timer; only the 2 999/3 000 boundary needs Playwright's
 * frozen clock, so only the wait is a strategy.
 */
export type GearHoldWait = (page: Page, holdMs: number) => Promise<void>;

/** The real-time wait used unless a frozen-clock spec supplies its own. */
const waitInRealTime: GearHoldWait = (page, holdMs) => page.waitForTimeout(holdMs);

/**
 * Presses and holds the clubhouse gear for the requested duration.
 *
 * This is the single owner of the gear pointer sequence (`move → down → wait →
 * up`); only the wait strategy varies. No assertion is made, so a boundary
 * spec holds 2 999 ms and proves the gate stays closed; `holdParentGear` asserts the pad.
 */
export const pressAndHoldGear = async (
  page: Page,
  holdMs: number = PARENT_HOLD_MS + HOLD_MARGIN_MS,
  wait: GearHoldWait = waitInRealTime,
): Promise<void> => {
  const centre = await parentGearCentre(page);
  await page.mouse.move(centre.x, centre.y);
  await page.mouse.down();
  await wait(page, holdMs);
  await page.mouse.up();
};

/** Holds the gear long enough to open the PIN pad. */
export const holdParentGear = async (
  page: Page,
  holdMs: number = PARENT_HOLD_MS + HOLD_MARGIN_MS,
): Promise<void> => {
  await pressAndHoldGear(page, holdMs);
  await expect(page.getByTestId('pin-pad')).toBeVisible();
};

/**
 * Types one PIN on the open keypad, one 96 px key at a time.
 *
 * The click is dispatched rather than sent as a pointer click, so the shipped
 * React key handler and the production PBKDF2 path still run without generating
 * a `mousedown`. This is belt-and-braces: the hub (`ClubhouseGame.ts`) and both
 * game scene configs set `input.windowEvents: false`, so Phaser no longer
 * mirrors page `mousedown`s into a scene, and dispatching keeps the helper
 * independent of that scene setting even if a future scene re-enables it.
 */
export const enterPin = async (page: Page, pin: string): Promise<void> => {
  for (const digit of pin) {
    await page.getByTestId(`pin-key-${digit}`).dispatchEvent('click');
  }
};

/**
 * Completes whatever the open pad asks for: first-run `set` needs the PIN twice
 * (set then confirm), while `verify` needs it once.
 *
 * The pad's own `data-mode` is the contract, so the same helper answers a
 * first-run pad and a pad verifying an already stored credential. This is the
 * single owner of that sequencing, including for the bridge-less lanes.
 */
export const submitPinPad = async (
  page: Page,
  pin: string = DEFAULT_PIN,
): Promise<void> => {
  const mode = await page.getByTestId('pin-pad').getAttribute('data-mode');
  await enterPin(page, pin);
  if (mode === 'set') {
    await enterPin(page, pin);
  }
};

/** The question an open PIN pad asks; `set` is the first-run pad. */
export type PinPadMode = 'set' | 'verify' | 'confirm';

/** Options for the shared parent-area opener. */
export type ParentAreaOptions = {
  /**
   * `navigate` boots a fresh clubhouse through `gotoHub`; `already-on-hub`
   * asserts the clubhouse is on screen and never navigates.
   */
  location?: 'navigate' | 'already-on-hub';
  /**
   * The question the open pad must ask before any digit is typed. A first-run
   * pad asks `set`, a stored credential asks `verify`; omitting this lets
   * `submitPinPad` answer whichever question the shipped pad is asking.
   */
  expectedPadMode?: PinPadMode;
};

/**
 * Answers the open pad and waits for the parent area.
 *
 * The caller owns the hold, which is what the frozen-clock boundary specs
 * need. Pinning `expectedPadMode` turns a hydration regression (a `set` pad
 * where a stored credential was expected) into its own readable failure.
 */
export const answerParentGate = async (
  page: Page,
  pin: string = DEFAULT_PIN,
  expectedPadMode?: PinPadMode,
): Promise<void> => {
  if (expectedPadMode !== undefined) {
    await expect(page.getByTestId('pin-pad')).toHaveAttribute('data-mode', expectedPadMode);
  }
  await submitPinPad(page, pin);
  await expect(page.getByTestId('parent-area')).toBeVisible();
};

/**
 * Opens the parent area, either from a fresh clubhouse or the one on screen.
 *
 * This is the single owner of the hold-and-answer sequence. The production
 * preview lanes have no E2E bridge and are already on their clubhouse, so the
 * start location is a parameter instead of a second helper.
 */
export const openParentArea = async (
  page: Page,
  pin: string = DEFAULT_PIN,
  { location = 'navigate', expectedPadMode }: ParentAreaOptions = {},
): Promise<void> => {
  if (location === 'already-on-hub') {
    await expect(page.getByTestId('hub-screen')).toBeVisible();
  } else {
    await gotoHub(page);
  }

  await holdParentGear(page);
  await answerParentGate(page, pin, expectedPadMode);
};

/**
 * Ensures a first-run PIN exists and returns to the clubhouse.
 *
 * Idempotent: when a credential is already stored (for example after a seeded
 * profile and reload), it does nothing. Setup itself goes through the gate, so
 * the production hash path runs.
 */
export const setupPin = async (page: Page, pin: string = DEFAULT_PIN): Promise<void> => {
  await gotoHub(page);
  await waitForBridge(page);

  const hasPin = (await getSettings(page)).pin !== undefined;
  if (hasPin) {
    return;
  }

  await openParentArea(page, pin, {
    location: 'already-on-hub',
    expectedPadMode: 'set',
  });
  await page.getByTestId('parent-area-close').click();
  await expect(page.getByTestId('hub-screen')).toBeVisible();
};