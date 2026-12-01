import { describe, expect, it } from 'vitest';

import { readRepoFile } from '../../../test/repoFile';
import { stripSourceComments } from '../../../test/typescriptSource';
import { ART_DEPTH, SHADOW_LAYER_DEPTH } from './sceneLayers';

/**
 * The festival's paint order (TC-SHADOW-41, BR-SHADOW-16).
 *
 * The M3 ghost targets are the child's only visual specification when a
 * wrong, oversized shadow covers the paper, so they must draw above the live
 * shadows and below the story UI.
 */

describe('festival paint order', () => {
  it('keeps the mission-3 ghost targets above the live shadows', () => {
    expect(ART_DEPTH.ghostOutlines).toBeGreaterThan(SHADOW_LAYER_DEPTH);
  });

  it('keeps the ghosts below the cutaway portraits', () => {
    expect(ART_DEPTH.ghostOutlines).toBeLessThan(ART_DEPTH.portraits);
  });

  it('wires the ghost sprites to the layer constant', () => {
    expect(stripSourceComments(readRepoFile('src/games/shadow-puppet/scenes/art.ts'))).toContain(
      '.setDepth(ART_DEPTH.ghostOutlines)',
    );
  });
});