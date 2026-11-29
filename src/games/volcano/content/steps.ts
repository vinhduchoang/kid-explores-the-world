/**
 * Volcano Lab's authored guide steps in play order (CK-21, CK-22).
 *
 * The shape is a structural twin of the platform's `StepContent`: games import
 * only the contract, so the game owns this type and the shared validator
 * accepts it structurally. The pressure hold and the two flower taps are
 * critical and wait for the child (CK-14, CK-19); the water drags are
 * non-critical, so the guide may auto-advance them after the ghost-hand demo.
 */

import type { VolcanoLineId } from './lines';
import type { VolcanoTargetId } from './targets';

/** The action vocabulary shared with the guide contract. */
export type VolcanoStepAction = 'tap' | 'drag' | 'hold';

/** One authored step: what to say, what to touch, and whether it may auto-advance. */
export type VolcanoStepContent = {
  id: string;
  lineId: VolcanoLineId;
  targetId: VolcanoTargetId;
  action: VolcanoStepAction;
  critical?: boolean;
};

/**
 * The pressure hold: one long press on the magma pump.
 *
 * It is the stage-completing interaction, so it is critical: the guide
 * demonstrates the press-and-wait gesture and never auto-erupts the volcano.
 */
export const PRESSURE_STEP: VolcanoStepContent = {
  id: 'pressure',
  lineId: 'pressurePump',
  targetId: 'pump',
  action: 'hold',
  critical: true,
};

/** One water drag; non-critical like the old heat drags were. */
const waterStep = (index: 1 | 2 | 3): VolcanoStepContent => ({
  id: `cool-water-${index}`,
  lineId: 'coolDrop',
  targetId: `water-${index}`,
  action: 'drag',
  critical: false,
});

/** The three cool-down water drags. */
export const COOL_STEPS: readonly VolcanoStepContent[] = [
  waterStep(1),
  waterStep(2),
  waterStep(3),
];

/** The first flower tap: a celebration the child starts. */
export const CELEBRATE_STEP: VolcanoStepContent = {
  id: 'celebrate',
  lineId: 'celebration',
  targetId: 'flower',
  action: 'tap',
  critical: true,
};

/** The second flower tap: a deliberate replay, never an accidental restart. */
export const REPLAY_STEP: VolcanoStepContent = {
  id: 'replay',
  lineId: 'replayPrompt',
  targetId: 'flower',
  action: 'tap',
  critical: true,
};

/** Every authored step, in play order. */
export const VOLCANO_STEPS: readonly VolcanoStepContent[] = [
  PRESSURE_STEP,
  ...COOL_STEPS,
  CELEBRATE_STEP,
  REPLAY_STEP,
];