/**
 * The pressure stage: one long press on the magma pump.
 *
 * The child squeezes the pump; gas-rich magma enters the chamber, bubbles rise,
 * and the pressure tube fills. The prompt is critical, so the guide waits as
 * long as the child needs and demonstrates a press-and-wait on the pump rather
 * than a tap. Releasing pauses the fill without losing what the child built;
 * pressing again resumes. At full pressure the stage ends and the full gauge
 * keeps pulsing while the pressure lines and word cards play, so the automatic
 * eruption stays attached to the cause the child just made.
 */

import { PRESSURE_STEP } from '../content/steps';
import { addPressure, PRESSURE_FULL } from '../logic';
import { emitBubble, startPressureSuspense, updatePressureVisuals } from './pressureVisuals';
import type { VolcanoStageKit } from './stageKit';

/** How long the pump must be held for a full chamber. */
export const PRESSURE_HOLD_MS = 2400;

/** The hold accumulation step; twenty ticks fill the gauge. */
export const PRESSURE_TICK_MS = 120;

/**
 * Runs the pressure stage to a full gauge.
 *
 * Resolves `true` when the pressure has reached its full value and `false` only
 * when the host cancelled the mount mid-stage.
 */
export const runPressureStage = async (kit: VolcanoStageKit): Promise<boolean> => {
  if (kit.isCancelled()) return false;

  const pump = kit.art.byTarget.pump;
  let lastBubbleRatio = 0;

  const completed = await kit.waitForHoldStep(PRESSURE_STEP, pump, {
    holdMs: PRESSURE_HOLD_MS,
    tickMs: PRESSURE_TICK_MS,
    onProgress: (ratio) => {
      const state = kit.getState();
      const target = Math.round(ratio * PRESSURE_FULL);
      if (target > state.pressure) {
        kit.apply(addPressure(state, target - state.pressure));
      }
      updatePressureVisuals(kit);

      // One bubble per tenth of the gauge keeps the chamber alive without
      // spawning an object; the pool is finite and pre-created.
      if (ratio - lastBubbleRatio >= 0.1 || (ratio >= 1 && lastBubbleRatio < 1)) {
        emitBubble(kit);
        lastBubbleRatio = ratio;
      }
    },
  });

  if (!completed) return false;

  startPressureSuspense(kit);
  return !kit.isCancelled();
};