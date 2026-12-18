import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

// The strip module references Phaser's pointer event constant at runtime only
// inside its tap-zone builder; the pure model and layout never touch Phaser.
vi.mock('phaser', () => ({
  default: { Input: { Events: { GAMEOBJECT_POINTER_DOWN: 'gameobjectdown' } } },
}));

import { TARGET_RECTS } from '../content/targets';
import { QUEST_GOALS } from '../questState';
import { GOAL_CELL_SIZE, goalPictureArt } from './questPictures';
import { goalCellCentre, questStripModel } from './questStrip';

/**
 * Quest strip stamping and layout (CK-4, BR-RESCUE-04).
 *
 * The strip shows exactly three picture goals, stamps each only after its
 * chapter commits, and marks the goal the machine says the child is playing.
 */

const STRIP = TARGET_RECTS['quest-strip'];

describe('questStripModel', () => {
  it('shows the three picture goals unstamped on a fresh run', () => {
    const model = questStripModel({ chapter: 1, chaptersDone: [] });

    expect(model.cells.map((cell) => cell.picture)).toEqual(['animals', 'truck', 'lava']);
    expect(model.cells.map((cell) => cell.stamped)).toEqual([false, false, false]);
    expect(model.currentIndex).toBe(0);
  });

  it('stamps only the goals whose chapter committed, in goal order', () => {
    const model = questStripModel({ chapter: 2, chaptersDone: [1] });

    expect(model.cells.map((cell) => cell.stamped)).toEqual([true, false, false]);
    expect(model.currentIndex).toBe(1);
  });

  it('stamps every goal and marks the last cell on a finished run', () => {
    const model = questStripModel({ chapter: 3, chaptersDone: [1, 2, 3] });

    expect(model.cells.map((cell) => cell.stamped)).toEqual([true, true, true]);
    expect(model.currentIndex).toBe(2);
  });

  it('filters a hand-edited duplicate stamp through the goal table', () => {
    const model = questStripModel({ chapter: 3, chaptersDone: [1, 1, 2] });

    expect(model.cells.map((cell) => cell.stamped)).toEqual([true, true, false]);
  });
});

describe('quest strip layout', () => {
  it('tiles the authored strip rect with exactly three 120 px cells', () => {
    const centres = [0, 1, 2].map((index) => goalCellCentre(index));

    expect(centres).toEqual([
      { x: STRIP.x + GOAL_CELL_SIZE / 2, y: STRIP.y + GOAL_CELL_SIZE / 2 },
      { x: STRIP.x + GOAL_CELL_SIZE * 1.5, y: STRIP.y + GOAL_CELL_SIZE / 2 },
      { x: STRIP.x + GOAL_CELL_SIZE * 2.5, y: STRIP.y + GOAL_CELL_SIZE / 2 },
    ]);
    expect(GOAL_CELL_SIZE * 3).toBe(STRIP.width);
    expect(centres[2].x + GOAL_CELL_SIZE / 2).toBe(STRIP.x + STRIP.width);
  });

  it('resolves every goal picture to a shipped SVG', () => {
    for (const goal of QUEST_GOALS) {
      const art = goalPictureArt(goal.picture);
      const folder = art.pack === 'rescue' ? 'volcano-rescue' : 'volcano';
      const path = join(process.cwd(), 'public/assets/games', folder, art.file);

      expect(existsSync(path), `${goal.id}: ${art.file}`).toBe(true);
    }
  });
});