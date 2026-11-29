import { describe, expect, it } from 'vitest';

import {
  computeHubLayout,
  HUB_HEIGHT,
  HUB_WIDTH,
  PUP_IDS,
  stationForGame,
  type HubLayout,
  type LayoutGame,
  type PupId,
} from './HubStationLayout';

/**
 * The hub layout is the only testable half of the Phaser clubhouse (the scene
 * needs a real canvas). These tests pin the behaviour CK-24 relies on: one
 * station per enabled game in catalogue order, three pups that rearrange when
 * the station set changes, host-over-station alignment, the even-row fallback,
 * no placeholder sockets, and 96 px+ targets.
 */

const game = (id: string, hostPup?: PupId): LayoutGame => ({ id, hostPup });

const pupOf = (layout: HubLayout, id: PupId) => layout.pups.find((pup) => pup.id === id);

const stationOf = (layout: HubLayout, gameId: string) =>
  layout.stations.find((station) => station.gameId === gameId);

const withinRoom = (value: number, size: number): boolean => value >= 0 && value <= size;

const expectHostAligns = (layout: HubLayout, gameId: string, hostPup: PupId): void => {
  expect(stationOf(layout, gameId)?.x, gameId).toBe(pupOf(layout, hostPup)?.x);
};

describe('computeHubLayout aligned mode', () => {
  it('centres the station and host when one game is enabled', () => {
    const layout = computeHubLayout([game('volcano', 'pip')]);

    expect(layout.stations.map((station) => station.gameId)).toEqual(['volcano']);
    expect(stationOf(layout, 'volcano')?.x).toBe(640);
    expect(layout.pups).toEqual([
      { id: 'cog', x: 320, y: 668 },
      { id: 'pip', x: 640, y: 668 },
      { id: 'sprout', x: 960, y: 668 },
    ]);
    expectHostAligns(layout, 'volcano', 'pip');
  });

  it('puts two hosts on the outer slots in catalogue order with the non-host between', () => {
    const layout = computeHubLayout([game('teach-cog', 'cog'), game('volcano', 'pip')]);

    expect(layout.stations.map((station) => station.gameId)).toEqual(['teach-cog', 'volcano']);
    expect(layout.stations.map((station) => station.x)).toEqual([320, 960]);
    expect(layout.pups).toEqual([
      { id: 'cog', x: 320, y: 668 },
      { id: 'sprout', x: 640, y: 668 },
      { id: 'pip', x: 960, y: 668 },
    ]);
    expectHostAligns(layout, 'teach-cog', 'cog');
    expectHostAligns(layout, 'volcano', 'pip');
  });

  it('fills all three slots when all three hosts are declared', () => {
    const layout = computeHubLayout([
      game('volcano', 'pip'),
      game('teach-cog', 'cog'),
      game('garden', 'sprout'),
    ]);

    expect(layout.stations.map((station) => station.gameId)).toEqual([
      'volcano',
      'teach-cog',
      'garden',
    ]);
    expect(layout.stations.map((station) => station.x)).toEqual([320, 640, 960]);
    expect(layout.pups).toEqual([
      { id: 'pip', x: 320, y: 668 },
      { id: 'cog', x: 640, y: 668 },
      { id: 'sprout', x: 960, y: 668 },
    ]);
    expectHostAligns(layout, 'volcano', 'pip');
    expectHostAligns(layout, 'teach-cog', 'cog');
    expectHostAligns(layout, 'garden', 'sprout');
  });

  it('keeps every station in catalogue order regardless of input order', () => {
    const layout = computeHubLayout([game('volcano', 'pip'), game('teach-cog', 'cog')]);

    expect(layout.stations.map((station) => station.gameId)).toEqual(['volcano', 'teach-cog']);
    expect(layout.stations.map((station) => station.x)).toEqual([320, 960]);
  });

  it('is deterministic for the same catalogue', () => {
    const games = [game('teach-cog', 'cog'), game('volcano', 'pip')];

    expect(computeHubLayout(games)).toEqual(computeHubLayout(games));
  });
});

