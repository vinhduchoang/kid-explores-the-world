/**
 * Pure zone-layer data: backdrops, palettes, baked decor, and travel targets.
 *
 * The three zone layers share one authored table so the silhouettes, palettes,
 * and decorative pools cannot drift between the view and the tests. Everything
 * here is deterministic data: no random source, no clock, no Phaser import
 * (CK-28, CK-3).
 */

import type { ZoneId } from '../storyState';
import { ZONE_TRANSFERS, type ZoneTransfer } from '../zoneRules';

/** The backdrop texture key each zone layer uses (registered by the scene). */
export const ZONE_BACKDROP_KEYS: Readonly<Record<ZoneId, string>> = {
  village: 'village-backdrop',
  'repair-station': 'repair-backdrop',
  'lava-front': 'lava-front-backdrop',
};

/** Each zone's silhouette palette; the three are deliberately distinct. */
export const ZONE_PALETTES: Readonly<Record<ZoneId, { tint: number; accent: number }>> = {
  village: { tint: 0x8fbf6a, accent: 0xf3c969 },
  'repair-station': { tint: 0x8a7f74, accent: 0xb0703f },
  'lava-front': { tint: 0x6b4a44, accent: 0xff6b3d },
};

/** One baked decorative accent: a shape at a fixed place, in design px. */
export type ZoneDecoSpec = {
  readonly shape: 'ellipse' | 'rectangle';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly color: number;
  readonly alpha: number;
};

/** The pre-created decorative pool of each zone, baked at authored positions. */
export const ZONE_DECOR: Readonly<Record<ZoneId, readonly ZoneDecoSpec[]>> = {
  village: [
    { shape: 'ellipse', x: 1050, y: 120, width: 110, height: 110, color: 0xffd77a, alpha: 0.85 },
    { shape: 'ellipse', x: 300, y: 140, width: 220, height: 70, color: 0xffffff, alpha: 0.5 },
    { shape: 'ellipse', x: 760, y: 100, width: 170, height: 56, color: 0xffffff, alpha: 0.4 },
  ],
  'repair-station': [
    { shape: 'rectangle', x: 210, y: 150, width: 150, height: 56, color: 0x8a7a6a, alpha: 0.4 },
    { shape: 'ellipse', x: 980, y: 160, width: 96, height: 60, color: 0xb9a98f, alpha: 0.35 },
    { shape: 'ellipse', x: 840, y: 120, width: 64, height: 40, color: 0xb9a98f, alpha: 0.3 },
  ],
  'lava-front': [
    { shape: 'ellipse', x: 980, y: 180, width: 120, height: 80, color: 0xff6b3d, alpha: 0.35 },
    { shape: 'ellipse', x: 1120, y: 140, width: 80, height: 60, color: 0xffa040, alpha: 0.3 },
    { shape: 'ellipse', x: 880, y: 120, width: 60, height: 44, color: 0xffc46b, alpha: 0.25 },
  ],
};

/** Paint depths: backdrops at the bottom, decor above them, gameplay above both. */
export const ZONE_DEPTH = { backdrop: 0, decor: 1 } as const;

/** The authored travel cross-fade; a reduced-motion mount cuts instead. */
export const TRAVEL_CROSSFADE_MS = 520;

/**
 * The zone an authored travel beat moves to, or undefined for a wrong beat.
 *
 * The cart ride moves the village to the repair station and the truck drive
 * moves the repair station to the lava front (BR-RESCUE-03, CK-3).
 */
export const zoneTravelTarget = (
  current: ZoneId,
  travel: ZoneTransfer['travel'],
): ZoneId | undefined =>
  ZONE_TRANSFERS.find((transfer) => transfer.from === current && transfer.travel === travel)?.to;