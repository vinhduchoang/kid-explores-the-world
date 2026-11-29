/**
 * The eruption stage: the volcano blows on its own at full pressure.
 *
 * There is no control and no prompt: the pressure the child just built is the
 * cause. The effects play first, so the visible eruption stays attached to the
 * full gauge and its suspense; the state then earns the eruption star and moves
 * to cool-down. The stage is never cancelled by a timer — only by navigation.
 */

import { erupt } from '../logic';
import { playEruption } from './eruptionEffects';
import type { VolcanoStageKit } from './stageKit';

/**
 * Runs the automatic eruption.
 *
 * Resolves `true` after the eruption effects and their line have played, and
 * `false` when the host cancelled the mount.
 */
export const runEruptionStage = async (kit: VolcanoStageKit): Promise<boolean> => {
  if (kit.isCancelled()) return false;

  await playEruption(kit);
  if (kit.isCancelled()) return false;

  kit.apply(erupt(kit.getState()));

  await kit.sayLine('eruptionBoom');
  return !kit.isCancelled();
};