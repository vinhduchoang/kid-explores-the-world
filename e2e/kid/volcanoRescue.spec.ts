import { expect, test } from '@playwright/test';

import { RESCUE_WORD_IDS } from '../../src/games/volcano-rescue/content/words';
import { waitForBridge } from '../fixtures';
import { getProfile } from '../platform/platformBridge';
import { enterGame, seedStoryProfileAndReload, STORY_GAME_IDS } from '../support/kidFlow';
import {
  aimRescueSpray, collectRescueTrailParts, completeRescueCelebration, connectRescueHose,
  crossTheAnimalsAndRideTheCart, driveRescueTruck, dropRescuePartOnWrongSlot, findRescueWrench,
  placeRescueTruckParts, playRescueToFirstRound, playRescueToLavaFront, refillRescueTank,
  replayRescueStory, sprayRescueFirstRound, sprayRescueLaterRound, talkToOngTam, testRescuePump,
  wakeTheMountain,
} from '../support/kidVolcanoRescueScenarios';
import {
  expectRescueGardenCards, expectRescueSave, readRescueSave,
} from '../support/kidVolcanoRescueEvidence';
import {
  expectRescueStars, openRescue, rescueState, tapRescueTarget, waitForRescue, waitForRescueStep,
} from '../support/kidVolcanoRescue';
import { expectRectsMeetTouchTarget, hubStationRects } from '../support/kidTouchTargets';
import { gotoHub, returnHome, stationIds, tapSplashToHub } from '../support/navigation';

/**
 * Volcano Rescue story lane (step 10; CK-1, CK-3, CK-6, CK-7, CK-8, CK-10,
 * CK-12, CK-35). Every assertion reads the bridge snapshot, the guide overlay,
 * a DOM word card, or the stored save; canvas input goes through the shared
 * owners at the guide's own rects, so no wait is a guessed duration.
 */

test.describe.configure({ timeout: 240_000 });

test('the fourth story game launches from the four-game even row', async ({ page }) => {
  expect([...STORY_GAME_IDS] as string[]).toContain('volcano-rescue');

  await seedStoryProfileAndReload(page);
  await gotoHub(page);
  await waitForBridge(page);

  // Two duplicate hosts (Cog twice, Pip twice) keep the hub on its designed
  // even station row; the fourth game must not drop or overlap a station.
  const hub = page.getByTestId('hub-screen');
  await expect(hub).toHaveAttribute(
    'data-hub-stations',
    'shadow-puppet teach-cog volcano volcano-rescue',
  );
  await expect(hub).toHaveAttribute('data-hub-station-hosts', 'cog cog pip pip');

  const rects = await hubStationRects(page, await stationIds(page));
  expect(new Set(rects.map((station) => Math.round(station.rect.y))).size).toBe(1);
  await expectRectsMeetTouchTarget(rects, 'four story hub stations');

  await enterGame(page, 'volcano-rescue');
  await waitForRescue(page, 'the rescue never started playing', (state) =>
    state.status === 'playing',
  );
  await waitForRescueStep(page, 'ch1-talk');
  await returnHome(page);
  await expect(page.getByTestId('hub-screen')).toBeVisible();
});

