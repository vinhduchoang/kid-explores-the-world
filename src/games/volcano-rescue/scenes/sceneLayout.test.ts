import { describe, expect, it } from 'vitest';

import { fitArtInBox } from '../../../platform/contract';
import { TARGET_RECTS } from '../content/targets';
import { STORY_ART } from './dialogueLooks';
import { WALK_GROUND_Y } from './movementLayout';

/**
 * The authored scene anchors (BR-RESCUE-03, BR-RESCUE-16).
 *
 * The cart used to hang over the village rooftops because its target rect was
 * centred at y=370 while the art is centred inside the rect. These tests pin
 * the fitted art's bottom to the foreground road band, below the house walls
 * and above the platform guide's bottom bar.
 */

describe('the village cart anchor', () => {
  it('parks the fitted cart on the foreground road below the rooftops', () => {
    const box = fitArtInBox(STORY_ART.cart, TARGET_RECTS.cart);
    const bottom = TARGET_RECTS.cart.y + (TARGET_RECTS.cart.height + box.height) / 2;

    // The walk ground is 560; the foreground road runs below it and the guide
    // bar starts around 640, so the cart's wheels land between them.
    expect(bottom).toBeGreaterThanOrEqual(WALK_GROUND_Y);
    expect(bottom).toBeLessThanOrEqual(WALK_GROUND_Y + 90);
    expect(TARGET_RECTS.cart.y).toBeGreaterThan(420);
  });

  it('keeps the cart touch target at least 120 design px', () => {
    expect(TARGET_RECTS.cart.width).toBeGreaterThanOrEqual(120);
    expect(TARGET_RECTS.cart.height).toBeGreaterThanOrEqual(120);
  });
});