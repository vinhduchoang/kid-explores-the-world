import { describe, expect, it } from 'vitest';

import { fitPicture, type PictureBox } from './fitPicture';
import { FESTIVAL_TEXTURES, type FestivalTextureKey } from './textures';

/** The quest goal cell's picture box, in design pixels. */
const QUEST_BOX: PictureBox = { width: 76, height: 60 };

/** Every scene texture, so the fit rule is checked against real authored sizes. */
const textureKeys = (): FestivalTextureKey[] =>
  Object.keys(FESTIVAL_TEXTURES) as FestivalTextureKey[];

describe('fitPicture', () => {
  it('fills the box along the side that runs out first', () => {
    const wide = fitPicture('puppet-rack', QUEST_BOX);
    const tall = fitPicture('screen-face', QUEST_BOX);

    expect(wide.width).toBeCloseTo(QUEST_BOX.width);
    expect(wide.height).toBeCloseTo(QUEST_BOX.width / 3);
    expect(tall.height).toBeCloseTo(QUEST_BOX.height);
    expect(tall.width).toBeCloseTo((500 / 520) * QUEST_BOX.height);
  });

  it('keeps every picture inside the box at its authored aspect ratio', () => {
    for (const texture of textureKeys()) {
      const size = fitPicture(texture, QUEST_BOX);
      const spec = FESTIVAL_TEXTURES[texture];

      expect(size.width, texture).toBeLessThanOrEqual(QUEST_BOX.width + 1e-9);
      expect(size.height, texture).toBeLessThanOrEqual(QUEST_BOX.height + 1e-9);
      expect(size.width / size.height, texture).toBeCloseTo(spec.width / spec.height);
    }
  });
});