/**
 * The story save's pinned v1 schema and its hand-rolled structural guard.
 *
 * The save shape is fixed by the storage contract in the game design and a
 * game may not import zod, so validation is a narrow explicit guard: every
 * pinned field, every allowed key and value, and no extra keys. The shape and
 * collection primitives are the contract seam's `saveGuard`; the field
 * predicates below are game-specific. A valid record is returned as a
 * detached copy (`immutable-snapshots`); anything else reads as undefined so
 * the caller starts fresh (BR-RESCUE-09, BR-RESCUE-10).
 */

import {
  hasExactKeys,
  isPlainRecord,
  parseEntryMap,
  parseUniqueArray,
} from '../../platform/contract';

import { PART_KINDS, type PartKind } from './assemblyRules';
import {
  CHAPTERS,
  ZONES,
  type Chapter,
  type PumpTapCount,
  type RoundCount,
  type StorySaveSource,
  type ZoneId,
} from './storyState';

/** The v1 save version; step 08's manifest test pins `manifest.version === it`. */
export const SAVE_VERSION = 1;

/** The exact v1 record written under the relative key `story`. */
export type StorySave = StorySaveSource & {
  v: typeof SAVE_VERSION;
  updatedAt: number;
};

/** The pinned top-level fields, sorted, so an unknown key reads as corrupt. */
const STORY_SAVE_KEYS = [
  'badgeEarned',
  'beat',
  'chapter',
  'chaptersDone',
  'hoseConnected',
  'parts',
  'placedParts',
  'pumpTaps',
  'roundsDone',
  'stickerEarned',
  'tankFull',
  'updatedAt',
  'v',
  'zone',
] as const;

/**
 * A plain object, the only container a stored record may use.
 *
 * The game keeps the name; the guard is the contract seam's `isPlainRecord`.
 */
export const isStoryRecord = isPlainRecord;

const isChapter = (value: unknown): value is Chapter =>
  CHAPTERS.includes(value as Chapter);

const isZone = (value: unknown): value is ZoneId => ZONES.includes(value as ZoneId);

const isPart = (value: unknown): value is PartKind =>
  typeof value === 'string' && PART_KINDS.includes(value as PartKind);

/** A placed-part flag is exactly `true`; any other value reads as corrupt. */
const isPlacedTrue = (value: unknown): value is true => value === true;

const ROUND_COUNTS: readonly RoundCount[] = [0, 1, 2, 3];
const PUMP_TAP_COUNTS: readonly PumpTapCount[] = [0, 1, 2, 3, 4, 5];

const isRoundCount = (value: unknown): value is RoundCount =>
  ROUND_COUNTS.includes(value as RoundCount);

const isPumpTapCount = (value: unknown): value is PumpTapCount =>
  PUMP_TAP_COUNTS.includes(value as PumpTapCount);

/**
 * The narrow structural guard for a stored v1 record.
 *
 * Unknown, incomplete, extra-keyed, or invalid values all read as `undefined`
 * so the caller starts fresh; a valid record comes back as a detached copy.
 */
export const parseStorySave = (value: unknown): StorySave | undefined => {
  if (!isStoryRecord(value) || !hasExactKeys(value, STORY_SAVE_KEYS) || value.v !== SAVE_VERSION) {
    return undefined;
  }
  const {
    chapter,
    zone,
    beat,
    hoseConnected,
    tankFull,
    roundsDone,
    pumpTaps,
    badgeEarned,
    stickerEarned,
    updatedAt,
  } = value;
  if (
    !isChapter(chapter) ||
    !isZone(zone) ||
    typeof beat !== 'string' ||
    beat.length === 0 ||
    typeof hoseConnected !== 'boolean' ||
    typeof tankFull !== 'boolean' ||
    !isRoundCount(roundsDone) ||
    !isPumpTapCount(pumpTaps) ||
    typeof badgeEarned !== 'boolean' ||
    typeof stickerEarned !== 'boolean' ||
    typeof updatedAt !== 'number' ||
    !Number.isFinite(updatedAt)
  ) {
    return undefined;
  }
  const parts = parseUniqueArray(value.parts, isPart);
  const placedParts = parseEntryMap(value.placedParts, isPart, isPlacedTrue);
  const chaptersDone = parseUniqueArray(value.chaptersDone, isChapter);
  if (parts === undefined || placedParts === undefined || chaptersDone === undefined) {
    return undefined;
  }
  return structuredClone({
    v: SAVE_VERSION,
    chapter,
    zone,
    beat,
    parts,
    placedParts,
    hoseConnected,
    tankFull,
    roundsDone,
    pumpTaps,
    chaptersDone,
    badgeEarned,
    stickerEarned,
    updatedAt,
  });
};