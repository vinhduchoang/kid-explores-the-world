/**
 * The step-wait plumbing shared by the three mission controllers.
 *
 * A step settles when its committed condition is reached (the kit completes
 * the prompt) or when the guide settles it first. A non-critical step that
 * auto-advances — or that the E2E bridge completes — is performed by the
 * scene itself through the guide's demonstration drag, which animates the
 * prop without emitting a commit and then applies exactly one machine event.
 * A critical step never auto-advances, so it waits forever (BR-SHADOW-10).
 */

import { isSizeMatched, lampStandPoint, railPoint } from '../dragRules';
import { SHADOW_STEPS, type ShadowStepContent } from '../content/steps';
import type { PuppetId } from '../projection';
import {
  DEFAULT_DETENT,
  HOME_RAILS,
  TARGET_DETENTS,
  type StoryState,
} from '../storyState';
import type { ShadowStoryKit } from './storyKit';

/** How one guide step settles for the mission flow. */
type StepOutcome = 'done' | 'advance' | 'cancelled';

/** The authored step with this ID; content is static, so a miss is a bug. */
export const requireStep = (id: string): ShadowStepContent => {
  const step = SHADOW_STEPS.find((candidate) => candidate.id === id);
  if (step === undefined) {
    throw new Error(`[shadow-puppet] missing authored guide step: ${id}`);
  }
  return step;
};

/**
 * Waits for the step's committed condition or for the guide to settle it.
 *
 * `done` means the committed state satisfied the condition. `advance` means
 * the guide auto-advanced the step — or the bridge completed it — so the flow
 * must perform the authored action itself.
 */
const waitForStep = (
  kit: ShadowStoryKit,
  step: ShadowStepContent,
  satisfied: (state: StoryState) => boolean,
): Promise<StepOutcome> => {
  const guideStep = kit.promptStep(step);
  if (satisfied(kit.getState())) {
    guideStep.complete();
    return Promise.resolve('done');
  }

  return new Promise<StepOutcome>((resolve) => {
    let settled = false;
    let off: (() => void) | undefined;

    const finish = (outcome: StepOutcome): void => {
      if (settled) return;
      settled = true;
      off?.();
      resolve(outcome);
    };

    off = kit.onStateChange((state) => {
      if (!satisfied(state)) return;
      guideStep.complete();
      finish('done');
    });
    void guideStep.outcome.then((outcome) => {
      finish(outcome === 'cancelled' ? 'cancelled' : 'advance');
    });
  });
};

/** Performs the lamp lift the guide demonstrated; it commits on landing. */
const demoLamp = async (kit: ShadowStoryKit): Promise<boolean> => {
  if (!(await kit.dragTo({ kind: 'lamp' }, lampStandPoint()))) return false;
  await kit.apply({ type: 'lampPlaced' });
  return true;
};

/** Performs one rack placement after the ghost-hand demo. */
const demoPlacement = async (kit: ShadowStoryKit, puppet: PuppetId): Promise<boolean> => {
  if (kit.getState().placed[puppet] !== undefined) return true;
  if (!(await kit.dragTo({ kind: 'puppet', puppet }, railPoint(puppet, DEFAULT_DETENT)))) {
    return false;
  }
  await kit.apply({ type: 'puppetLeftRack', puppet });
  await kit.apply({ type: 'puppetPlaced', puppet, rail: HOME_RAILS[puppet] });
  return true;
};

/** Performs one size slide to the puppet's authored target detent. */
const demoSlide = async (kit: ShadowStoryKit, puppet: PuppetId): Promise<boolean> => {
  if (isSizeMatched(kit.getState(), puppet)) return true;
  const detent = TARGET_DETENTS[puppet];
  if (!(await kit.dragTo({ kind: 'puppet', puppet }, railPoint(puppet, detent)))) return false;
  await kit.apply({ type: 'detentChanged', puppet, detent });
  return true;
};

/** The authored action behind one step, for the guide's own advance. */
const performStep = async (kit: ShadowStoryKit, step: ShadowStepContent): Promise<boolean> => {
  switch (step.id) {
    case 'm1-lamp':
      return demoLamp(kit);
    case 'm1-moon':
      return demoPlacement(kit, 'moon');
    case 'm2-rabbit':
      return demoPlacement(kit, 'rabbit');
    case 'm2-bird':
      return demoPlacement(kit, 'bird');
    case 'm3-moon-size':
      return demoSlide(kit, 'moon');
    case 'm3-bird-size':
      return demoSlide(kit, 'bird');
    case 'm3-rabbit-size':
      return demoSlide(kit, 'rabbit');
    case 'm3-bell':
      await kit.apply({ type: 'bellTapped' });
      return true;
    default:
      return false;
  }
};

/**
 * Waits for one authored step and performs it only when the guide advanced it.
 *
 * Resolves false only when the mount was cancelled.
 */
export const runStep = async (
  kit: ShadowStoryKit,
  step: ShadowStepContent,
  satisfied: (state: StoryState) => boolean,
): Promise<boolean> => {
  const outcome = await waitForStep(kit, step, satisfied);
  if (outcome === 'cancelled') return false;
  if (outcome === 'done') return true;
  return performStep(kit, step);
};