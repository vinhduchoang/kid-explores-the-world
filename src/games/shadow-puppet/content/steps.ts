/**
 * The Shadow Puppet Festival's authored guide steps.
 *
 * The shape is a structural twin of the platform's `StepContent`, extended
 * with the `dragToId` destination the guide's ghost hand demonstrates. A
 * critical step waits for the child forever; a non-critical step may
 * auto-advance after the ghost-hand demo (BR-7). Exactly four steps are
 * critical: the lamp, the first shadow (Mr. Moon), the first size match (the
 * authored first slide), and the bell (HR-9).
 */

import type { ShadowLineId } from './lines';
import type { ShadowTargetId } from './targets';

/** The action vocabulary shared with the guide contract. */
export type ShadowStepAction = 'tap' | 'drag' | 'hold';

/** One authored step plus its ghost-hand drag destination. */
export type ShadowStepContent = {
  id: string;
  lineId: ShadowLineId;
  targetId: ShadowTargetId;
  action: ShadowStepAction;
  critical: boolean;
  /** Drag destination for the ghost-hand demo; only drag steps declare one. */
  dragToId?: ShadowTargetId;
};

/** A drag step and the destination the ghost hand drags to. */
const dragStep = (
  id: string,
  lineId: ShadowLineId,
  targetId: ShadowTargetId,
  dragToId: ShadowTargetId,
  critical: boolean,
): ShadowStepContent => ({ id, lineId, targetId, action: 'drag', critical, dragToId });

/** A tap step; taps never need a drag destination. */
const tapStep = (
  id: string,
  lineId: ShadowLineId,
  targetId: ShadowTargetId,
  critical = false,
): ShadowStepContent => ({ id, lineId, targetId, action: 'tap', critical });

/**
 * Every authored step: the resume recap gate first, then the missions in play
 * order, then the replay prompt the celebration offers.
 */
export const SHADOW_STEPS: readonly ShadowStepContent[] = [
  tapStep('recap', 'recapContinue', 'recap-continue'),
  dragStep('m1-lamp', 'm1LampPrompt', 'lamp', 'stand', true),
  dragStep('m1-moon', 'm1MoonPrompt', 'puppet-moon', 'moon-middle', true),
  dragStep('m2-rabbit', 'm2RabbitPrompt', 'puppet-rabbit', 'rabbit-middle', false),
  dragStep('m2-bird', 'm2BirdPrompt', 'puppet-bird', 'bird-middle', false),
  // The pinned sizes: moon near the lamp (big), bird middle (medium), rabbit
  // near the screen (small). Each step names its own target; the first
  // authored slide is the critical one.
  dragStep('m3-moon-size', 'm3MoonSizePrompt', 'puppet-moon', 'moon-near-lamp', true),
  dragStep('m3-bird-size', 'm3BirdSizePrompt', 'puppet-bird', 'bird-middle', false),
  dragStep('m3-rabbit-size', 'm3RabbitSizePrompt', 'puppet-rabbit', 'rabbit-near-screen', false),
  tapStep('m3-bell', 'm3BellPrompt', 'bell', true),
  tapStep('replay', 'replayPrompt', 'bell'),
];