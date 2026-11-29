import type { Page } from '@playwright/test';

import { hashPin, type PinCredential } from '../../src/shell/pin';
import { DEFAULT_PIN, seedSettingsAndReload } from '../fixtures';
import { pressAndHoldGear, type GearHoldWait } from '../support/gate';
import { tapSplashToHub } from '../support/navigation';

/**
 * Deterministic parent-gate controls for the platform suite (step 23; CK-17).
 *
 * The shared fixtures cover real-time holds and the stored-credential opener.
 * These add the two cases the platform specs need: an exact fake-clock hold at
 * the 3 000 ms boundary, and seeding a real PBKDF2 credential so the gate's
 * verify path runs without paying the slow first-run hold.
 */

/** A fixed instant for the frozen clock; the value itself is irrelevant. */
const FROZEN_TIME = new Date('2026-01-01T00:00:00.000Z');

/** Pausing must target a future instant; install time has already moved on. */
const FROZEN_PAUSE_TIME = new Date(FROZEN_TIME.getTime() + 60_000);

/**
 * Installs Playwright's fake clock and pauses it immediately.
 *
 * `install()` alone still lets fake time flow with real time, so the ~75 ms
 * spent moving the mouse would push a 2 999 ms hold past the threshold.
 * Pausing freezes `performance.now()` and the timer queue until the spec
 * advances them explicitly.
 */
export const installFrozenClock = async (page: Page): Promise<void> => {
  await page.clock.install({ time: FROZEN_TIME });
  await page.clock.pauseAt(FROZEN_PAUSE_TIME);
};

/** Advances the frozen clock by exactly the requested hold. */
const fastForwardClock: GearHoldWait = (page, holdMs) => page.clock.fastForward(holdMs);

/**
 * Presses the gear, advances the frozen clock by exactly `holdMs`, then
 * releases.
 *
 * A real `waitForTimeout` cannot pin the 2 999 ms boundary: scheduling jitter
 * routinely pushes the actual hold past 3 000 ms. With the frozen clock the
 * gate's `performance.now()` and activation timer observe exactly the
 * requested duration. The pointer sequence itself belongs to
 * `pressAndHoldGear`; only the wait strategy differs from a real-time hold.
 */
export const holdGearWithClock = async (page: Page, holdMs: number): Promise<void> => {
  await pressAndHoldGear(page, holdMs, fastForwardClock);
};

/** Derived once per worker; repeated tests must not pay 210k PBKDF2 in Node. */
let cachedCredential: Promise<PinCredential> | null = null;

/** The production PBKDF2 credential for the default test PIN. */
const defaultCredential = (): Promise<PinCredential> =>
  (cachedCredential ??= hashPin(DEFAULT_PIN));

/**
 * Seeds a real PIN credential and reloads so the gate verifies against it.
 *
 * The credential is produced by the shipped PBKDF2 hasher, so the verify path
 * under test is identical to first-run setup; only the slow first-run hold is
 * skipped, which is what the step-20 seed helper and risk notes prescribe.
 */
export const seedDefaultPinAndReload = async (page: Page): Promise<void> => {
  await seedSettingsAndReload(page, { pin: await defaultCredential() });
};

/** Taps the splash on an already-booted page and waits for the clubhouse. */
export const enterClubhouse = async (page: Page): Promise<void> => {
  await tapSplashToHub(page);
};