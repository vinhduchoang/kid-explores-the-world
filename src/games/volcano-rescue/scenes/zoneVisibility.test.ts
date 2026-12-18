import { describe, expect, it } from 'vitest';

import { afterChapterOne, afterRescue, atLavaFront, run } from '../__fixtures__/storyFixtures';
import { createStoryState, type StoryState } from '../storyMachine';
import { assemblyBenchVisible, visibleZoneProps } from './zoneVisibility';

/**
 * Beat-scoped stage visibility (BR-RESCUE-03, BR-RESCUE-05).
 *
 * The scene commits at beat granularity; these tests pin that a prop appears
 * only on the beat whose guide step uses it. The failing case they guard is the
 * old zone-granular view: the cart over the rooftops during the crossing and
 * the wrench/pump/hose/truck pile-up from the first repair frame.
 */

/** The visible set as a stable, comparable list. */
const shown = (state: StoryState): readonly string[] =>
  [...visibleZoneProps(state)].toSorted();

/** The repair trail with its three parts collected: the wrench quest opens. */
const atWrench = (): StoryState =>
  run(afterChapterOne(), [
    { type: 'partCollected', part: 'wheels' },
    { type: 'partCollected', part: 'hose' },
    { type: 'partCollected', part: 'tank' },
  ]).state;

/** The wrench found: the assembly bench opens. */
const atAssembly = (): StoryState => run(atWrench(), [{ type: 'wrenchFound' }]).state;

/** All four parts placed: the hose connection opens. */
const atHose = (): StoryState =>
  run(atAssembly(), [
    { type: 'partPlaced', part: 'wheels' },
    { type: 'partPlaced', part: 'hose' },
    { type: 'partPlaced', part: 'tank' },
    { type: 'partPlaced', part: 'pump' },
  ]).state;

/** The hose connected: the pump test opens. */
const atPumpTest = (): StoryState => run(atHose(), [{ type: 'hoseConnected' }]).state;

/** The tank filled and the pump cycled: the truck is ready to drive. */
const atTruckDrive = (): StoryState =>
  run(atPumpTest(), [{ type: 'tankFilled' }, { type: 'pumpCycled' }]).state;

describe('the village shows only the current beat', () => {
  it('opens with the context button and nothing else', () => {
    expect(shown(createStoryState())).toEqual(['context-button']);
  });

  it('reveals the mountain at the rumble and the cart only when the rescue waits', () => {
    const rumble = run(createStoryState(), [{ type: 'ongTamTalked' }]).state;
    expect(shown(rumble)).toEqual(['context-button', 'mountain']);

    const crossing = run(rumble, [
      { type: 'mountainTapped' },
      { type: 'lavaSeen' },
    ]).state;
    expect(crossing.beat).toBe('ch1-crossing');
    expect(shown(crossing)).toEqual(['context-button', 'mountain']);

    expect(shown(afterRescue())).toEqual(['cart', 'context-button', 'mountain']);
  });
});

describe('the repair station reveals each interactive prop on its beat', () => {
  it('starts the trail with scenery only', () => {
    const trail = afterChapterOne();
    expect(trail.beat).toBe('ch2-trail');
    expect(shown(trail)).toEqual(['context-button', 'water-tower']);
  });

  it('shows the wrench only on the wrench beat', () => {
    const wrench = atWrench();
    expect(wrench.beat).toBe('ch2-wrench');
    expect(shown(wrench)).toEqual(['context-button', 'water-tower', 'wrench']);

    const assembly = atAssembly();
    expect(assembly.beat).toBe('ch2-assembly');
    expect(shown(assembly)).toEqual(['context-button', 'water-tower']);
  });

  it('adds the hose connector at the hose beat and the pump dial at the pump test', () => {
    const hose = atHose();
    expect(hose.beat).toBe('ch2-hose');
    expect(shown(hose)).toEqual(['context-button', 'hose-end', 'water-tower']);

    const pumpTest = atPumpTest();
    expect(pumpTest.beat).toBe('ch2-pump-test');
    expect(shown(pumpTest)).toEqual([
      'context-button',
      'hose-end',
      'truck-pump',
      'water-tower',
    ]);

    const drive = atTruckDrive();
    expect(drive.beat).toBe('ch2-truck-drive');
    expect(shown(drive)).toEqual([
      'context-button',
      'hose-end',
      'truck-pump',
      'water-tower',
    ]);
  });
});

describe('the assembly bench waits for its beat', () => {
  it('is hidden on the trail and wrench beats, and visible from assembly to drive', () => {
    expect(assemblyBenchVisible(afterChapterOne())).toBe(false);
    expect(assemblyBenchVisible(atWrench())).toBe(false);
    expect(assemblyBenchVisible(atAssembly())).toBe(true);
    expect(assemblyBenchVisible(atHose())).toBe(true);
    expect(assemblyBenchVisible(atPumpTest())).toBe(true);
    expect(assemblyBenchVisible(atTruckDrive())).toBe(true);
  });

  it('is hidden outside chapter two', () => {
    expect(assemblyBenchVisible(createStoryState())).toBe(false);
    expect(assemblyBenchVisible(atLavaFront())).toBe(false);
  });
});

describe('the lava front shows only its control', () => {
  it('keeps the repair props off the lava stage', () => {
    expect(shown(atLavaFront())).toEqual(['context-button']);
  });
});