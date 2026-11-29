import { expect, type Page } from '@playwright/test';

import { gameRectToViewport } from '../../src/platform/contract/geometry';
import type { TargetRect } from '../../src/platform/contract/types';
import {
  computeHubLayout,
  HUB_HEIGHT,
  HUB_WIDTH,
  type PupId,
} from '../../src/hub/HubStationLayout';
import { canvasViewportRect } from './canvasViewport';
import { centreOf } from './pointerGeometry';
import { isWaitTimeout, retryUntil } from './pollUntil';

/**
 * Screen navigation and viewport helpers shared by every spec (step 20).
 *
 * `launchGame` derives the station position from the same pure layout the hub
 * scene uses, then maps it through the same `Scale.FIT` geometry as the guide
 * overlay. No canvas coordinate is ever hardcoded, and a rearranged hub (after
 * a parent toggle) is followed automatically through `data-hub-stations`.
 */

/**
 * The design reference viewport; matches the Playwright 16:9 lane.
 *
 * The numbers coincide with the games' authored design surface, but this is a
 * browser viewport, not that surface: changing the game resolution must not
 * silently retarget the 16:9 lane.
 */
export const VIEWPORT_16X9 = { width: 1280, height: 720 } as const;

/** The narrowest supported landscape viewport; matches the 4:3 lane. */
export const VIEWPORT_4X3 = { width: 1024, height: 768 } as const;

/** Resizes the page to one of the documented landscape viewports. */
export const setViewport = async (
  page: Page,
  viewport: { width: number; height: number },
): Promise<void> => {
  await page.setViewportSize(viewport);
};

/** Taps an already-booted splash and waits for the clubhouse. */
export const tapSplashToHub = async (page: Page): Promise<void> => {
  await page.getByTestId('splash-screen').click();
  await expect(page.getByTestId('hub-screen')).toBeVisible();
};

/** Opens the app, taps the splash, and waits for the clubhouse. */
export const gotoHub = async (page: Page): Promise<void> => {
  await page.goto('/');
  await tapSplashToHub(page);
};

/** Leaves the open game through its fixed home button. */
export const returnHome = async (page: Page): Promise<void> => {
  await page.getByTestId('game-home').click();
  await expect(page.getByTestId('hub-screen')).toBeVisible();
};

/** Leaves the napping failure screen through its own home control. */
export const returnHomeFromNapping = async (page: Page): Promise<void> => {
  await page.getByTestId('game-home-napping').click();
  await expect(page.getByTestId('hub-screen')).toBeVisible();
};

/** The enabled station IDs the hub currently renders, in layout order. */
export const stationIds = async (page: Page): Promise<string[]> => {
  const value = await page.getByTestId('hub-screen').getAttribute('data-hub-stations');
  return (value ?? '').split(' ').filter((id) => id.length > 0);
};

/** One hub station's game ID and the viewport rect of its hit area. */
export type HubStationViewportRect = { gameId: string; rect: TargetRect };

/** The attribute's placeholder for a game that declares no host pup. */
const NO_HOST = '-';

/** The three valid host pup IDs. */
const PUP_IDS = new Set<string>(['pip', 'cog', 'sprout']);

/**
 * Reads the hosts aligned with the station IDs.
 *
 * The hub exposes both lists in one catalogue order, so a missing station or a
 * missing host is a defect, not something to paper over with a guessed layout.
 */
const stationHosts = async (
  page: Page,
  expectedCount: number,
): Promise<Array<PupId | undefined>> => {
  const raw = await page.getByTestId('hub-screen').getAttribute('data-hub-station-hosts');
  if (raw === null) {
    throw new Error('The hub screen does not expose data-hub-station-hosts.');
  }
  const values = raw.length === 0 ? [] : raw.split(' ');
  if (values.length !== expectedCount) {
    throw new Error(
      `The hub exposes ${values.length} station host(s) for ${expectedCount} station(s).`,
    );
  }
  return values.map((value) => {
    if (value === NO_HOST) {
      return undefined;
    }
    if (!PUP_IDS.has(value)) {
      throw new Error(`The hub exposes an unknown host pup "${value}".`);
    }
    return value as PupId;
  });
};

/**
 * Maps each station ID through the hub's pure layout and the shared FIT
 * geometry. This is the single owner of the station rect mapping; the 96 px
 * audit consumes it instead of restating the arithmetic.
 */
export const hubStationViewportRects = async (
  page: Page,
  enabledIds: readonly string[],
): Promise<HubStationViewportRect[]> => {
  const canvasRect = await canvasViewportRect(
    page.locator('[data-testid="hub-canvas"] canvas'),
    'clubhouse',
    { readiness: 'boot-swap' },
  );
  const hosts = await stationHosts(page, enabledIds.length);
  const layout = computeHubLayout(
    enabledIds.map((id, index) => ({ id, hostPup: hosts[index] })),
  );
  return layout.stations.map((station) => ({
    gameId: station.gameId,
    rect: gameRectToViewport(
      {
        x: station.x - station.width / 2,
        y: station.y - station.height / 2,
        width: station.width,
        height: station.height,
      },
      { baseWidth: HUB_WIDTH, baseHeight: HUB_HEIGHT, canvasRect },
    ),
  }));
};

/** Maps one enabled station's game-space centre to a viewport click rect. */
const hubStationRect = async (page: Page, gameId: string): Promise<TargetRect> => {
  const enabled = await stationIds(page);
  const station = (await hubStationViewportRects(page, enabled)).find(
    (candidate) => candidate.gameId === gameId,
  );

  if (station === undefined) {
    throw new Error(
      `No station for "${gameId}". Enabled stations: ${enabled.join(', ') || 'none'}.`,
    );
  }

  return station.rect;
};

/** How many station clicks to try while the hub scene finishes booting. */
const LAUNCH_ATTEMPTS = 12;

/** How long one click gets to open the game screen before trying again. */
const LAUNCH_WAIT_MS = 500;

/**
 * Taps one enabled station and waits for the game screen to settle.
 *
 * The hub canvas exists before its Phaser scene has created the station hit
 * areas, and returning from a game remounts the scene, so the first click can
 * land on a scene that is still loading. Rather than sleeping, each attempt
 * waits for the game screen itself and stops as soon as it appears; only that
 * wait's own timeout is retried, because any other rejection is a real defect.
 */
export const launchGame = async (page: Page, gameId: string): Promise<void> => {
  const stationRect = await hubStationRect(page, gameId);
  const centre = centreOf(stationRect);
  const screen = page.locator(`.game-screen[data-game-id="${gameId}"]`);

  await retryUntil(
    async () => {
      await page.mouse.click(centre.x, centre.y);
      return screen.waitFor({ state: 'visible', timeout: LAUNCH_WAIT_MS }).then(
        () => true,
        (error: unknown) => {
          if (isWaitTimeout(error)) {
            return false;
          }
          throw error;
        },
      );
    },
    {
      attempts: LAUNCH_ATTEMPTS,
      failureMessage: `The "${gameId}" station never opened its game screen.`,
    },
  );

  // A broken fixture settles as `napping`; both outcomes are valid mounts.
  await expect(screen).toHaveAttribute('data-game-status', /mounted|napping/);
};

/** Aborts every request matching the pattern, for asset-failure specs. */
export const blockAsset = async (page: Page, pattern: string | RegExp): Promise<void> => {
  await page.route(pattern, (route) => route.abort());
};