test('three zones, six words, and a celebration gated behind the third round', async ({
  page,
}) => {
  await openRescue(page);

  const zones = await playRescueToLavaFront(page);
  expect(zones).toEqual(['village', 'repair-station', 'lava-front']);
  await waitForRescueStep(page, 'ch3-aim');

  await aimRescueSpray(page);
  await sprayRescueFirstRound(page);
  const afterFirst = await rescueState(page);
  expect(afterFirst).toMatchObject({ roundsDone: 1, beat: 'ch3-spray', badgeEarned: false });

  await refillRescueTank(page);
  await sprayRescueLaterRound(page, 2);
  const afterSecond = await rescueState(page);
  expect(afterSecond).toMatchObject({ roundsDone: 2, beat: 'ch3-spray', badgeEarned: false });

  await refillRescueTank(page);
  await sprayRescueLaterRound(page, 3);
  const afterThird = await rescueState(page);
  // The third round opens the celebration, but the badge waits for its beat.
  expect(afterThird).toMatchObject({ roundsDone: 3, beat: 'celebration-bread' });
  expect(afterThird.badgeEarned).toBe(false);

  const beats = await completeRescueCelebration(page);
  expect(beats).toEqual([
    'celebration-bread', 'celebration-animals', 'celebration-apology',
    'celebration-badge', 'complete',
  ]);

  const finished = await rescueState(page);
  expect(finished.badgeEarned).toBe(true);
  expect(finished.stamps).toEqual([1, 2, 3]);
  // The earned badge is a persisted record, not only an in-memory flag.
  await expectRescueSave(page, { badgeEarned: true });
  await expectRescueStars(page, 3);

  // Every find-it answer enters the Word Garden once and keeps its heard hit.
  const exposures = (await getProfile(page)).wordExposures;
  for (const wordId of RESCUE_WORD_IDS) {
    const found = exposures.filter((entry) => entry.wordId === wordId && entry.type === 'found');
    const heard = exposures.some((entry) => entry.wordId === wordId && entry.type === 'heard');
    expect(found, wordId).toHaveLength(1);
    expect(heard, wordId).toBe(true);
  }

  await replayRescueStory(page);
  const replayed = await rescueState(page);
  expect(replayed).toMatchObject({ chapter: 1, beat: 'ch1-arrival', badgeEarned: true });
  await expectRescueStars(page, 3);

  await returnHome(page);
  await expectRescueGardenCards(page);
});

test('a wrong-part drop changes nothing and the playthrough still completes', async ({
  page,
}) => {
  await openRescue(page);
  await talkToOngTam(page);
  await wakeTheMountain(page);
  await crossTheAnimalsAndRideTheCart(page);
  await collectRescueTrailParts(page);
  await findRescueWrench(page);

  const before = await rescueState(page);
  await dropRescuePartOnWrongSlot(page);

  const after = await rescueState(page);
  expect(after.parts).toEqual(before.parts);
  expect(after.beat).toBe('ch2-assembly');
  expect(after.stamps).toEqual(before.stamps);
  expect(await page.getByTestId('word-card').count()).toBe(0);
  await expect(page.getByTestId('game-napping')).toHaveCount(0);
  await placeRescueTruckParts(page);
  await connectRescueHose(page);
  await testRescuePump(page);
  await driveRescueTruck(page);
  await aimRescueSpray(page);
  await sprayRescueFirstRound(page);
  await refillRescueTank(page);
  await sprayRescueLaterRound(page, 2);
  await refillRescueTank(page);
  await sprayRescueLaterRound(page, 3);
  await completeRescueCelebration(page);

  const finished = await rescueState(page);
  expect(finished.badgeEarned).toBe(true);
  await expectRescueStars(page, 3);
  await expect(page.getByTestId('game-napping')).toHaveCount(0);
});

test('the resume recap restores the chapter, beat, parts, and round', async ({ page }) => {
  await openRescue(page);
  await playRescueToFirstRound(page);
  await expectRescueSave(page, {
    chapter: 3,
    zone: 'lava-front',
    beat: 'ch3-spray',
    parts: ['wheels', 'hose', 'tank', 'pump'],
    roundsDone: 1,
    chaptersDone: [1, 2],
  });

  await page.reload();
  await waitForBridge(page);
  await tapSplashToHub(page);
  await enterGame(page, 'volcano-rescue');
  await waitForRescueStep(page, 'recap');

  expect((await rescueState(page)).recapPicturesVisible).toBe(true);
  // The three recap pictures are stamped from the saved chapters the continue
  // press restores; the saved record is that same stamp source.
  expect((await readRescueSave(page))?.chaptersDone).toEqual([1, 2]);

  // The recap card sits under the guide bubble's band; tap its clear top edge.
  await tapRescueTarget(page, 'recap-continue', 0.2);
  await waitForRescue(page, 'the saved run was not restored', (state) =>
    state.chapter === 3 &&
    state.beat === 'ch3-spray' &&
    state.roundsDone === 1 &&
    state.parts.length === 4,
  );

  const restored = await rescueState(page);
  expect(restored.parts).toEqual(['wheels', 'hose', 'tank', 'pump']);
  expect(restored.stamps).toEqual([1, 2]);
  expect(restored.recapPicturesVisible).toBe(false);
  // The spray loop resumes with an empty tank, so the refill prompt returns.
  await waitForRescueStep(page, 'ch3-refill');
});