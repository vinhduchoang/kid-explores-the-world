import { describe, expect, it } from 'vitest';

import { PART_KINDS, type AssemblyView, type PartKind } from '../assemblyRules';
import {
  PART_TEXTURE_KEYS,
  createAssemblyBench,
  resolveDrop,
  slotRect,
  slotUnderPoint,
} from './assemblyBench';
import { rectCenter } from './targetGeometry';

/**
 * The bench's drop geometry and its no-fail reporting (CK-5).
 *
 * The pure 4x4 table already owns snap-versus-wobble; these tests prove the
 * bench maps points onto the authored slots, snaps exactly onto the matching
 * slot centre, and reports a wrong drop without touching the state.
 */

const midAssembly = (): AssemblyView => ({
  beat: 'ch2-assembly',
  parts: ['wheels', 'hose', 'tank', 'pump'],
  placedParts: {},
});

describe('slot geometry', () => {
  it('finds each slot at its own centre', () => {
    for (const part of PART_KINDS) {
      expect(slotUnderPoint(rectCenter(slotRect(part)))).toBe(part);
    }
  });

  it('finds no slot between the blueprint slots or off the row', () => {
    // The wheels slot ends at x=500 and the hose slot begins at x=540.
    expect(slotUnderPoint({ x: 520, y: 380 })).toBeUndefined();
    expect(slotUnderPoint({ x: 640, y: 100 })).toBeUndefined();
  });

  it('keeps every slot at the 120 px target and every art key distinct', () => {
    expect(new Set(PART_KINDS.map((part) => PART_TEXTURE_KEYS[part])).size).toBe(PART_KINDS.length);
    for (const part of PART_KINDS) {
      expect(slotRect(part).width).toBe(120);
      expect(slotRect(part).height).toBe(120);
    }
  });
});

describe('drop resolution', () => {
  it('snaps a part only onto its matching slot centre', () => {
    for (const part of PART_KINDS) {
      const resolved = resolveDrop(midAssembly(), part, rectCenter(slotRect(part)));
      expect(resolved.decision).toEqual({ kind: 'snap', slot: part });
      expect(resolved.snapTo).toEqual(rectCenter(slotRect(part)));
    }
  });

  it('wobbles every wrong part and every off-slot release', () => {
    for (const part of PART_KINDS) {
      for (const slot of PART_KINDS) {
        if (slot === part) continue;
        expect(resolveDrop(midAssembly(), part, rectCenter(slotRect(slot))).decision).toEqual({
          kind: 'wobble',
        });
      }
    }
    expect(resolveDrop(midAssembly(), 'wheels', { x: 200, y: 200 }).decision).toEqual({
      kind: 'wobble',
    });
  });

  it('changes no state while resolving every cell', () => {
    const view = midAssembly();
    const before = JSON.stringify(view);

    for (const part of PART_KINDS) {
      for (const slot of PART_KINDS) {
        resolveDrop(view, part, rectCenter(slotRect(slot)));
      }
    }

    expect(JSON.stringify(view)).toBe(before);
  });
});

/** A fake image with only the fields the bench mutates. */
const createFakeImage = () => {
  const image = {
    alpha: 1,
    setDisplaySize: () => image,
    setAlpha: (value: number) => {
      image.alpha = value;
      return image;
    },
    setDepth: () => image,
    destroy: () => undefined,
  };
  return image;
};

/** A scene slice with the bench's factories and tween manager. */
const createFakeScene = (): Phaser.Scene =>
  ({
    add: { image: () => createFakeImage() },
    tweens: { add: (config: unknown) => config, killTweensOf: () => undefined },
  }) as unknown as Phaser.Scene;

describe('the mounted bench', () => {
  it('reports a snap once and a wobble once, with no state change', () => {
    const view = midAssembly();
    const before = JSON.stringify(view);
    const snapped: PartKind[] = [];
    const wobbled: PartKind[] = [];
    const bench = createAssemblyBench({
      scene: createFakeScene(),
      getView: () => view,
      onSnap: (part) => snapped.push(part),
      onWobble: (part) => wobbled.push(part),
    });

    const accepted = bench.dropAt('wheels', rectCenter(slotRect('wheels')));
    expect(accepted).toEqual({ kind: 'snap', to: rectCenter(slotRect('wheels')) });
    expect(snapped).toEqual(['wheels']);

    const rejected = bench.dropAt('hose', rectCenter(slotRect('wheels')));
    expect(rejected).toEqual({ kind: 'wobble' });
    expect(wobbled).toEqual(['hose']);
    expect(JSON.stringify(view)).toBe(before);
  });
});