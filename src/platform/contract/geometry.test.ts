import { afterEach, describe, expect, it, vi } from 'vitest';

import { gameRectToViewport, resolveRect } from './geometry';
import type { TargetRect } from './types';

/** 1280x720 is the 16:9 game-space resolution the guide overlay maps from. */
const base = { baseWidth: 1280, baseHeight: 720 } as const;

const rect = (x: number, y: number, width: number, height: number): TargetRect => ({
  x,
  y,
  width,
  height,
});

/**
 * Rect values pass through floating-point scale math, so expectations use a
 * tolerance instead of exact equality. The tolerance is far below one CSS
 * pixel, which is all the overlay needs.
 */
const expectRectCloseTo = (actual: TargetRect, expected: TargetRect): void => {
  expect(actual.x).toBeCloseTo(expected.x, 3);
  expect(actual.y).toBeCloseTo(expected.y, 3);
  expect(actual.width).toBeCloseTo(expected.width, 3);
  expect(actual.height).toBeCloseTo(expected.height, 3);
};

/** A resolver that always fails, used to prove the empty-rect fallback. */
const throwingResolver = (): TargetRect => {
  throw new Error('layout not ready');
};

describe('gameRectToViewport', () => {
  it('maps a 1280x720 game into a 1920x1080 canvas at scale 1.5 with no letterbox', () => {
    const canvasRect = rect(0, 0, 1920, 1080);

    expectRectCloseTo(
      gameRectToViewport(rect(0, 0, 1280, 720), { ...base, canvasRect }),
      rect(0, 0, 1920, 1080),
    );

    // 100x50 in game space becomes 150x75 at scale 1.5.
    expectRectCloseTo(
      gameRectToViewport(rect(100, 50, 200, 100), { ...base, canvasRect }),
      rect(150, 75, 300, 150),
    );
  });

  it('letterboxes vertically when a 1280x720 game fills a 1024x768 canvas', () => {
    const canvasRect = rect(0, 0, 1024, 768);
    const options = { ...base, canvasRect };
    // scale = min(1024/1280, 768/720) = 0.8; the rendered game is 1024x576.
    const fullGame = gameRectToViewport(rect(0, 0, 1280, 720), options);

    expectRectCloseTo(fullGame, rect(0, 96, 1024, 576));
    // The 192 px difference is split evenly: 96 px above and 96 px below.
    expect(768 - (fullGame.y + fullGame.height)).toBeCloseTo(96, 3);
    // Centre of the game maps to the centre of the rendered area.
    expectRectCloseTo(
      gameRectToViewport(rect(640, 360, 320, 180), options),
      rect(512, 384, 256, 144),
    );
  });

  it('letterboxes horizontally when a 1280x720 game fills a 1366x768 canvas', () => {
    const options = { ...base, canvasRect: rect(0, 0, 1366, 768) };
    // scale = min(1366/1280, 768/720) = 768/720; the rendered game is 1365.33 wide.
    const fullGame = gameRectToViewport(rect(0, 0, 1280, 720), options);

    expectRectCloseTo(fullGame, rect(0.333, 0, 1365.333, 768));
    // The x offset is the left half of the 0.67 px horizontal letterbox.
    expect(1366 - (fullGame.x + fullGame.width)).toBeCloseTo(fullGame.x, 3);

    // 100x100 in game space sits 100 * scale right of and below the origin.
    expectRectCloseTo(
      gameRectToViewport(rect(100, 100, 200, 100), options),
      rect(107, 106.667, 213.333, 106.667),
    );
  });

  it('adds the canvas position so results are viewport CSS pixels', () => {
    const canvasRect = rect(40, 15, 1280, 720);

    expectRectCloseTo(
      gameRectToViewport(rect(0, 0, 1280, 720), { ...base, canvasRect }),
      rect(40, 15, 1280, 720),
    );
  });
});

describe('resolveRect', () => {
  it('returns a rect supplied as a value', () => {
    const target = rect(1, 2, 3, 4);

    expect(resolveRect(target)).toBe(target);
  });

  it('calls a resolver and returns its current rect', () => {
    const resolver = vi.fn(() => rect(10, 20, 30, 40));

    expect(resolveRect(resolver)).toEqual(rect(10, 20, 30, 40));
    expect(resolver).toHaveBeenCalledTimes(1);
  });

  it('re-evaluates the resolver on every call so moving targets stay current', () => {
    let x = 0;
    const resolver = (): TargetRect => rect(x, 0, 10, 10);

    expect(resolveRect(resolver).x).toBe(0);
    x = 25;
    expect(resolveRect(resolver).x).toBe(25);
  });

  it.each([null, undefined])(
    'falls back to an empty rect when a resolver returns %s',
    (value) => {
      const resolver = (() => value) as unknown as () => TargetRect;

      expect(resolveRect(resolver)).toEqual(rect(0, 0, 0, 0));
    },
  );

  it('falls back to an empty rect when a resolver throws', () => {
    expect(resolveRect(throwingResolver)).toEqual(rect(0, 0, 0, 0));
  });

  it('falls back to an empty rect for a non-finite coordinate', () => {
    const resolver = (() => rect(Number.NaN, 0, 10, 10)) as () => TargetRect;

    expect(resolveRect(resolver)).toEqual(rect(0, 0, 0, 0));
  });
});

describe('resolveRect development diagnostics', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('warns with the resolver error during development', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const failure = new Error('layout not ready');
    const resolver = (): TargetRect => {
      throw failure;
    };

    expect(resolveRect(resolver)).toEqual(rect(0, 0, 0, 0));
    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning.mock.calls[0][0]).toBe(
      '[contract] Target resolver threw; using an empty rect.',
    );
    expect(warning.mock.calls[0][1]).toBe(failure);
  });

  it('stays silent in production while keeping the empty-rect fallback', () => {
    vi.stubEnv('DEV', false);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(resolveRect(throwingResolver)).toEqual(rect(0, 0, 0, 0));
    expect(warning).not.toHaveBeenCalled();
  });
});