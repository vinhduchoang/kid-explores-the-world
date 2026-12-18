/**
 * Volcano Rescue's authored guide steps.
 *
 * The shape is a structural twin of the platform's guide prompt, extended with
 * the `dragToId` destination the ghost hand demonstrates. A critical step
 * waits for the child forever (BR-RESCUE-15); a non-critical step may
 * auto-advance after the ghost-hand demonstration with a cheer. The closure
 * steps (cart ride, truck drive, refill) and the celebration continue are
 * non-critical so an idle child is never stuck; the moments the child must
 * feel herself — talking to Ông Tám, the mountain's rumble, the crossing
 * walk, finding the wrench, the assembly, the hose, the spray, the replay —
 * are critical.
 */

import type { RescueLineId } from './lines';
import type { RescueTargetId } from './targets';

/** The action vocabulary shared with the guide contract. */
export type RescueStepAction = 'tap' | 'drag' | 'hold';

/** One authored step plus its ghost-hand drag destination. */
export type RescueStepContent = {
  id: string;
  lineId: RescueLineId;
  targetId: RescueTargetId;
  action: RescueStepAction;
  critical: boolean;
  /** Drag destination for the ghost-hand demo; only drag steps declare one. */
  dragToId?: RescueTargetId;
};

/** A drag step and the destination the ghost hand drags to. */
const dragStep = (
  id: string,
  lineId: RescueLineId,
  targetId: RescueTargetId,
  dragToId: RescueTargetId,
  critical: boolean,
): RescueStepContent => ({ id, lineId, targetId, action: 'drag', critical, dragToId });

/** A tap step; taps never need a drag destination. */
const tapStep = (
  id: string,
  lineId: RescueLineId,
  targetId: RescueTargetId,
  critical = false,
): RescueStepContent => ({ id, lineId, targetId, action: 'tap', critical });

/** A hold step; the movement pads and the spray are held, never tapped. */
const holdStep = (
  id: string,
  lineId: RescueLineId,
  targetId: RescueTargetId,
  critical: boolean,
): RescueStepContent => ({ id, lineId, targetId, action: 'hold', critical });

/**
 * Every authored step in story order: the recap gate first, then chapters 1–3,
 * then the celebration continue and the replay prompt the ending offers.
 */
export const RESCUE_STEPS: readonly RescueStepContent[] = [
  tapStep('recap', 'recapContinue', 'recap-continue', true),
  // Chapter 1: talk, feel the rumble, walk the crossing, ride the cart.
  tapStep('ch1-talk', 'ch1TalkPrompt', 'context-button', true),
  tapStep('ch1-mountain', 'ch1RumblePrompt', 'mountain', true),
  holdStep('ch1-crossing', 'ch1CrossingPrompt', 'pad-right', true),
  tapStep('ch1-cart', 'ch1CartPrompt', 'cart'),
  // Chapter 2: the trail, the wrench, the assembly, the hose, the pump test.
  holdStep('ch2-collect', 'ch2CollectPrompt', 'pad-right', false),
  tapStep('ch2-wrench', 'ch2WrenchPrompt', 'wrench', true),
  dragStep('ch2-assembly', 'ch2AssemblyPrompt', 'belt-slot-1', 'slot-wheels', true),
  dragStep('ch2-hose', 'ch2HosePrompt', 'hose-end', 'water-tower', true),
  tapStep('ch2-pump-test', 'ch2PumpPrompt', 'truck-pump'),
  tapStep('ch2-drive', 'ch2TruckReady', 'truck'),
  // Chapter 3: aim (auto-aim), hold the spray, refill, then the celebration.
  tapStep('ch3-aim', 'ch3AimPrompt', 'lava-front'),
  holdStep('ch3-spray', 'ch3SprayPrompt', 'context-button', true),
  tapStep('ch3-refill', 'ch3RefillPrompt', 'pump'),
  tapStep('celebration-continue', 'continueStory', 'context-button'),
  tapStep('replay', 'replayPrompt', 'badge', true),
];