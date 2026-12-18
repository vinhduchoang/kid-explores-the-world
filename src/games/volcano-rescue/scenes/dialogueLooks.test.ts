import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { fitArtInBox } from '../../../platform/contract';
import { RESCUE_LINES } from '../content/lines';
import { RESCUE_WORD_LINES } from '../content/moments';
import {
  PICTURE_ART,
  PORTRAIT_ART,
  PORTRAIT_IDS,
  STORY_ART,
  lookFor,
  type DialogueLineId,
} from './dialogueLooks';

/**
 * The dialogue look table (BR-RESCUE-19): every spoken line has a portrait and
 * a pictogram, every referenced file ships, and the one fit rule keeps each
 * picture inside its box at the authored aspect ratio.
 */

/** Every story line and word-card line the card can present. */
const ALL_LINE_IDS = [
  ...Object.keys(RESCUE_LINES),
  ...Object.keys(RESCUE_WORD_LINES),
] as DialogueLineId[];

/** The shipped path of one art spec, either this game's pack or the volcano one. */
const shippedPath = (art: { pack: string; file: string }): string =>
  join(
    process.cwd(),
    'public/assets/games',
    art.pack === 'rescue' ? 'volcano-rescue' : 'volcano',
    art.file,
  );

describe('every spoken line has a face', () => {
  it('covers all story lines and word-card lines', () => {
    expect(ALL_LINE_IDS.length).toBe(45);
  });

  it('resolves a portrait and a pictogram for every line', () => {
    for (const lineId of ALL_LINE_IDS) {
      const look = lookFor(lineId);

      expect(PORTRAIT_IDS, lineId).toContain(look.portrait);
      expect(Object.hasOwn(PICTURE_ART, look.picture), lineId).toBe(true);
    }
  });

  it('uses the five named characters: Ông Tám, Bác Thợ Máy, Bác Chũi, Cô Lan, Pip', () => {
    const speakers = new Set(ALL_LINE_IDS.map((lineId) => lookFor(lineId).portrait));

    expect(speakers).toEqual(
      new Set(['pip', 'ongTam', 'bacThoMay', 'bacChuiSorry', 'coLan']),
    );
    // Bác Chũi has a happy pose too; the celebration props show it.
    expect(PORTRAIT_IDS).toContain('bacChui');
  });
});

describe('the shipped art table', () => {
  it('ships every referenced SVG at its authored pack path', () => {
    for (const art of Object.values(STORY_ART)) {
      expect(existsSync(shippedPath(art)), art.file).toBe(true);
    }
  });

  it('keeps one texture key and one file per entry', () => {
    const arts = Object.values(STORY_ART);

    expect(new Set(arts.map((art) => art.texture)).size).toBe(arts.length);
    expect(new Set(arts.map((art) => art.file)).size).toBe(arts.length);
  });

  it('maps the portraits and pictograms to entries of that table', () => {
    for (const art of [...Object.values(PORTRAIT_ART), ...Object.values(PICTURE_ART)]) {
      expect(Object.values(STORY_ART)).toContain(art);
    }
  });
});

describe('fitArtInBox', () => {
  it('keeps every picture inside the box at its authored aspect ratio', () => {
    const box = { width: 96, height: 96 };

    for (const art of Object.values(STORY_ART)) {
      const size = fitArtInBox(art, box);

      expect(size.width, art.file).toBeLessThanOrEqual(box.width + 1e-9);
      expect(size.height, art.file).toBeLessThanOrEqual(box.height + 1e-9);
      expect(size.width / size.height, art.file).toBeCloseTo(art.width / art.height);
    }
  });

  it('fills the box along the side that runs out first', () => {
    const wide = fitArtInBox(STORY_ART.truck, { width: 100, height: 100 });
    const tall = fitArtInBox(STORY_ART.lava, { width: 100, height: 100 });

    expect(wide.width).toBeCloseTo(100);
    expect(tall.height).toBeCloseTo(100);
  });
});