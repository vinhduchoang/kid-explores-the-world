import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { importSpecifiers, stripSourceComments } from '../../test/typescriptSource';
import { afterMissionOne, afterMissionTwo, afterSizes } from './__fixtures__/storyFixtures';
import { TARGET_RECTS } from './content/targets';
import {
  RAIL_SNAP_TOLERANCE,
  bellTooSoonLineFor,
  commitEventFor,
  committedPosition,
  dropDecision,
  firstUnmatchedPuppet,
  isLampDraggable,
  isPuppetDraggable,
  isSizeMatched,
  lampFloorPoint,
  lampStandPoint,
  rackPoint,
  railPoint,
  returnPoint,
  snapPoint,
  type DragState,
} from './dragRules';
import { GEOMETRY, PUPPET_IDS, projectScale } from './projection';
import { createStoryState } from './storyMachine';

/**
 * Drop and snap decisions (TC-SHADOW-11/12; HR-9; CK-14).
 *
 * The wrong-rail release and the home-rail snap are pure cases here; the
 * mission-2 gating pins the slide semantics: a puppet placed in mission 2
 * stays at its medium shadow until mission 3 arms the size match.
 */

describe('which props the committed state arms', () => {
  it('arms the lamp and Mr Moon in mission 1, and nothing else', () => {
    const fresh = createStoryState();
    expect(isLampDraggable(fresh)).toBe(true);
    expect(isPuppetDraggable(fresh, 'moon')).toBe(true);
    expect(isPuppetDraggable(fresh, 'bird')).toBe(false);
    expect(isPuppetDraggable(fresh, 'rabbit')).toBe(false);
  });

  it('arms the two unplaced rack puppets in mission 2 and locks the placed moon', () => {
    const state = afterMissionOne();
    expect(isLampDraggable(state)).toBe(false);
    expect(isPuppetDraggable(state, 'moon')).toBe(false);
    expect(isPuppetDraggable(state, 'rabbit')).toBe(true);
    expect(isPuppetDraggable(state, 'bird')).toBe(true);
  });

  it('arms the placed puppets for the mission 3 size match and locks them once matched', () => {
    const sliding = afterMissionTwo();
    const ready = afterSizes();
    expect(ready.beat).toBe('m3-ready');
    for (const puppet of PUPPET_IDS) {
      expect(isPuppetDraggable(sliding, puppet), puppet).toBe(true);
      expect(isPuppetDraggable(ready, puppet), puppet).toBe(false);
    }
  });
});

/** A moon-rail drop point `offset` design pixels above the top rail. */
const aboveTop = (offset: number): { x: number; y: number } => ({
  x: 460,
  y: GEOMETRY.rails.top - offset,
});

describe('the mission-3 size repair order', () => {
  it('returns the first placed puppet whose detent is off target', () => {
    const moonMatched: DragState = {
      ...afterMissionTwo(),
      detents: { moon: 'near-lamp', bird: 'middle', rabbit: 'middle' },
    };
    const birdOff: DragState = {
      ...afterMissionTwo(),
      detents: { moon: 'near-lamp', bird: 'near-lamp', rabbit: 'middle' },
    };

    expect(firstUnmatchedPuppet(afterMissionTwo())).toBe('moon');
    expect(firstUnmatchedPuppet(moonMatched)).toBe('rabbit');
    expect(firstUnmatchedPuppet(birdOff)).toBe('bird');
    expect(firstUnmatchedPuppet(afterSizes())).toBeUndefined();
  });

  it('ignores an unplaced puppet so a hand-edited save cannot loop', () => {
    const withUnplacedMoon: DragState = {
      ...afterMissionTwo(),
      placed: { bird: 'middle', rabbit: 'bottom' },
    };

    expect(firstUnmatchedPuppet(withUnplacedMoon)).toBe('rabbit');
  });

  it('names the first unmatched puppet in the premature-bell line', () => {
    const moonMatched: DragState = {
      ...afterMissionTwo(),
      detents: { moon: 'near-lamp', bird: 'middle', rabbit: 'middle' },
    };
    const birdOff: DragState = {
      ...afterMissionTwo(),
      detents: { moon: 'near-lamp', bird: 'near-lamp', rabbit: 'middle' },
    };

    expect(bellTooSoonLineFor(afterMissionTwo())).toBe('bellTooSoonMoon');
    expect(bellTooSoonLineFor(moonMatched)).toBe('bellTooSoonRabbit');
    expect(bellTooSoonLineFor(birdOff)).toBe('bellTooSoonBird');
    expect(bellTooSoonLineFor(afterSizes())).toBe('bellTooSoon');
  });
});

