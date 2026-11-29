import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { predictBin, type SortExample } from './classifier';
import { TEACH_LINES } from './content/lines';
import {
  BIN_BY_COLOR,
  CORRECTION_STEP,
  GUESS_PROBE,
  GUESS_PROBE_ASSET,
  GUESS_PROBE_CORRECT_BIN,
  TEACH_STEPS,
  TEACH_TOYS,
  WORD_AFTER_TOY,
} from './content/steps';
import {
  FOUR_THREE_FIT_SCALE,
  GAME_HEIGHT,
  GAME_WIDTH,
  MIN_GAME_TARGET_PX,
  MIN_TOUCH_TARGET_CSS_PX,
  TEACH_TARGETS,
} from './content/targets';
import manifest from './manifest';

/**
 * Content lint for Teach Cog's local script: bilingual completeness, line /
 * word / target resolution, the six declared words, touch-sized targets, and
 * the scripted invariants that make Cog's guess wrong by design (CK-10, CK-16,
 * CK-20, CK-23).
 */

const ASSET_ROOT = join(process.cwd(), 'public', 'assets', 'games', 'teach-cog');

/** The four scripted examples exactly as the teach phase records them. */
const SCRIPTED_EXAMPLES: SortExample[] = TEACH_TOYS.map((toy) => ({
  shape: toy.shape,
  color: toy.color,
  bin: toy.bin,
}));

describe('manifest: Teach Cog catalogue entry', () => {
  it('declares the folder ID, icon convention, version, and both languages', () => {
    expect(manifest.id).toBe('teach-cog');
    expect(manifest.icon).toBe('/assets/games/teach-cog/icon.svg');
    expect(manifest.version).toBe(1);
    expect(manifest.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
    expect(manifest.title.display.trim()).not.toBe('');
    expect(manifest.title.mother.trim()).not.toBe('');
    expect(manifest.blurb.display.trim()).not.toBe('');
    expect(manifest.blurb.mother.trim()).not.toBe('');
  });

  it('declares exactly the six resolved AI words', () => {
    expect(manifest.targetWordIds).toEqual(['robot', 'learn', 'shape', 'sort', 'color', 'toy']);
    expect(new Set(manifest.targetWordIds).size).toBe(6);
  });
});

describe('lines: bilingual completeness and word resolution', () => {
  it('gives every line non-empty display and mother text', () => {
    for (const [lineId, line] of Object.entries(TEACH_LINES)) {
      expect(line.display.trim(), lineId).not.toBe('');
      expect(line.mother.trim(), lineId).not.toBe('');
    }
  });

  it('keeps optional helper, repeat, and key words complete', () => {
    for (const line of Object.values(TEACH_LINES)) {
      if (line.helper !== undefined) {
        expect(line.helper.trim()).not.toBe('');
      }
      if (line.repeat !== undefined) {
        expect(line.repeat.display.trim()).not.toBe('');
        expect(line.repeat.mother.trim()).not.toBe('');
      }
      for (const wordId of line.keyWords ?? []) {
        expect(manifest.targetWordIds).toContain(wordId);
      }
    }
  });
});

describe('steps: unique IDs with resolvable lines and targets', () => {
  it('has unique step IDs and only valid drag steps', () => {
    const steps = [...TEACH_STEPS, CORRECTION_STEP];
    const ids = steps.map((step) => step.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const step of steps) {
      expect(step.action).toBe('drag');
      expect(step.critical).toBe(false);
      expect(Object.hasOwn(TEACH_LINES, step.lineId)).toBe(true);
      expect(Object.hasOwn(TEACH_TARGETS, step.targetId)).toBe(true);
    }
  });

  it('declares one teach step per scripted toy', () => {
    expect(TEACH_STEPS).toHaveLength(TEACH_TOYS.length);
    TEACH_STEPS.forEach((step, index) => {
      expect(step.id).toBe(`teach-${TEACH_TOYS[index].id}`);
      expect(step.targetId).toBe(TEACH_TOYS[index].id);
    });
  });
});

describe('targets: inside the design surface and touch-sized', () => {
  it('keeps every target above the 96 CSS px minimum at the 4:3 fit scale', () => {
    expect(MIN_GAME_TARGET_PX).toBe(MIN_TOUCH_TARGET_CSS_PX / FOUR_THREE_FIT_SCALE);
    expect(FOUR_THREE_FIT_SCALE).toBe(0.8);

    const checks = Object.entries(TEACH_TARGETS).map(([id, target]) => ({
      id,
      wideEnough: target.width >= MIN_GAME_TARGET_PX,
      tallEnough: target.height >= MIN_GAME_TARGET_PX,
      inBounds:
        target.x >= 0 &&
        target.y >= 0 &&
        target.x + target.width <= GAME_WIDTH &&
        target.y + target.height <= GAME_HEIGHT,
    }));

    expect(checks).toEqual(
      checks.map((entry) => ({
        ...entry,
        wideEnough: true,
        tallEnough: true,
        inBounds: true,
      })),
    );
  });

  it('has a target for every step, bin, probe, Cog, and replay star', () => {
    for (const step of [...TEACH_STEPS, CORRECTION_STEP]) {
      expect(Object.hasOwn(TEACH_TARGETS, step.targetId)).toBe(true);
    }
    for (const id of ['bin-red', 'bin-blue', 'guess-toy', 'cog', 'replay']) {
      expect(Object.hasOwn(TEACH_TARGETS, id)).toBe(true);
    }
  });

  it('ships every referenced SVG under the game asset folder', () => {
    for (const toy of TEACH_TOYS) {
      expect(existsSync(join(ASSET_ROOT, toy.asset))).toBe(true);
    }
    for (const asset of [GUESS_PROBE_ASSET, 'cog-body.svg', 'bin-red.svg', 'bin-blue.svg']) {
      expect(existsSync(join(ASSET_ROOT, asset))).toBe(true);
    }
  });
});

describe('script: the designed wrong guess and six word moments', () => {
  it('teaches 4-6 toys, sorted by colour, without the probe shape', () => {
    expect(TEACH_TOYS.length).toBeGreaterThanOrEqual(4);
    expect(TEACH_TOYS.length).toBeLessThanOrEqual(6);
    for (const toy of TEACH_TOYS) {
      expect(toy.bin).toBe(BIN_BY_COLOR[toy.color]);
    }
    expect(TEACH_TOYS.some((toy) => toy.shape === GUESS_PROBE.shape)).toBe(false);
  });

  it('makes the classifier wrong before the correction and right after it', () => {
    expect(predictBin(SCRIPTED_EXAMPLES, GUESS_PROBE).bin).not.toBe(GUESS_PROBE_CORRECT_BIN);

    const corrected: SortExample[] = [
      ...SCRIPTED_EXAMPLES,
      { ...GUESS_PROBE, bin: GUESS_PROBE_CORRECT_BIN },
    ];
    expect(predictBin(corrected, GUESS_PROBE).bin).toBe(GUESS_PROBE_CORRECT_BIN);
  });

  it('surfaces exactly the six declared words through word moments', () => {
    const momentWords = Object.values(WORD_AFTER_TOY).filter(
      (wordId): wordId is string => wordId !== null,
    );
    const surfaced = [...momentWords, 'learn', 'robot'];

    expect(surfaced).toHaveLength(6);
    expect(new Set(surfaced)).toEqual(new Set(manifest.targetWordIds));
  });
});