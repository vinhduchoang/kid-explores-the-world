import { describe, expect, it } from 'vitest';

import { WORD_ENTRIES } from '../../platform/content/lexicon';
import { validateAll } from '../../platform/content/validateContent';
import { discoverGames, folderOf } from '../../platform/registry/discovery';
import { parseManifest } from '../../platform/registry/manifestSchema';
import {
  COOL_STEPS,
  PRESSURE_STEP,
  VOLCANO_CONTENT,
  VOLCANO_LINES,
  VOLCANO_STEPS,
  WORD_MOMENTS,
} from './content';
import { VOLCANO_HEIGHT, VOLCANO_WIDTH } from './designSurface';
import manifest, { VOLCANO_WORD_IDS } from './manifest';
import { MIN_INTERACTIVE_SIZE, TARGET_RECTS } from './content/targets';
import { TEXTURES } from './scenes/textures';

/** The 4:3 witness viewport (1024x768) scales the base down to 0.8. */
const FOUR_THREE_SCALE = 0.8;

/** A synthetic lazy loader; discovery only checks that one exists. */
const loader = async (): Promise<unknown> => ({
  mount: async () => undefined,
  unmount: async () => undefined,
});

describe('volcano manifest and discovery', () => {
  it('declares exactly the six shared science words', () => {
    expect(manifest.id).toBe('volcano');
    expect(manifest.targetWordIds).toEqual([...VOLCANO_WORD_IDS]);
    expect(manifest.targetWordIds).toEqual([
      'magma',
      'hot',
      'volcano',
      'lava',
      'boom',
      'rock',
    ]);
    expect(new Set(manifest.targetWordIds).size).toBe(6);
  });

  it('uses the folder-icon convention, a hex accent, and schema version 1', () => {
    expect(manifest.icon).toBe('/assets/games/volcano/icon.svg');
    expect(manifest.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
    expect(manifest.version).toBe(1);
    expect(manifest.title.display).not.toBe('');
    expect(manifest.title.mother).not.toBe('');
    expect(manifest.blurb.display).not.toBe('');
    expect(manifest.blurb.mother).not.toBe('');
  });

  it('is discovered in its own folder with a matching id and a valid manifest', () => {
    const folder = 'volcano';
    const manifestPath = `../../games/${folder}/manifest.ts`;
    const result = discoverGames({
      manifests: { [manifestPath]: manifest },
      loaders: { [`../../games/${folder}/index.ts`]: loader },
    });

    expect(parseManifest(manifest)).toEqual({ ok: true, manifest });
    expect(folderOf(manifestPath)).toBe(manifest.id);
    expect(result.quarantined).toEqual([]);
    expect(result.games).toHaveLength(1);
    expect(result.games[0]).toMatchObject({ folder, manifest });
  });
});

describe('volcano content integrity', () => {
  it('passes the shared content lint with zero issues', () => {
    expect(
      validateAll({
        manifests: [manifest],
        contents: [VOLCANO_CONTENT],
        lexicon: WORD_ENTRIES,
      }),
    ).toEqual([]);
  });

  it('keeps every line bilingual with non-empty display and mother text', () => {
    for (const [lineId, line] of Object.entries(VOLCANO_LINES)) {
      expect(line.display.trim(), `${lineId}.display`).not.toBe('');
      expect(line.mother.trim(), `${lineId}.mother`).not.toBe('');
      if (line.repeat !== undefined) {
        expect(line.repeat.display.trim()).not.toBe('');
        expect(line.repeat.mother.trim()).not.toBe('');
      }
    }
  });

  it('resolves every step line and target, with unique step ids', () => {
    const targetIds = new Set(Object.keys(TARGET_RECTS));
    const stepIds = new Set<string>();

    for (const step of VOLCANO_STEPS) {
      expect(Object.hasOwn(VOLCANO_LINES, step.lineId), step.lineId).toBe(true);
      expect(targetIds.has(step.targetId), step.targetId).toBe(true);
      expect(stepIds.has(step.id), step.id).toBe(false);
      stepIds.add(step.id);
    }
    expect(VOLCANO_STEPS).toHaveLength(6);
  });

  it('keeps water drags non-critical and the stage-completing steps critical', () => {
    expect(PRESSURE_STEP).toMatchObject({ action: 'hold', critical: true });
    expect(COOL_STEPS.every((step) => step.action === 'drag')).toBe(true);
    expect(COOL_STEPS.every((step) => step.critical === false)).toBe(true);
    expect(VOLCANO_STEPS.filter((step) => step.critical === true)).toHaveLength(3);
  });

  it('teaches every target word exactly once, in its stage', () => {
    const momentWords = Object.values(WORD_MOMENTS)
      .flat()
      .map((moment) => moment.wordId);

    expect(momentWords.toSorted()).toEqual([...VOLCANO_WORD_IDS].toSorted());
    expect(new Set(momentWords).size).toBe(momentWords.length);
    for (const moment of Object.values(WORD_MOMENTS).flat()) {
      expect(VOLCANO_LINES[moment.lineId].keyWords).toContain(moment.wordId);
    }
  });
});

describe('volcano target geometry', () => {
  it('keeps every declared rect inside the 1280x720 design surface', () => {
    for (const [id, rect] of Object.entries(TARGET_RECTS)) {
      expect(rect.x, id).toBeGreaterThanOrEqual(0);
      expect(rect.y, id).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width, id).toBeLessThanOrEqual(VOLCANO_WIDTH);
      expect(rect.y + rect.height, id).toBeLessThanOrEqual(VOLCANO_HEIGHT);
    }
  });

  it('meets the 96 CSS px minimum for every interactive target at 4:3', () => {
    const interactiveIds = new Set(VOLCANO_STEPS.map((step) => step.targetId));

    for (const id of interactiveIds) {
      const rect = TARGET_RECTS[id];
      expect(rect.width, id).toBeGreaterThanOrEqual(MIN_INTERACTIVE_SIZE);
      expect(rect.height, id).toBeGreaterThanOrEqual(MIN_INTERACTIVE_SIZE);
      expect(rect.width * FOUR_THREE_SCALE, id).toBeGreaterThanOrEqual(96);
      expect(rect.height * FOUR_THREE_SCALE, id).toBeGreaterThanOrEqual(96);
    }
  });

  it('authors every texture-backed target at its declared rect size', () => {
    const targetTextures = [
      ['pump', 'pump'],
      ['lava', 'river'],
      ['water-1', 'water'],
      ['water-2', 'water'],
      ['water-3', 'water'],
      ['flower', 'flower'],
    ] as const;

    for (const [targetId, textureKey] of targetTextures) {
      expect(TEXTURES[textureKey].width, targetId).toBe(TARGET_RECTS[targetId].width);
      expect(TEXTURES[textureKey].height, targetId).toBe(TARGET_RECTS[targetId].height);
    }
  });
});