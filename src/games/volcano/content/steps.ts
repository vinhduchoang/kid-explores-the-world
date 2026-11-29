/**
 * Volcano Lab's authored guide steps in play order (CK-21, CK-22).
 *
 * The shape is a structural twin of the platform's `StepContent`: games import
 * only the contract, so the game owns this type and the shared validator
 * accepts it structurally. Heat and water drags are non-critical, so the guide
 * may auto-advance them after the ghost-hand demo; the eruption and the two
 * flower taps are critical and wait for the child (CK-14, CK-19).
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

/** One stone drag; all three are forgiving, non-critical steps. */
const stoneStep = (index: 1 | 2 | 3): VolcanoStepContent => ({
  id: `heat-stone-${index}`,
  lineId: 'heatStone',
  targetId: `stone-${index}`,
  action: 'drag',
  critical: false,
});

/** One water drag; non-critical like the stone drags. */
const waterStep = (index: 1 | 2 | 3): VolcanoStepContent => ({
  id: `cool-water-${index}`,
  lineId: 'coolDrop',
  targetId: `water-${index}`,
  action: 'drag',
  critical: false,
});

/** The three heat drags, in the order the guide offers them. */
export const HEAT_STEPS: readonly VolcanoStepContent[] = [
  stoneStep(1),
  stoneStep(2),
  stoneStep(3),
];

/** The stage-completing eruption press; it waits for the child forever. */
export const ERUPTION_STEP: VolcanoStepContent = {
  id: 'eruption',
  lineId: 'eruptionPrompt',
  targetId: 'erupt-button',
  action: 'tap',
  critical: true,
};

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
  ...HEAT_STEPS,
  ERUPTION_STEP,
  ...COOL_STEPS,
  CELEBRATE_STEP,
  REPLAY_STEP,
];