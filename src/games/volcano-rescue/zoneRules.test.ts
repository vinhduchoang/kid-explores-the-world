import { describe, expect, it } from 'vitest';

import { afterChapterOne, afterRescue, atLavaFront, run } from './__fixtures__/storyFixtures';
import { createStoryState } from './storyMachine';
import {
  ZONE_OF_CHAPTER,
  ZONE_TRANSFERS,
  ZONES,
  chapterOfZone,
  transferFrom,
  zoneForChapter,
} from './zoneRules';

/**
 * Zone ownership and the travel gates (CK-3, BR-RESCUE-03).
 *
 * The village belongs to chapter 1, the repair station to chapter 2, and the
 * lava front to chapter 3; the cart ride unlocks the repair station and the
 * truck drive unlocks the lava front, each a story beat rather than a scene
 * switch.
 */

describe('chapter-to-zone ownership', () => {
  it('maps the three chapters to the three zones in order', () => {
    expect(ZONES).toEqual(['village', 'repair-station', 'lava-front']);
    expect(zoneForChapter(1)).toBe('village');
    expect(zoneForChapter(2)).toBe('repair-station');
    expect(zoneForChapter(3)).toBe('lava-front');
    expect(ZONE_OF_CHAPTER).toEqual({ 1: 'village', 2: 'repair-station', 3: 'lava-front' });
  });

  it('inverts the map for the gate lookups', () => {
    expect(chapterOfZone('village')).toBe(1);
    expect(chapterOfZone('repair-station')).toBe(2);
    expect(chapterOfZone('lava-front')).toBe(3);
  });
});

describe('the authored travel gates', () => {
  it('records the two transfers in travel order', () => {
    expect(ZONE_TRANSFERS.map((transfer) => [transfer.travel, transfer.from, transfer.to])).toEqual([
      ['cart-ride', 'village', 'repair-station'],
      ['truck-drive', 'repair-station', 'lava-front'],
    ]);
    expect(transferFrom('village')?.travel).toBe('cart-ride');
    expect(transferFrom('repair-station')?.travel).toBe('truck-drive');
    expect(transferFrom('lava-front')).toBeUndefined();
  });

  it('flips the machine zone exactly at the travel commits', () => {
    expect(createStoryState().zone).toBe('village');

    const atRepair = run(afterRescue(), [{ type: 'cartRideStarted' }]).state;
    expect(atRepair).toMatchObject({ chapter: 2, zone: 'repair-station' });

    expect(atLavaFront()).toMatchObject({ chapter: 3, zone: 'lava-front' });
  });

  it('keeps the lava front closed until the truck drive', () => {
    const stuck = run(afterChapterOne(), [
      { type: 'partCollected', part: 'wheels' },
      { type: 'partCollected', part: 'hose' },
      { type: 'partCollected', part: 'tank' },
    ]).state;
    expect(stuck.zone).toBe('repair-station');
    expect(atLavaFront().zone).toBe('lava-front');
  });
});