describe('computeHubLayout fallback row', () => {
  it('has no station when no game is enabled', () => {
    expect(computeHubLayout([]).stations).toEqual([]);
  });

  it('falls back when a game has no host', () => {
    const layout = computeHubLayout([game('volcano', 'pip'), game('teach-cog')]);

    // The old even row centres the two stations; the aligned slots would be
    // 320/960. The fallback is the deliberate contract for a missing host.
    expect(layout.stations.map((station) => station.x)).toEqual([352, 928]);
    expect(layout.pups.map((pup) => pup.x)).toEqual([310, 640, 970]);
  });

  it('falls back when two games declare the same host', () => {
    const layout = computeHubLayout([game('one', 'pip'), game('two', 'pip')]);

    expect(layout.stations.map((station) => station.x)).toEqual([352, 928]);
  });

  it('supports four to six stations with 96 px+ targets and no overlap', () => {
    for (const count of [4, 5, 6]) {
      const games = ['a', 'b', 'c', 'd', 'e', 'f']
        .slice(0, count)
        .map((id) => game(id));
      const layout = computeHubLayout(games);
      const { stations } = layout;

      expect(stations).toHaveLength(count);
      for (const [index, station] of stations.entries()) {
        expect(withinRoom(station.x, HUB_WIDTH)).toBe(true);
        expect(withinRoom(station.y, HUB_HEIGHT)).toBe(true);
        expect(station.width).toBeGreaterThanOrEqual(96);
        expect(station.height).toBeGreaterThanOrEqual(96);
        if (index > 0) {
          const previous = stations[index - 1];
          expect(station.x - previous.x).toBeGreaterThanOrEqual(previous.width);
        }
      }
    }
  });
});

describe('computeHubLayout invariants', () => {
  const catalogues: ReadonlyArray<readonly LayoutGame[]> = [
    [],
    [game('volcano', 'pip')],
    [game('teach-cog', 'cog'), game('volcano', 'pip')],
    [game('volcano', 'pip'), game('teach-cog', 'cog'), game('garden', 'sprout')],
    [game('one'), game('two')],
    ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => game(id)),
  ];

  it('always places exactly Pip, Cog, and Sprout', () => {
    for (const games of catalogues) {
      const ids = computeHubLayout(games).pups.map((pup) => pup.id);

      expect(ids.toSorted()).toEqual([...PUP_IDS].toSorted());
      expect(new Set(ids).size).toBe(3);
    }
  });

  it('keeps every pup and station inside the room', () => {
    for (const games of catalogues) {
      const layout = computeHubLayout(games);
      for (const pup of layout.pups) {
        expect(withinRoom(pup.x, HUB_WIDTH), pup.id).toBe(true);
        expect(withinRoom(pup.y, HUB_HEIGHT), pup.id).toBe(true);
      }
      for (const station of layout.stations) {
        expect(withinRoom(station.x, HUB_WIDTH), station.gameId).toBe(true);
        expect(withinRoom(station.y, HUB_HEIGHT), station.gameId).toBe(true);
        expect(withinRoom(station.x + station.width / 2, HUB_WIDTH), station.gameId).toBe(true);
        expect(withinRoom(station.x - station.width / 2, HUB_WIDTH), station.gameId).toBe(true);
      }
    }
  });

  it('rearranges the pups whenever the station set changes', () => {
    const empty = computeHubLayout([]);
    const one = computeHubLayout([game('volcano', 'pip')]);
    const two = computeHubLayout([game('teach-cog', 'cog'), game('volcano', 'pip')]);

    const placements = [empty, one, two].map((layout) => layout.pups);

    expect(placements[0]).not.toEqual(placements[1]);
    expect(placements[1]).not.toEqual(placements[2]);
  });
});

describe('stationForGame', () => {
  it('returns the placement for an enabled game and nothing for an unknown one', () => {
    const layout = computeHubLayout([game('volcano', 'pip')]);

    expect(stationForGame(layout, 'volcano')?.gameId).toBe('volcano');
    expect(stationForGame(layout, 'unknown-lab')).toBeUndefined();
  });
});