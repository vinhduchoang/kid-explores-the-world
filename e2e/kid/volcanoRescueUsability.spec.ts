import { expect, test } from '@playwright/test';

import { RESCUE_LINES } from '../../src/games/volcano-rescue/content/lines';
import { getTargetRect } from '../fixtures';
import { readGuideState, STEP_TIMEOUT_MS } from '../support/kidFlow';
import { getSpokenUtterances } from '../support/speech';
import { emulateReducedMotion } from '../support/kidUsability';
import {
  expectRescueStars,
  findRescueWordCard,
  openRescue,
  rescueState,
  sprayRescueRound,
  tapRescueTarget,
  waitForRescue,
  waitForRescueStep,
} from '../support/kidVolcanoRescue';
import {
  captureRescueRegion,
  expectRescueRegionChanged,
  expectRescueSteamRiseAbsent,
  expectRescueTargetsMeetTouchTarget,
  RESCUE_LAVA_BODY_REGION,
  RESCUE_STEAM_RISE_REGION,
} from '../support/kidVolcanoRescueEvidence';
import {
  aimRescueSpray,
  crossTheAnimalsAndRideTheCart,
  repairRescueTruckAndDrive,
  talkToOngTam,
  wakeTheMountain,
} from '../support/kidVolcanoRescueScenarios';
import { setViewport, VIEWPORT_4X3 } from '../support/navigation';

/**
 * Volcano Rescue accessibility lanes (step 10; CK-16, CK-17, CK-18).
 *
 * Targets are measured from the bridge rects at the documented 4:3 reference,
 * reduced motion is emulated before the mount because the scene reads the
 * media query once, and rendered frames prove the decoration/feedback split.
 * Dialogue is proven through the shared speech fake and the guide's replay
 * bubble; a critical step's escalation is proven through the guide overlay.
 */

test.describe.configure({ timeout: 240_000 });

test('every named rescue target meets the 96 CSS pixel minimum at 4:3', async ({ page }) => {
  await setViewport(page, VIEWPORT_4X3);
  await openRescue(page);
  await waitForRescueStep(page, 'ch1-talk');
  await expectRescueTargetsMeetTouchTarget(page);
});

test('reduced motion removes the rumble and steam rise while the lava darkens', async ({
  page,
}) => {
  await emulateReducedMotion(page);
  await openRescue(page);
  await talkToOngTam(page);

  // The rumble decoration rotates the mountain sprite; the guide rect resolves
  // that sprite's live bounds, so a constant width across the eruption proves
  // the decorative shake stayed off (CK-17).
  const mountainBefore = await getTargetRect(page, 'mountain');
  await wakeTheMountain(page);

  const widths = new Set<number>();
  await expect
    .poll(
      async () => {
        widths.add(Math.round((await getTargetRect(page, 'mountain')).width));
        return (await rescueState(page)).beat === 'ch1-crossing';
      },
      { timeout: STEP_TIMEOUT_MS, message: 'the eruption reveal never settled' },
    )
    .toBe(true);
  expect([...widths], 'the rumble decoration moved the mountain.').toEqual([
    Math.round(mountainBefore.width),
  ]);

  await crossTheAnimalsAndRideTheCart(page);
  await repairRescueTruckAndDrive(page);
  await aimRescueSpray(page);

  const lavaBefore = await captureRescueRegion(page, RESCUE_LAVA_BODY_REGION);
  const riseBefore = await captureRescueRegion(page, RESCUE_STEAM_RISE_REGION);
  await waitForRescueStep(page, 'ch3-spray');
  await sprayRescueRound(page, 1);

  // The round commit starts the transient plume; the steam column is sampled
  // across the authored lifetimes BEFORE the word cards consume the window,
  // so a rise regression must show up in the settled frames (the repo rule:
  // transient-animation assertions sample inside the effect's lifetime).
  await expectRescueSteamRiseAbsent(
    page,
    riseBefore,
    'the steam plume rose under reduced motion.',
  );

  await findRescueWordCard(page, 'steam');
  await findRescueWordCard(page, 'cool');
  // The functional feedback still plays: the lava body darkens for round one.
  await expectRescueRegionChanged(
    page,
    RESCUE_LAVA_BODY_REGION,
    lavaBefore,
    'the functional lava darkening did not play under reduced motion.',
  );
  // Chapters one and two already awarded their stars; the third waits for
  // the badge beat, so the round-one run holds two.
  await expectRescueStars(page, 2);
});

test('dialogue lines are spoken through the guide and the replay bubble repeats them', async ({
  page,
}) => {
  await openRescue(page);
  await waitForRescueStep(page, 'ch1-talk');

  const prompt = RESCUE_LINES.ch1TalkPrompt;
  const guide = await readGuideState(page);
  expect(guide.line).toEqual({ display: prompt.display, mother: prompt.mother });

  await expect.poll(
    async () => (await getSpokenUtterances(page)).some((utterance) => utterance.text === prompt.mother),
    { timeout: STEP_TIMEOUT_MS, message: 'the guide never spoke the authored mother line' },
  ).toBe(true);

  await expect(page.getByTestId('replay-bubble')).toBeVisible();
  await page.getByTestId('replay-bubble').click();
  await expect.poll(
    async () =>
      (await getSpokenUtterances(page)).filter((utterance) => utterance.text === prompt.display).length,
    { timeout: STEP_TIMEOUT_MS, message: 'the replay bubble never repeated the display sentence' },
  ).toBeGreaterThan(0);
});

test('idling at a critical step escalates and the step waits for the child', async ({
  page,
}) => {
  await openRescue(page);
  await waitForRescueStep(page, 'ch1-talk');

  const prompt = RESCUE_LINES.ch1TalkPrompt;
  const repeatDisplay = prompt.repeat?.display;

  // 6 s: a shorter repeat plus the target pulse.
  await expect
    .poll(
      async () => {
        const guide = await readGuideState(page);
        return guide.pulsing && guide.line?.display === repeatDisplay;
      },
      { timeout: STEP_TIMEOUT_MS, message: 'the 6 s repeat and pulse never showed' },
    )
    .toBe(true);

  // 12 s: the ghost-hand demonstration; a critical step never auto-advances.
  await expect
    .poll(async () => (await readGuideState(page)).ghostHand, {
      timeout: STEP_TIMEOUT_MS,
      message: 'the ghost-hand demonstration never showed',
    })
    .toBe(true);

  const idle = await rescueState(page);
  expect(idle.beat).toBe('ch1-arrival');
  expect(idle.activeStepIds).toContain('ch1-talk');
  expect((await readGuideState(page)).cheered).toBe(false);
  await expect(page.getByTestId('game-napping')).toHaveCount(0);

  // The step stayed available: the child can still act and the story moves on.
  await tapRescueTarget(page, 'context-button');
  await waitForRescueStep(page, 'ch1-mountain');
  await waitForRescue(page, 'the talked-to-Ông-Tám beat never committed', (state) =>
    state.beat !== 'ch1-arrival',
  );
});
