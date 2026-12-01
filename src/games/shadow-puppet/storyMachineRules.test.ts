import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { importSpecifiers, stripSourceComments } from '../../test/typescriptSource';
import { afterMissionOne, afterMissionTwo, apply, run } from './__fixtures__/storyFixtures';
import { createStoryState, placementFor } from './storyMachine';

/**
 * The machine's no-fail guards and purity (TC-SHADOW-11..13; HR-9, CK-14/15).
 *
 * Every wrong action keeps the state reference and returns no effects; the
 * scene owns the wobble and guide re-prompt. The static section proves the
 * machine never reaches Phaser, a scene, or a DOM global.
 */

describe('the no-fail guards leave state and effects untouched', () => {
  it('ignores a wrong drop', () => {
    const state = afterMissionTwo();
    const result = apply(state, { type: 'wrongDrop' });

    expect(result.state).toBe(state);
    expect(result.effects).toEqual([]);
  });

  it('ignores a drop on a rail that is not the puppet home', () => {
    const state = afterMissionOne();
    const result = apply(state, { type: 'puppetPlaced', puppet: 'rabbit', rail: 'top' });

    expect(result.state).toBe(state);
    expect(result.effects).toEqual([]);
    expect(placementFor('rabbit', 'bottom')).toBe(true);
    expect(placementFor('rabbit', 'top')).toBe(false);
  });

  it('keeps the size-match requirement active after a premature bell tap', () => {
    const state = afterMissionTwo();
    const result = apply(state, { type: 'bellTapped' });

    expect(result.state).toBe(state);
    expect(result.effects).toEqual([]);
  });

  it('refuses a rack exit, show finish, or replay before their beat', () => {
    const early = createStoryState();
    expect(apply(early, { type: 'puppetLeftRack', puppet: 'rabbit' })).toEqual({
      state: early,
      effects: [],
    });
    expect(apply(early, { type: 'showFinished' })).toEqual({ state: early, effects: [] });
    expect(apply(early, { type: 'replayStart' })).toEqual({ state: early, effects: [] });
  });

  it('refuses a detent change for an unplaced puppet or an unchanged detent', () => {
    const unchanged = afterMissionTwo();
    const repeated = apply(unchanged, {
      type: 'detentChanged',
      puppet: 'moon',
      detent: 'middle',
    });
    const unplaced = createStoryState();
    const early = apply(unplaced, {
      type: 'detentChanged',
      puppet: 'moon',
      detent: 'near-lamp',
    });

    expect(repeated.state).toBe(unchanged);
    expect(repeated.effects).toEqual([]);
    expect(early.state).toBe(unplaced);
    expect(early.effects).toEqual([]);
  });
});

describe('the machine stays pure and framework-free', () => {
  const machineFiles = [
    'storyMachine.ts',
    'storyBeats.ts',
    'storyEffects.ts',
    'storyState.ts',
    'storyPlacement.ts',
    'storySizes.ts',
  ];
  const sources = machineFiles.map((file) => ({
    file,
    source: readFileSync(join(process.cwd(), 'src', 'games', 'shadow-puppet', file), 'utf8'),
  }));

  it('imports no Phaser package and reaches no DOM global (CK-14, CK-15)', () => {
    for (const { file, source } of sources) {
      const code = stripSourceComments(source);
      expect(importSpecifiers(source).filter((specifier) => /phaser/i.test(specifier)), file).toEqual([]);
      expect(code, file).not.toMatch(/\b(?:document|window|HTMLElement|HTMLCanvasElement)\b/);
    }
  });

  it('never mutates the state it is given', () => {
    const state = afterMissionOne();
    const snapshot = structuredClone(state);

    run(state, [
      { type: 'puppetLeftRack', puppet: 'rabbit' },
      { type: 'wrongDrop' },
      { type: 'puppetPlaced', puppet: 'rabbit', rail: 'top' },
      { type: 'puppetPlaced', puppet: 'rabbit', rail: 'bottom' },
      { type: 'detentChanged', puppet: 'moon', detent: 'near-lamp' },
      { type: 'bellTapped' },
    ]);

    expect(state).toEqual(snapshot);
  });
});