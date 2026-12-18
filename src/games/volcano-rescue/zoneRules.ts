/**
 * Pure zone rules: chapter ownership and the authored travel gates.
 *
 * The three zones are phased layers of one scene; travel is a story beat, not
 * a scene switch (BR-RESCUE-03). This module owns the chapter-to-zone map and
 * the two transfer records, so the machine guards and the zone views read one
 * table: the cart ride unlocks the repair station, and the truck drive
 * unlocks the lava front (CK-3).
 */

import type { Chapter, StoryState, ZoneId } from './storyState';

export { ZONES, type ZoneId } from './storyState';

/** The travel beat that moves between two zones. */
export type ZoneTransfer = {
  travel: 'cart-ride' | 'truck-drive';
  from: ZoneId;
  to: ZoneId;
  /** The chapter the transfer opens. */
  chapter: Chapter;
  /** What the child sees as the travel plays. */
  mechanism: string;
};

/** The zone each chapter owns. */
export const ZONE_OF_CHAPTER: Readonly<Record<Chapter, ZoneId>> = {
  1: 'village',
  2: 'repair-station',
  3: 'lava-front',
};

/** The two authored transfers, in travel order (BR-RESCUE-03). */
export const ZONE_TRANSFERS: readonly ZoneTransfer[] = [
  {
    travel: 'cart-ride',
    from: 'village',
    to: 'repair-station',
    chapter: 2,
    mechanism: 'the cart carries An and Pip up the hill to the workshop road',
  },
  {
    travel: 'truck-drive',
    from: 'repair-station',
    to: 'lava-front',
    chapter: 3,
    mechanism: 'the assembled fire truck rolls along the village road to the flow',
  },
];

/** The transfer that moves out of one zone, or undefined for the last zone. */
export const transferFrom = (zone: ZoneId): ZoneTransfer | undefined =>
  ZONE_TRANSFERS.find((transfer) => transfer.from === zone);

/** The zone a chapter plays in. */
export const zoneForChapter = (chapter: Chapter): ZoneId => ZONE_OF_CHAPTER[chapter];

/** The chapter a zone belongs to. */
export const chapterOfZone = (zone: ZoneId): Chapter =>
  ZONE_TRANSFERS.find((transfer) => transfer.to === zone)?.chapter ?? 1;

/**
 * True when the run has travelled into the given zone. The machine keeps
 * `state.zone` in lockstep with the chapter, so this only fails on a
 * hand-edited record — exactly the case the gate exists for.
 */
export const isZoneReached = (state: Pick<StoryState, 'chapter' | 'zone'>, zone: ZoneId): boolean =>
  state.zone === zone;