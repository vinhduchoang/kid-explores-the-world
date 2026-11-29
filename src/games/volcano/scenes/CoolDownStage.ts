/**
 * The cool-down stage: three water drags, the rock, and the flower.
 *
 * The water drags are non-critical and forgiving; the third drop turns the
 * lava into rock, sprouts the flower, and earns the cool-down star. The stage
 * then teaches `rock` and waits for two deliberate, critical flower taps: one
 * to celebrate and one to replay. The scene restarts only after the second tap,
 * so the child never loses the finished picture by accident.
 */

import { CELEBRATE_STEP, COOL_STEPS, REPLAY_STEP } from '../content/steps';
import { addWater } from '../logic';
import { setDragEnabled } from './art';
import { burstConfetti } from './confetti';
import { absorbWater, playCoolDown } from './coolingEffects';
import { resetVisuals } from './resetVisuals';
import type { VolcanoStageKit } from './stageKit';

/** Whether the child asked for another play or the mount was cancelled. */
export type CoolDownOutcome = 'replay' | 'cancelled';

/** Runs the water drags and the two flower taps. */
export const runCoolDownStage = async (kit: VolcanoStageKit): Promise<CoolDownOutcome> => {
  for (const drop of kit.art.waterDrops) {
    drop.setVisible(true);
    setDragEnabled(drop, false);
  }

  for (const step of COOL_STEPS) {
    if (kit.isCancelled()) return 'cancelled';

    const drop = kit.art.byTarget[step.targetId];
    setDragEnabled(drop, true);
    const completed = await kit.waitForDragStep(step, drop, 'lava');
    if (!completed) return 'cancelled';

    kit.apply(addWater(kit.getState()));
    absorbWater(kit, drop);
  }

  playCoolDown(kit);
  if (!(await kit.runWordMoments('cool'))) return 'cancelled';

  const flower = kit.art.byTarget.flower;
  const celebrated = await kit.waitForTapStep(CELEBRATE_STEP, flower);
  if (!celebrated) return 'cancelled';

  burstConfetti(kit.scene, kit.art.confetti, { x: flower.x, y: flower.y }, {
    reducedMotion: kit.reducedMotion,
  });
  kit.host.guide.celebrate();

  const replayRequested = await kit.waitForTapStep(REPLAY_STEP, flower);
  if (!replayRequested) return 'cancelled';

  kit.reset();
  resetVisuals(kit);
  return 'replay';
};