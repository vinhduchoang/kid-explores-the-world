import { expect, test, type Page } from '@playwright/test';

import { tapSplashToHub } from '../support/navigation';

/**
 * The splash tap unlocks Web Audio inside the gesture before the clubhouse
 * (CK-34).
 *
 * A page-level probe wraps the real `AudioContext` constructor. No context may
 * exist while the splash waits (autoplay policies would leave it suspended),
 * and tapping the splash must create exactly one context before the hub opens.
 * The unit suite proves the manager's resume path; this spec proves the real
 * gesture creates the browser context at the shipped moment.
 */

type AudioProbe = { created: number };

/** Installs the constructor probe before any app script runs. */
const installAudioProbe = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    const NativeAudioContext = window.AudioContext;
    const probe: AudioProbe = { created: 0 };
    (window as unknown as { sciencePupsAudioProbe: AudioProbe }).sciencePupsAudioProbe =
      probe;

    class ProbedAudioContext extends NativeAudioContext {
      constructor(options?: AudioContextOptions) {
        super(options);
        probe.created += 1;
      }
    }

    window.AudioContext = ProbedAudioContext as unknown as typeof AudioContext;
  });
};

/** Reads the probe; `0` means the splash has not unlocked audio yet. */
const readProbe = (page: Page): Promise<AudioProbe> =>
  page.evaluate(
    () => (window as unknown as { sciencePupsAudioProbe: AudioProbe }).sciencePupsAudioProbe,
  );

test('the splash tap unlocks audio before the clubhouse', async ({ page }) => {
  await installAudioProbe(page);
  await page.goto('/');
  await expect(page.getByTestId('splash-screen')).toBeVisible();

  // Nothing may create a context outside a user gesture: the hub's music must
  // wait for the tap, not attempt an autoplay-blocked context at boot.
  expect((await readProbe(page)).created).toBe(0);

  await tapSplashToHub(page);

  await expect.poll(async () => (await readProbe(page)).created).toBe(1);
});