describe('drop decisions', () => {
  it('snaps the lamp only near the stand light point', () => {
    const fresh = createStoryState();
    const lamp = { kind: 'lamp' } as const;

    expect(dropDecision(fresh, lamp, lampStandPoint())).toEqual({ kind: 'lamp-snap' });
    expect(dropDecision(fresh, lamp, lampFloorPoint())).toEqual({ kind: 'wobble-return' });
    expect(dropDecision(afterMissionOne(), lamp, lampStandPoint())).toEqual({
      kind: 'wobble-return',
    });
  });

  it('snaps a home-rail release to the default middle depth on a new placement', () => {
    const fresh = createStoryState();
    const moon = { kind: 'puppet', puppet: 'moon' } as const;

    expect(dropDecision(fresh, moon, { x: GEOMETRY.detents['near-screen'], y: GEOMETRY.rails.top }))
      .toEqual({ kind: 'puppet-snap', puppet: 'moon', detent: 'middle', placement: true });
    expect(
      dropDecision(afterMissionOne(), { kind: 'puppet', puppet: 'rabbit' }, {
        x: GEOMETRY.detents['near-lamp'],
        y: GEOMETRY.rails.bottom,
      }),
    ).toEqual({ kind: 'puppet-snap', puppet: 'rabbit', detent: 'middle', placement: true });
  });

  it('wobbles a release on another rail and beyond the outer tolerance edge', () => {
    const fresh = createStoryState();
    const moon = { kind: 'puppet', puppet: 'moon' } as const;

    expect(dropDecision(fresh, moon, { x: 460, y: GEOMETRY.rails.middle })).toEqual({
      kind: 'wobble-return',
    });
    expect(dropDecision(fresh, moon, aboveTop(RAIL_SNAP_TOLERANCE + 1))).toEqual({
      kind: 'wobble-return',
    });
    expect(dropDecision(fresh, moon, aboveTop(RAIL_SNAP_TOLERANCE))).toMatchObject({
      kind: 'puppet-snap',
    });
  });

  it('wobbles a release of a puppet the state has not armed', () => {
    const fresh = createStoryState();
    expect(dropDecision(fresh, { kind: 'puppet', puppet: 'rabbit' }, {
      x: 460,
      y: GEOMETRY.rails.bottom,
    })).toEqual({ kind: 'wobble-return' });
    expect(dropDecision(afterMissionOne(), { kind: 'puppet', puppet: 'moon' }, {
      x: 460,
      y: GEOMETRY.rails.top,
    })).toEqual({ kind: 'wobble-return' });
  });

  it('accepts any home-rail detent in mission 3 and shows its own shadow size', () => {
    const sliding = afterMissionTwo();
    const moon = { kind: 'puppet', puppet: 'moon' } as const;
    const decision = dropDecision(sliding, moon, {
      x: GEOMETRY.detents['near-screen'],
      y: GEOMETRY.rails.top,
    });

    expect(decision).toEqual({
      kind: 'puppet-snap',
      puppet: 'moon',
      detent: 'near-screen',
      placement: false,
    });
    if (decision.kind !== 'puppet-snap') throw new Error('expected a puppet snap');
    expect(projectScale(GEOMETRY, GEOMETRY.detents[decision.detent])).toBeCloseTo(1.3);
    expect(dropDecision(sliding, moon, { x: 360, y: GEOMETRY.rails.middle })).toEqual({
      kind: 'wobble-return',
    });
  });
});

describe('positions and commit events', () => {
  it('derives every point from the pinned projection and target tables', () => {
    expect(lampStandPoint()).toEqual(GEOMETRY.lamp);
    expect(lampFloorPoint()).toEqual({
      x: TARGET_RECTS.lamp.x + TARGET_RECTS.lamp.width / 2,
      y: TARGET_RECTS.lamp.y + TARGET_RECTS.lamp.height / 2,
    });
    expect(rackPoint('bird')).toEqual({
      x: TARGET_RECTS['puppet-bird'].x + TARGET_RECTS['puppet-bird'].width / 2,
      y: TARGET_RECTS['puppet-bird'].y + TARGET_RECTS['puppet-bird'].height / 2,
    });
    expect(railPoint('rabbit', 'near-lamp')).toEqual({
      x: GEOMETRY.detents['near-lamp'],
      y: GEOMETRY.rails.bottom,
    });
  });

  it('returns a wobbled prop to its committed spot', () => {
    const missionTwo = afterMissionOne();
    expect(returnPoint(missionTwo, { kind: 'lamp' })).toEqual(lampFloorPoint());
    expect(returnPoint(missionTwo, { kind: 'puppet', puppet: 'rabbit' })).toEqual(
      rackPoint('rabbit'),
    );
    expect(returnPoint(afterMissionTwo(), { kind: 'puppet', puppet: 'rabbit' })).toEqual(
      railPoint('rabbit', 'middle'),
    );
    expect(committedPosition(createStoryState(), 'moon')).toEqual(rackPoint('moon'));
    expect(isSizeMatched(afterSizes(), 'moon')).toBe(true);
  });

  it('reports the machine event each snap commits', () => {
    expect(commitEventFor({ kind: 'lamp-snap' })).toEqual({ type: 'lampPlaced' });
    expect(
      commitEventFor({ kind: 'puppet-snap', puppet: 'rabbit', detent: 'middle', placement: true }),
    ).toEqual({ type: 'puppetPlaced', puppet: 'rabbit', rail: 'bottom' });
    expect(
      commitEventFor({ kind: 'puppet-snap', puppet: 'moon', detent: 'near-lamp', placement: false }),
    ).toEqual({ type: 'detentChanged', puppet: 'moon', detent: 'near-lamp' });
    expect(snapPoint({ kind: 'puppet-snap', puppet: 'moon', detent: 'near-lamp', placement: false }))
      .toEqual(railPoint('moon', 'near-lamp'));
  });
});

describe('the rules stay pure', () => {
  it('imports no Phaser and reaches no DOM global (CK-14)', () => {
    const source = readFileSync(
      join(process.cwd(), 'src', 'games', 'shadow-puppet', 'dragRules.ts'),
      'utf8',
    );

    expect(importSpecifiers(source).filter((specifier) => /phaser/i.test(specifier))).toEqual([]);
    expect(stripSourceComments(source)).not.toMatch(
      /\b(?:document|window|HTMLElement|HTMLCanvasElement)\b/,
    );
  });
});