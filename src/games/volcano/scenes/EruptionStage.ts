/**
 * The eruption stage: one pulsing, stage-completing press.
 *
 * The prompt is critical, so the guide waits as long as the child needs; there
 * is no timer that can end the stage. Pressing awards the eruption star, then
 * the scene shakes, smokes, pours lava, bursts confetti, and cheers before the
 * word moments and the cool-down stage begin.
 */

import { ERUPTION_STEP } from '../content/steps';
import { erupt } from '../logic';
import { playEruption, startButtonPulse } from './effects';
import type { VolcanoStageKit } from './stageKit';

/**
 * Runs the eruption stage.
 *
 * Resolves `true` after the eruption effects and their line have played, and
 * `false` when the host cancelled the mount.
 */
export const runEruptionStage = async (kit: VolcanoStageKit): Promise<boolean> => {
  if (kit.isCancelled()) return false;

  const button = kit.art.byTarget['erupt-button'];
  button.setVisible(true);
  const pulse = startButtonPulse(kit.scene, button);

  const pressed = await kit.waitForTapStep(ERUPTION_STEP, button);
  if (!pressed) return false;

  pulse.stop();
  button.setScale(1).setVisible(false);

  kit.apply(erupt(kit.getState()));
  await playEruption(kit);
  if (kit.isCancelled()) return false;

  await kit.sayLine('eruptionBoom');
  return !kit.isCancelled();
};