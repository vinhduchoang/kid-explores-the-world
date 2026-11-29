import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Regression: the parent gate must not be bypassable through Phaser input
 * (CK-17, CK-39).
 *
 * Phaser's MouseManager defaults `input.windowEvents` to true, which mirrors
 * every page-level `mousedown` into the scene. The parent gate is a DOM overlay
 * above the still-mounted hub canvas, so a desktop click on a PIN key would
 * hit-test a station underneath and launch its game behind the open gate. The
 * hub config must disable those window listeners while canvas and object input
 * stay on, and no hub module may attach its own window `mousedown` handler.
 *
 * Phaser cannot boot under jsdom (its canvas probe needs a real 2D context), so
 * the module is mocked down to the namespace the config reads.
 */
const phaserSpies = vi.hoisted(() => ({
  // Constructible mocks: `Scene` is the base `ClubhouseScene` extends, and
  // `Game` records the one config `new Phaser.Game(...)` receives.
  createScene: vi.fn(),
  createGame: vi.fn(),
}));

vi.mock('phaser', () => ({
  default: {
    AUTO: 41,
    Scale: { FIT: 71, CENTER_BOTH: 73 },
    Scene: phaserSpies.createScene,
    Game: phaserSpies.createGame,
  },
}));

import Phaser from 'phaser';

import { createSurfacePolicy, renderSurfaceSize } from '../platform/contract';
import { createClubhouseGame } from './ClubhouseGame';
import { HUB_HEIGHT, HUB_WIDTH } from './HubStationLayout';

const HUB_DIR = join(process.cwd(), 'src', 'hub');

type HubSource = { file: string; source: string };

/** Every non-test hub source, so the audit never reads its own assertions. */
const hubSources = (): HubSource[] =>
  readdirSync(HUB_DIR, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(ts|tsx)$/.test(file) && !file.includes('.test'))
    .toSorted()
    .map((file) => ({ file, source: readFileSync(join(HUB_DIR, file), 'utf8') }));

/** A window-level handler that would feed page clicks back into the game. */
const WINDOW_MOUSE_DOWN =
  /(?:window|window\.top|document|globalThis)\s*\.\s*(?:addEventListener\s*\(\s*['"]mousedown['"]|onmousedown\s*=)/;

/** Builds the game (mocked) and returns the config Phaser received. */
const buildClubhouseGame = (): Phaser.Types.Core.GameConfig => {
  createClubhouseGame({
    host: document.createElement('div'),
    enabledGames: [],
    onStationTap: vi.fn(),
  });

  return phaserSpies.createGame.mock.calls[0]?.[0] as Phaser.Types.Core.GameConfig;
};

/** Narrows Phaser's `boolean | InputConfig` union for the field assertions. */
const inputConfigOf = (config: Phaser.Types.Core.GameConfig): Phaser.Types.Core.InputConfig => {
  if (config.input === undefined || typeof config.input === 'boolean') {
    throw new Error('the hub game must pass an object input config');
  }
  return config.input;
};

describe('clubhouse game input configuration', () => {
  beforeEach(() => {
    phaserSpies.createGame.mockClear();
  });

  it('renders the hub backing store at twice the design surface', () => {
    const config = buildClubhouseGame();
    const renderSize = renderSurfaceSize(HUB_WIDTH, HUB_HEIGHT);

    expect(config.width).toBe(renderSize.width);
    expect(config.height).toBe(renderSize.height);
    expect(config.width).toBe(2560);
    expect(config.height).toBe(1440);
  });

  it('disables Phaser window events so page clicks cannot reach the hub', () => {
    expect(buildClubhouseGame().input).toEqual({ windowEvents: false });
  });

  it('keeps canvas and object input enabled', () => {
    const config = buildClubhouseGame();
    const input = inputConfigOf(config);

    expect(config.type).toBe(Phaser.AUTO);
    expect(input.mouse).toBeUndefined();
    expect(input.touch).toBeUndefined();
    expect(input.keyboard).toBeUndefined();
  });

  it('applies the shared surface policy to the hub canvas', () => {
    const config = buildClubhouseGame();

    expect({
      scale: config.scale,
      audio: config.audio,
      input: config.input,
    }).toEqual(createSurfacePolicy(Phaser.Scale));
  });

  it('attaches no window-level mousedown handler anywhere in the hub', () => {
    const offenders = hubSources().filter(({ source }) => WINDOW_MOUSE_DOWN.test(source));

    expect(offenders.map(({ file }) => file)).toEqual([]);
  });
});