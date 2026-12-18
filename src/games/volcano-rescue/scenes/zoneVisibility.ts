/**
 * Which authored scene props are on stage at one committed story state.
 *
 * The scene commits at beat granularity, so visibility follows the beat rather
 * than the whole zone: a prop appears on the beat whose guide step uses it and
 * a future-beat prop never covers the stage early. Scenery the zone already
 * shows (the context button, the village mountain after the rumble, the repair
 * station's water tower) stays on stage; only the interactive props that piled
 * up in the zone-granular version are gated here.
 *
 * This module is pure data and rules: no Phaser import, no clock, no random
 * source. `art.ts` applies it and `zoneVisibility.test.ts` pins every beat.
 */

import type { RescueTargetId } from '../content/targets';
import { isBeatAtOrAfter } from '../storyBeats';
import type { StoryState } from '../storyState';

/** The committed state slice visibility reads. */
type VisibilityState = Pick<StoryState, 'chapter' | 'beat' | 'zone'>;

/**
 * The props on stage at one committed state.
 *
 * - Village: the mountain after the rumble, the cart once the rescue waits.
 * - Repair station: the wrench on its beat, the hose from the hose beat, the
 *   pump dial from the pump test; the water tower is scenery from opening.
 * - Lava front: the context button only; the Big Fix HUD is the view's own.
 */
export const visibleZoneProps = (
  state: VisibilityState,
): ReadonlySet<RescueTargetId> => {
  const visible = new Set<RescueTargetId>(['context-button']);
  switch (state.zone) {
    case 'village':
      if (isBeatAtOrAfter(state.chapter, state.beat, 'ch1-rumble')) {
        visible.add('mountain');
      }
      if (isBeatAtOrAfter(state.chapter, state.beat, 'ch1-rescue')) {
        visible.add('cart');
      }
      break;
    case 'repair-station':
      visible.add('water-tower');
      if (state.beat === 'ch2-wrench') {
        visible.add('wrench');
      }
      if (isBeatAtOrAfter(state.chapter, state.beat, 'ch2-hose')) {
        visible.add('hose-end');
      }
      if (isBeatAtOrAfter(state.chapter, state.beat, 'ch2-pump-test')) {
        visible.add('truck-pump');
      }
      break;
    case 'lava-front':
      break;
  }
  return visible;
};

/** The assembly bench (truck chassis + blueprint slots) waits for its beat. */
export const assemblyBenchVisible = (
  state: Pick<StoryState, 'chapter' | 'beat'>,
): boolean => isBeatAtOrAfter(state.chapter, state.beat, 'ch2-assembly');