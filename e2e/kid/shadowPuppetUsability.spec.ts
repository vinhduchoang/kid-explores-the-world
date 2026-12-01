import { test } from '@playwright/test';

import { getTargetRect } from '../fixtures';
import {
  completeFestivalStep,
  dragFestivalTarget,
  openFestival,
  skipFestivalWordMoment,
  waitForFestival,
  waitForFestivalStep,
} from '../support/kidShadowPuppet';
import {
  captureAudienceScreen,
  emulateReducedMotion,
  expectAudienceScreenChanged,
  expectFestivalCanvasStill,
  expectFestivalTargetsMeetTouchTarget,
} from '../support/kidShadowPuppetEvidence';
import {
  playFestivalMissionOneViaBridge,
  playFestivalThroughRackViaBridge,
} from '../support/kidShadowPuppetScenarios';
import { dragWithMouse } from '../support/pointerDrag';
import { pointInRect } from '../support/pointerGeometry';

/**
 * Shadow Puppet Festival accessibility lanes (step 14; CK-18, HR-10).
 *
 * Targets are measured from the bridge rects that already include the FIT
 * scale, and reduced motion is emulated before the mount because the scene
 * reads the media query once. A still canvas proves the decorative loops are
 * off; the audience-screen diff proves the functional shadow scaling remains.
 */

test.describe.configure({ timeout: 180_000 });

test('every named festival target meets the 96 CSS pixel minimum', async ({ page }) => {
  await openFestival(page);
  await waitForFestivalStep(page, 'm1-lamp');
  await expectFestivalTargetsMeetTouchTarget(page);
});

test('a puppet can be grabbed anywhere inside its picture', async ({ page }) => {
  await openFestival(page);
  await playFestivalMissionOneViaBridge(page); // reaches m2-rabbit
  await waitForFestivalStep(page, 'm2-rabbit');

  const rabbit = await getTargetRect(page, 'puppet-rabbit');
  await dragWithMouse(page, rabbit, await getTargetRect(page, 'rabbit-middle'), {
    framePacing: 'game-loop',
    // Horizontally off-centre (outside the old left-half rect) but vertically
    // centred: Phaser preserves the grab offset, so a vertical offset would
    // shift the release off the home rail, and 80% down can land on the
    // interactive guide bubble at 16:9.
    startPoint: pointInRect(rabbit, 0.8, 0.5),
  });

  // The first rack exit opens the puppet word card at the commit; the
  // placement event applies once the card closes, so skip it before reading.
  await skipFestivalWordMoment(page, 'puppet');
  await waitForFestival(page, 'the off-centre grab never committed the rabbit', (state) =>
    state.placed.rabbit === 'bottom',
  );
});

test('reduced motion stops decorative loops while the shadow resize still applies', async ({
  page,
}) => {
  await emulateReducedMotion(page);
  await openFestival(page);
  await playFestivalThroughRackViaBridge(page);
  await waitForFestivalStep(page, 'm3-moon-size');

  // The lantern flicker and shadow sway are the only continuous loops; a still
  // canvas proves the reduced-motion branch disabled both.
  await expectFestivalCanvasStill(page, 'decorative motion ran under reduced motion.');

  const before = await captureAudienceScreen(page);
  await dragFestivalTarget(page, 'puppet-moon', 'moon-near-lamp');
  await waitForFestival(page, 'the moon size match never committed', (state) =>
    state.detents.moon === 'near-lamp',
  );
  await expectAudienceScreenChanged(
    page,
    before,
    'the shadow did not resize after the reduced-motion slide.',
  );

  await completeFestivalStep(page, 'm3-rabbit-size');
  await completeFestivalStep(page, 'm3-bell');
  await skipFestivalWordMoment(page, 'stage');
  await waitForFestival(page, 'the celebration never earned the badge', (state) =>
    state.badgeEarned,
  );
  await waitForFestivalStep(page, 'replay');
  // The sparkle burst is the only continuing celebration animation, so a still
  // canvas after the badge settles is the reduced-motion observable.
  await expectFestivalCanvasStill(page, 'a celebration burst kept animating.');
});