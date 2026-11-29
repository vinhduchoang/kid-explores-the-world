import { describe, expect, it } from 'vitest';

import { CELEBRATION_COLORS, layoutCelebrationPieces } from './celebration';

/**
 * The guide overlay and the hub sticker wall both render confetti from this
 * module, so these tests pin the shared palette and the exact deterministic
 * layout each surface relies on.
 */

/** The overlay's cheer density: 12 pieces, four delay steps. */
const GUIDE_LAYOUT = { count: 12, spread: 8, offset: 3, delaySteps: 4 };

/** The sticker wall's celebration density: 18 pieces, six delay steps. */
const STICKER_WALL_LAYOUT = { count: 18, spread: 37, offset: 5, delaySteps: 6 };

describe('celebration visuals', () => {
  it('exposes exactly the five-colour brand celebration palette', () => {
    expect(CELEBRATION_COLORS).toEqual(['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#f78c6b']);
  });

  it('lays out the guide cheer pieces deterministically', () => {
    const pieces = layoutCelebrationPieces(GUIDE_LAYOUT);

    expect(pieces).toHaveLength(12);
    expect(pieces[0]).toEqual({ left: '3%', delay: '0s', color: '#ffd166' });
    expect(pieces[5]).toEqual({ left: '43%', delay: '0.06s', color: '#ffd166' });
    expect(pieces[11]).toEqual({ left: '91%', delay: '0.18s', color: '#ef476f' });
    // The same layout always yields the same pieces, so renders cannot flicker.
    expect(layoutCelebrationPieces(GUIDE_LAYOUT)).toEqual(pieces);
  });

  it('lays out the sticker wall pieces from the same formula', () => {
    const pieces = layoutCelebrationPieces(STICKER_WALL_LAYOUT);

    expect(pieces).toHaveLength(18);
    expect(pieces[0]).toEqual({ left: '5%', delay: '0s', color: '#ffd166' });
    expect(pieces[17]?.left).toBe('34%');
    expect(pieces[17]?.color).toBe('#06d6a0');
    expect(Number.parseFloat(pieces[17]?.delay ?? '')).toBe(0.3);
  });

  it('returns no pieces for an empty celebration', () => {
    expect(layoutCelebrationPieces({ count: 0, spread: 8, offset: 3, delaySteps: 4 })).toEqual([]);
  });
});