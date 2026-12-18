/**
 * The story save's pinned v1 schema and its hand-rolled structural guard.
 *
 * The save shape is fixed by the brief (BR-SHADOW-06) and a game may not
 * import zod, so validation is a narrow explicit guard: every pinned field,
 * every allowed key and value, and no extra keys. The shape and collection
 * primitives are the contract seam's `saveGuard`; the field predicates below
 * are game-specific. A valid record is returned as a detached copy
 * (`immutable-snapshots`); anything else reads as undefined so the caller
 * starts fresh.
 */

import {
  hasExactKeys,
  isPlainRecord,
  parseEntryMap,
  parseUniqueArray,
} from '../../platform/contract';

import {
  DETENT_IDS,
  PUPPET_IDS,
  RAIL_IDS,
  type DetentId,
  type PuppetId,
  type RailId,
} from './projection';

/** The v1 save version; a unit test pins it equal to `manifest.version`. */
export const STORY_SAVE_VERSION = 1;

/** The three story missions, in play order. */
export type StoryMission = 1 | 2 | 3;

/** Where the lamp stands during the current run. */
export type LampPosition = 'floor' | 'stand';

/** The mutable story state the v1 save mirrors. */
export type StorySaveSource = {
  mission: StoryMission;
  beat: string;
  lamp: LampPosition;
  placed: Partial<Record<PuppetId, RailId>>;
  detents: Partial<Record<PuppetId, DetentId>>;
  missionsDone: StoryMission[];
  badgeEarned: boolean;
};

/** The exact v1 record written under `story`. */
export type StorySave = StorySaveSource & {
  v: typeof STORY_SAVE_VERSION;
  updatedAt: number;
};

const MISSION_IDS: readonly StoryMission[] = [1, 2, 3];

/** The pinned top-level fields, sorted, so an unknown key reads as corrupt. */
const STORY_SAVE_KEYS = [
  'badgeEarned',
  'beat',
  'detents',
  'lamp',
  'mission',
  'missionsDone',
  'placed',
  'updatedAt',
  'v',
] as const;

/**
 * A plain object, the only container a stored record may use.
 *
 * The game keeps the name; the guard is the contract seam's `isPlainRecord`.
 */
export const isStoryRecord = isPlainRecord;

const isMission = (value: unknown): value is StoryMission =>
  MISSION_IDS.includes(value as StoryMission);

const isLampPosition = (value: unknown): value is LampPosition =>
  value === 'floor' || value === 'stand';

const isPuppet = (value: string): value is PuppetId => PUPPET_IDS.includes(value as PuppetId);

const isRail = (value: unknown): value is RailId => RAIL_IDS.includes(value as RailId);

const isDetent = (value: unknown): value is DetentId => DETENT_IDS.includes(value as DetentId);

/**
 * The narrow structural guard for a stored v1 record.
 *
 * Unknown, incomplete, extra-keyed, or invalid values all read as `undefined`
 * so the caller starts fresh; a valid record comes back as a detached copy.
 */
export const parseStorySave = (value: unknown): StorySave | undefined => {
  if (!isStoryRecord(value) || !hasExactKeys(value, STORY_SAVE_KEYS) || value.v !== STORY_SAVE_VERSION) {
    return undefined;
  }
  const { mission, beat, lamp, badgeEarned, updatedAt } = value;
  if (
    !isMission(mission) ||
    typeof beat !== 'string' ||
    beat.length === 0 ||
    !isLampPosition(lamp) ||
    typeof badgeEarned !== 'boolean' ||
    typeof updatedAt !== 'number' ||
    !Number.isFinite(updatedAt)
  ) {
    return undefined;
  }
  const placed = parseEntryMap(value.placed, isPuppet, isRail);
  const detents = parseEntryMap(value.detents, isPuppet, isDetent);
  const missionsDone = parseUniqueArray(value.missionsDone, isMission);
  if (placed === undefined || detents === undefined || missionsDone === undefined) {
    return undefined;
  }
  return structuredClone({
    v: STORY_SAVE_VERSION,
    mission,
    beat,
    lamp,
    placed,
    detents,
    missionsDone,
    badgeEarned,
    updatedAt,
  });
};