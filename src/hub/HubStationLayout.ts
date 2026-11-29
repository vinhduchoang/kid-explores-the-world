/**
 * Pure clubhouse layout in the 1280x720 Phaser base (Layer 1; no Phaser import).
 *
 * The scene draws exactly what this module returns. When every enabled game
 * declares a distinct `hostPup` (and 1-3 games are enabled), each station is
 * placed above its host and the trio rearranges so the hosts stand under their
 * stations. Any other catalogue (0 games, 4-6 games, a missing host, or a
 * duplicate host) keeps the original even station row and pup spread (BR-4,
 * BR-5, CK-24).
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

/** The only catalogue data the layout needs: a game's stable ID and its host. */
export type LayoutGame = { id: string; hostPup?: PupId };

/** Horizontal inset from the room edges; keeps the fallback row off the walls. */
const ROW_LEFT = 64;
const ROW_RIGHT = HUB_WIDTH - 64;

/** Station row centre and the minimum space between two row stations. */
const STATION_Y = 420;
const STATION_GAP = 32;

/** The largest row station; six stations share the row instead of shrinking below 96 px. */
const MAX_STATION_WIDTH = 240;

/** Launch station art is authored at 256x220; the hit area keeps that ratio. */
const STATION_ASPECT = 220 / 256;

/** The clubhouse floor line where the pups' feet stand. */
const PUP_Y = 668;

/**
 * Fallback pup spread grows with the station count, so removing a station
 * visibly re-gathers the trio instead of leaving an empty place (CK-24).
 */
const PUP_BASE_SPAN = 480;
const PUP_SPAN_PER_STATION = 90;

/** The contract's 96 px minimum, in game-space pixels. */
const MIN_HIT_SIZE = 96;

/** The three aligned slots, centred on the clubhouse rug. */
const SLOT_XS = [HUB_WIDTH * 0.25, HUB_WIDTH * 0.5, HUB_WIDTH * 0.75] as const;

/** The aligned station hit area; the row keeps its own responsive width. */
const ALIGNED_STATION_WIDTH = MAX_STATION_WIDTH;
const ALIGNED_STATION_HEIGHT = Math.round(ALIGNED_STATION_WIDTH * STATION_ASPECT);

/**
 * Places stations and pups for the enabled catalogue.
 *
 * The aligned layout requires a distinct host for every enabled game and at
 * most three games. The fallback row supports the platform's full 0-6 range.
 * The output is deterministic for a given catalogue order and contains no
 * entry for a disabled game, which is what makes the hub rearrange simply by
 * recomputing the layout (BR-5).
 */
export const computeHubLayout = (games: readonly LayoutGame[]): HubLayout => {
  const hosts = alignableHosts(games);
  return hosts === null ? rowLayout(games) : alignedLayout(games, hosts);
};

/** The declared hosts when every game has a distinct one and count is 1-3. */
const alignableHosts = (games: readonly LayoutGame[]): readonly PupId[] | null => {
  if (games.length < 1 || games.length > 3) {
    return null;
  }
  const hosts = games.map((game) => game.hostPup);
  if (hosts.some((host) => host === undefined)) {
    return null;
  }
  if (new Set(hosts).size !== hosts.length) {
    return null;
  }
  return hosts as PupId[];
};

/** One aligned layout: catalogue-order stations over their host pups. */
const alignedLayout = (games: readonly LayoutGame[], hosts: readonly PupId[]): HubLayout => {
  // 1 game -> centre; 2 games -> outer slots; 3 games -> every slot.
  const slots = games.length === 1 ? [1] : games.length === 2 ? [0, 2] : [0, 1, 2];
  const hostAtSlot: Array<PupId | undefined> = [undefined, undefined, undefined];
  for (const [index, slot] of slots.entries()) {
    const host = hosts[index];
    if (host === undefined) {
      // Defensive: alignableHosts already guarantees every game has a host.
      return rowLayout(games);
    }
    hostAtSlot[slot] = host;
  }

  const remaining = PUP_IDS.filter((pup) => !hosts.includes(pup));
  let remainingIndex = 0;
  const placedPups: PupId[] = [];
  for (const host of hostAtSlot) {
    if (host !== undefined) {
      placedPups.push(host);
      continue;
    }
    const next = remaining[remainingIndex];
    if (next === undefined) {
      // Defensive: there is always one non-host pup per empty slot.
      return rowLayout(games);
    }
    remainingIndex += 1;
    placedPups.push(next);
  }

  return {
    pups: placedPups.map((id, slot) => ({ id, x: SLOT_XS[slot], y: PUP_Y })),
    stations: games.map((game, index) => ({
      gameId: game.id,
      x: SLOT_XS[slots[index]],
      y: STATION_Y,
      width: ALIGNED_STATION_WIDTH,
      height: ALIGNED_STATION_HEIGHT,
    })),
  };
};

/** The original even row, used whenever host alignment is not possible. */
const rowLayout = (games: readonly LayoutGame[]): HubLayout => ({
  pups: computePups(games.length),
  stations: computeStations(games),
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