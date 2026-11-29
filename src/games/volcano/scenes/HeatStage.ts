/**
 * The heat stage: three forgiving stone drags into the magma chamber.
 *
 * Only the stone the guide is currently pointing at is draggable, so a stray
 * drag can never move an idle stone out of place. Each completed drag adds one
 * stone, and the third one completes the stage and earns the heat star. The
 * steps are non-critical, so the guide may auto-advance one after its demo.
 */

import { HEAT_STEPS } from '../content/steps';
import { addStone } from '../logic';
import { setDragEnabled } from './art';
import { absorbStone } from './effects';
import type { VolcanoStageKit } from './stageKit';

/**
 * Runs the heat stage to completion.
 *
 * Resolves `true` when all three stones are in and `false` when the host
 * cancelled the mount mid-stage.
 */
export const runHeatStage = async (kit: VolcanoStageKit): Promise<boolean> => {
  for (const stone of kit.art.stones) {
    setDragEnabled(stone, false);
  }

  for (const step of HEAT_STEPS) {
    if (kit.isCancelled()) return false;

    const stone = kit.art.byTarget[step.targetId];
    setDragEnabled(stone, true);
    const completed = await kit.waitForDragStep(step, stone, 'magma');
    if (!completed) return false;

    kit.apply(addStone(kit.getState()));
    absorbStone(kit, stone);
  }

  return true;
};