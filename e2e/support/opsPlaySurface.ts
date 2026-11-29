import type { Page } from '@playwright/test';

import { gameRectToViewport } from '../../src/platform/contract/geometry';
import type { TargetRect } from '../../src/platform/contract/types';
import { canvasViewportRect } from './canvasViewport';
import { skipOpenWordCard } from './kidFlow';
import { centreOf, DESIGN_SURFACE } from './pointerGeometry';
import { dragWithMouse } from './pointerDrag';

/**
 * Real pointer interaction on a game's Phaser canvas (CK-19, CK-22, CK-23).
 *
 * The production lanes have no test bridge, so a "the game plays" assertion
 * must be a real drag. These helpers map the game's own authored target rects
 * through the same `Scale.FIT` geometry the guide uses, then drive Playwright's
 * mouse along a stepped path Phaser's drag recogniser follows.
 */

/** Upper bound on consecutive word cards one stage can offer. */
const WORD_CARD_SKIP_ATTEMPTS = 6;

/** The live game canvas for one mounted game. */
const gameCanvas = (page: Page, gameId: string) =>
  page.locator(`.game-screen[data-game-id="${gameId}"] canvas`);

/** Maps one authored game-space target to viewport CSS pixels. */
export const gameTargetRect = async (
  page: Page,
  gameId: string,
  target: TargetRect,
): Promise<TargetRect> => {
  const canvasRect = await canvasViewportRect(gameCanvas(page, gameId), gameId, {
    readiness: 'visible',
  });
  return gameRectToViewport(target, {
    baseWidth: DESIGN_SURFACE.width,
    baseHeight: DESIGN_SURFACE.height,
    canvasRect,
  });
};

/** Drags one authored game target onto another target. */
export const dragGameTarget = async (
  page: Page,
  gameId: string,
  from: TargetRect,
  to: TargetRect,
): Promise<void> => {
  const start = await gameTargetRect(page, gameId, from);
  const end = await gameTargetRect(page, gameId, to);
  await dragWithMouse(page, start, end, { framePacing: 'game-loop' });
};

/** Holds one authored game target with the mouse for `holdMs`, then releases. */
export const holdGameTarget = async (
  page: Page,
  gameId: string,
  target: TargetRect,
  holdMs: number,
): Promise<void> => {
  const rect = await gameTargetRect(page, gameId, target);
  const point = centreOf(rect);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.waitForTimeout(holdMs);
  await page.mouse.up();
};

/**
 * Dismisses each word card as it appears; a stage may offer more than one.
 *
 * `skipOpenWordCard` waits on the card's own label changing or disappearing,
 * so consecutive cards are dismissed without a settle sleep in between.
 */
export const dismissWordCards = async (page: Page): Promise<void> => {
  for (let attempt = 0; attempt < WORD_CARD_SKIP_ATTEMPTS; attempt += 1) {
    if (!(await skipOpenWordCard(page))) {
      return;
    }
  }
};