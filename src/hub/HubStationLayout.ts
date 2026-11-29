/**
 * Pure clubhouse layout in the 1280x720 Phaser base (Layer 1; no Phaser import).
 *
 * The scene draws exactly what this module returns. Stations exist only for the
 * enabled games, in catalogue order, so a disabled game leaves no socket or
 * lock, and the three pups always exist with positions that spread as the room
 * fills (BR-4, BR-5, CK-24).
 *
 * Coordinates are game-space pixels. Phaser's `Scale.FIT` maps the whole base
 * into the viewport and letterboxes the rest, so the same numbers work from
 * 16:9 to 4:3 (CK-20).
 */

/** The landscape design surface the Phaser hub renders at. */
export const HUB_WIDTH = 1280;
export const HUB_HEIGHT = 720;

/** The clubhouse trio, in their fixed left-to-right identity order. */
export const PUP_IDS = ['pip', 'cog', 'sprout'] as const;

export type PupId = (typeof PUP_IDS)[number];

/** Where one pup stands: `y` is the bottom (feet) baseline. */
export type PupPlacement = { id: PupId; x: number; y: number };

/**
 * One experiment station.
 *
 * `x`/`y` are the centre of the interactive area; `width`/`height` describe the
 * 96 px+ hit target the scene creates.
 */
export type StationPlacement = {
  gameId: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type HubLayout = {
  pups: PupPlacement[];
  stations: StationPlacement[];
};

/** The only catalogue data the layout needs: a game's stable ID. */
export type LayoutGame = { id: string };

/** Horizontal inset from the room edges; keeps stations off the walls. */
const ROW_LEFT = 64;
const ROW_RIGHT = HUB_WIDTH - 64;

/** Station row centre and the minimum space between two stations. */
const STATION_Y = 420;
const STATION_GAP = 32;

/** The largest station; six stations share the row instead of shrinking below 96 px. */
const MAX_STATION_WIDTH = 240;

/** Launch station art is authored at 256x220; the hit area keeps that ratio. */
const STATION_ASPECT = 220 / 256;

/** The clubhouse floor line where the pups' feet stand. */
const PUP_Y = 668;

/**
 * Pup spread grows with the station count, so removing a station visibly
 * re-gathers the trio instead of leaving an empty place (CK-24).
 */
const PUP_BASE_SPAN = 480;
const PUP_SPAN_PER_STATION = 90;

/** The contract's 96 px minimum, in game-space pixels. */
const MIN_HIT_SIZE = 96;

/**
 * Places stations evenly across the row and the three pups beneath them.
 *
 * The output is deterministic for a given catalogue order and contains no
 * entry for a disabled game, which is what makes the hub rearrange simply by
 * recomputing the layout (BR-5). Supports the platform's 0-6 enabled stations;
 * at six, every hit area is still 96 px+ in game space.
 */
export const computeHubLayout = (enabledGames: readonly LayoutGame[]): HubLayout => ({
  pups: computePups(enabledGames.length),
  stations: computeStations(enabledGames),
});

/** One slot per enabled game, centred in its equal share of the row. */
const computeStations = (games: readonly LayoutGame[]): StationPlacement[] => {
  if (games.length === 0) {
    return [];
  }

  const slotWidth = (ROW_RIGHT - ROW_LEFT) / games.length;
  const width = Math.max(MIN_HIT_SIZE, Math.min(MAX_STATION_WIDTH, slotWidth - STATION_GAP));
  const height = Math.round(width * STATION_ASPECT);

  return games.map((game, index) => ({
    gameId: game.id,
    x: Math.round(ROW_LEFT + slotWidth * (index + 0.5)),
    y: STATION_Y,
    width: Math.round(width),
    height,
  }));
};

/** The trio always renders; only its spread depends on how many stations exist. */
const computePups = (stationCount: number): PupPlacement[] => {
  const span = PUP_BASE_SPAN + stationCount * PUP_SPAN_PER_STATION;
  const centre = HUB_WIDTH / 2;

  return PUP_IDS.map((id, index) => ({
    id,
    x: Math.round(centre + (index - 1) * (span / 2)),
    y: PUP_Y,
  }));
};

/** Finds one enabled game's station, or `undefined` when it has none. */
export const stationForGame = (
  layout: HubLayout,
  gameId: string,
): StationPlacement | undefined => layout.stations.find((station) => station.gameId === gameId);