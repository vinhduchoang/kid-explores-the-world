import { describe, expect, it, vi } from 'vitest';

import type Phaser from 'phaser';

import type { PartKind } from '../assemblyRules';
import { createBeltDrag } from './toolBeltDrag';
import type { BeltMount } from './toolBeltMount';

/**
 * The belt's settle bookkeeping (CK-5, the e2e wrong-part lane).
 *
 * A wobbled card stays on the belt, so it must stay registered in the card
 * map: removing the entry without destroying the card makes the next sync
 * create a duplicate that sits on top of the real card and blocks the next
 * drag. A snapped card is destroyed and leaves the map.
 */

/** A card stand-in with only the members the drag layer touches. */
const cardOf = () => ({
  x: 1188,
  y: 100,
  destroy: vi.fn(),
  setPosition: vi.fn(),
});

/** A structural mount whose tween runs when the test calls `runTween`. */
const mountWith = (outcome: 'snap' | 'wobble') => {
  const card = cardOf();
  const tweens: Array<() => void> = [];
  const mount = {
    scene: {
      tweens: {
        killTweensOf: vi.fn(),
        add: (config: { onComplete?: () => void }) => {
          tweens.push(config.onComplete ?? (() => undefined));
          return {};
        },
      },
    },
    options: {
      getView: () => ({ parts: ['wheels', 'hose'] as PartKind[], placedParts: {} }),
      onRelease: () =>
        outcome === 'snap'
          ? { kind: 'snap', to: { x: 440, y: 380 } }
          : { kind: 'wobble' },
    },
    reducedMotion: false,
    cards: new Map<PartKind, ReturnType<typeof cardOf>>([['wheels', card]]),
    settling: new Set<PartKind>(['wheels']),
    active: { part: 'wheels' as PartKind, card, pointerId: 1, offsetX: 0, offsetY: 0 },
    disposed: false,
  } as unknown as BeltMount;

  const handlers = createBeltDrag(mount, vi.fn());
  handlers.end({ id: 1 } as Phaser.Input.Pointer);

  return { mount, card, runTween: () => tweens.forEach((complete) => complete()) };
};

describe('the settled belt card', () => {
  it('removes a snapped card from the map and destroys it', () => {
    const { mount, card, runTween } = mountWith('snap');

    runTween();

    expect(mount.cards.has('wheels')).toBe(false);
    expect(card.destroy).toHaveBeenCalledTimes(1);
  });

  it('keeps a wobbled card registered so the next sync reuses it', () => {
    const { mount, card, runTween } = mountWith('wobble');

    runTween();

    expect(mount.cards.get('wheels')).toBe(card);
    expect(card.destroy).not.toHaveBeenCalled();
  });
});