import { describe, expect, it } from 'vitest';

import { fitArtInBox, type PictureBox } from './pictureFit';

/**
 * The shared aspect-fit rule, the re-homed owner of Shadow Puppet's retired
 * `fitPicture` suite (same titles and assertions, the texture accessor moved
 * to the call sites). Both story games size their story art through this one
 * function, so the rule it pins is the rule every picture follows.
 */

/** The quest goal cell's picture box, in design pixels. */
const QUEST_BOX: PictureBox = { width: 76, height: 60 };

/**
 * Art specs with the same authored proportions the game suites pinned: a wide
 * 3:1 piece (the puppet rack) and a tall 500x520 piece (the screen face).
 */
const ART_SPECS = {
  wide: { width: 300, height: 100 },
  tall: { width: 500, height: 520 },
} as const;

/** Every authored spec, so the fit rule is checked against varied shapes. */
const artEntries = (): { name: string; art: PictureBox }[] =>
  Object.entries(ART_SPECS).map(([name, art]) => ({ name, art }));

describe('fitArtInBox', () => {
  it('fills the box along the side that runs out first', () => {
    const wide = fitArtInBox(ART_SPECS.wide, QUEST_BOX);
    const tall = fitArtInBox(ART_SPECS.tall, QUEST_BOX);

    expect(wide.width).toBeCloseTo(QUEST_BOX.width);
    expect(wide.height).toBeCloseTo(QUEST_BOX.width / 3);
    expect(tall.height).toBeCloseTo(QUEST_BOX.height);
    expect(tall.width).toBeCloseTo((500 / 520) * QUEST_BOX.height);
  });

  it('keeps every picture inside the box at its authored aspect ratio', () => {
    for (const { name, art } of artEntries()) {
      const size = fitArtInBox(art, QUEST_BOX);

      expect(size.width, name).toBeLessThanOrEqual(QUEST_BOX.width + 1e-9);
      expect(size.height, name).toBeLessThanOrEqual(QUEST_BOX.height + 1e-9);
      expect(size.width / size.height, name).toBeCloseTo(art.width / art.height);
    }
  });
});