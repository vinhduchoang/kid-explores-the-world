import { describe, expect, it } from 'vitest';

import {
  computeHubLayout,
  HUB_HEIGHT,
  HUB_WIDTH,
  PUP_IDS,
  stationForGame,
  type HubLayout,
} from './HubStationLayout';

/**
 * The hub layout is the only testable half of the Phaser clubhouse (the scene
 * needs a real canvas). These tests pin the behaviour CK-24 relies on: one
 * station per enabled game in catalogue order, three pups that rearrange when
 * the station set changes, no placeholder sockets, and 96 px+ targets.
 */

const game = (id: string): { id: string } => ({ id });

const games = (...ids: string[]): Array<{ id: string }> => ids.map(game);

const stationXs = (layout: HubLayout): number[] => layout.stations.map((station) => station.x);

const pupXs = (layout: HubLayout): Array<[string, number]> =>
  layout.pups.map((pup) => [pup.id, pup.x]);

const withinRoom = (value: number, size: number): boolean => value >= 0 && value <= size;

describe('computeHubLayout stations', () => {
  it('has no station when no game is enabled', () => {
    expect(computeHubLayout([]).stations).toEqual([]);
  });

  it.each([1, 2, 3])('places %i enabled game(s) deterministically in catalogue order', (count) => {
    const enabled = games('volcano', 'teach-cog', 'future-lab').slice(0, count);
    const first = computeHubLayout(enabled);
    const second = computeHubLayout(enabled);

    expect(second).toEqual(first);
    expect(first.stations.map((station) => station.gameId)).toEqual(enabled.map((entry) => entry.id));
  });

  it('keeps catalogue order when the input order differs', () => {
    const layout = computeHubLayout(games('teach-cog', 'volcano'));

    expect(layout.stations.map((station) => station.gameId)).toEqual(['teach-cog', 'volcano']);
    expect(layout.stations[0].x).toBeLessThan(layout.stations[1].x);
  });

  it('gives every enabled station a unique, in-room, 96 px+ target', () => {
    for (const count of [1, 2, 3, 4, 5, 6]) {
      const layout = computeHubLayout(games('a', 'b', 'c', 'd', 'e', 'f').slice(0, count));
      const xs = stationXs(layout);

      expect(new Set(xs).size).toBe(count);
      for (const station of layout.stations) {
        expect(withinRoom(station.x, HUB_WIDTH)).toBe(true);
        expect(withinRoom(station.y, HUB_HEIGHT)).toBe(true);
        expect(station.width).toBeGreaterThanOrEqual(96);
        expect(station.height).toBeGreaterThanOrEqual(96);
      }
    }
  });

  it('distributes stations evenly with non-overlapping hit areas', () => {
    for (const count of [2, 3, 4, 5, 6]) {
      const layout = computeHubLayout(games('a', 'b', 'c', 'd', 'e', 'f').slice(0, count));
      const { stations } = layout;
      const spacing = stations[1].x - stations[0].x;

      for (let index = 1; index < stations.length; index += 1) {
        const previous = stations[index - 1];
        const current = stations[index];
        // Centres are rounded to whole game pixels, so equal slots may differ by 1.
        expect(Math.abs(current.x - previous.x - spacing)).toBeLessThanOrEqual(1);
        expect(current.x - previous.x).toBeGreaterThanOrEqual(previous.width);
      }
    }
  });

  it('has no station for a disabled game and moves the remaining ones', () => {
    const both = computeHubLayout(games('volcano', 'teach-cog'));
    const onlyVolcano = computeHubLayout(games('volcano'));

    expect(stationForGame(both, 'teach-cog')).toBeDefined();
    expect(stationForGame(onlyVolcano, 'teach-cog')).toBeUndefined();
    expect(stationForGame(onlyVolcano, 'volcano')).toBeDefined();
    expect(stationForGame(onlyVolcano, 'volcano')?.x).not.toBe(stationForGame(both, 'volcano')?.x);
  });
});

describe('computeHubLayout pups', () => {
  it('always places Pip, Cog, and Sprout in identity order', () => {
    for (const enabled of [[], games('volcano'), games('volcano', 'teach-cog')]) {
      const layout = computeHubLayout(enabled);

      expect(layout.pups).toHaveLength(3);
      expect(layout.pups.map((pup) => pup.id)).toEqual([...PUP_IDS]);
    }
  });

  it('rearranges the pups whenever the station set changes', () => {
    const empty = computeHubLayout([]);
    const one = computeHubLayout(games('volcano'));
    const two = computeHubLayout(games('volcano', 'teach-cog'));
    const three = computeHubLayout(games('a', 'b', 'c'));

    const positions = [empty, one, two, three].map(pupXs);

    expect(positions[0]).not.toEqual(positions[1]);
    expect(positions[1]).not.toEqual(positions[2]);
    expect(positions[2]).not.toEqual(positions[3]);
  });

  it('keeps the pups horizontally separated and inside the room', () => {
    const layout = computeHubLayout(games('a', 'b', 'c', 'd', 'e', 'f'));
    const xs = layout.pups.map((pup) => pup.x);

    expect(new Set(xs).size).toBe(3);
    expect(xs[0]).toBeLessThan(xs[1]);
    expect(xs[1]).toBeLessThan(xs[2]);
    for (const x of xs) {
      expect(withinRoom(x, HUB_WIDTH)).toBe(true);
    }
  });
});

describe('stationForGame', () => {
  it('returns the placement for an enabled game and nothing for an unknown one', () => {
    const layout = computeHubLayout(games('volcano'));

    expect(stationForGame(layout, 'volcano')?.gameId).toBe('volcano');
    expect(stationForGame(layout, 'unknown-lab')).toBeUndefined();
  });
});