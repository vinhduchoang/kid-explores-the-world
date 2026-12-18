/**
 * The beat dance: how one mounted loop walks the beats and their steps.
 *
 * The dance owns no rule of its own: beats and rewards come from the machine
 * and the views commit through the story kit. What it owns is the beat ORDER
 * surface — the authored step per beat, the big-fix spray/refill sub-loop,
 * the eruption reveal, and the celebration cues per beat. `storyLoop.ts`
 * composes the dance with the resume gate and the replay completion.
 */

import { STORY_BEATS, type StoryBeatId } from '../storyBeats';
import { RESCUE_STEPS, type RescueStepContent } from '../content/steps';
import type { StoryState } from '../storyState';
import { celebrationCuesAt, type Celebration } from './celebration';
import type { RescueStoryKit } from './storyKit';

/** Everything one walk of beats needs. */
export type StoryDanceOptions = {
  kit: RescueStoryKit;
  celebration: Celebration;
  /** True once the host has begun tearing this mount down. */
  isCancelled: () => boolean;
};

/** The authored step with this ID; content is static, so a miss is a bug. */
export const requireStep = (id: string): RescueStepContent => {
  const step = RESCUE_STEPS.find((candidate) => candidate.id === id);
  if (step === undefined) {
    throw new Error(`[volcano-rescue] missing authored guide step: ${id}`);
  }
  return step;
};

/** The authored step one story beat prompts, when the beat has one. */
const beatStep = (beat: StoryBeatId): RescueStepContent | undefined => {
  const storyBeat = STORY_BEATS.find((candidate) => candidate.id === beat);
  return storyBeat?.stepId === undefined ? undefined : requireStep(storyBeat.stepId);
};

/**
 * Waits for the step's committed condition or for the guide to settle it.
 *
 * `satisfied` is re-checked on every committed state; once met, the prompt is
 * completed. A cancelled prompt ends the wait; a demonstrated non-critical
 * step commits through the kit's auto-advance action, so this waiter never
 * performs a story action itself.
 */
const waitForStep = (
  kit: RescueStoryKit,
  step: RescueStepContent,
  satisfied: (state: StoryState) => boolean,
): Promise<boolean> => {
  const guideStep = kit.promptStep(step);
  if (satisfied(kit.getState())) {
    guideStep.complete();
    return Promise.resolve(true);
  }

  return new Promise<boolean>((resolve) => {
    let settled = false;
    let off: (() => void) | undefined;

    const finish = (result: boolean): void => {
      if (settled) {
        return;
      }
      settled = true;
      off?.();
      resolve(result);
    };

    off = kit.onStateChange((state) => {
      if (!satisfied(state)) {
        return;
      }
      guideStep.complete();
      finish(true);
    });
    void guideStep.outcome.then((outcome) => {
      if (outcome === 'cancelled') {
        finish(false);
      }
    });
  });
};

/** Plays the authored celebration cues of one beat (the badge beat's trio too). */
const playBeatCues = (options: StoryDanceOptions, storyBeat: StoryBeatId): void => {
  for (const cue of celebrationCuesAt(options.kit.getState(), storyBeat)) {
    options.celebration.play(cue);
  }
};

/** Plays the mountain's eruption reveal, resolving when it settles. */
const playEruption = (kit: RescueStoryKit): Promise<void> =>
  new Promise<void>((resolve) => {
    kit.art.erupt(resolve);
  });

/**
 * The big-fix sub-loop: spray with a full tank, refill with the five-tap
 * pump, repeat until the machine opens the celebration after round three.
 */
const runSprayWait = async (options: StoryDanceOptions): Promise<boolean> => {
  const { kit } = options;
  for (;;) {
    if (options.isCancelled()) {
      return false;
    }
    const state = kit.getState();
    if (state.beat !== 'ch3-spray') {
      return true;
    }
    const step = state.tankFull ? requireStep('ch3-spray') : requireStep('ch3-refill');
    const satisfied = state.tankFull
      ? (next: StoryState) => next.beat !== 'ch3-spray' || !next.tankFull
      : (next: StoryState) => next.beat !== 'ch3-spray' || next.tankFull;
    if (!(await waitForStep(kit, step, satisfied))) {
      return false;
    }
  }
};

/** Runs one beat: entry choreography, its authored step, or its scene commit. */
const runBeat = async (options: StoryDanceOptions, beat: StoryBeatId): Promise<boolean> => {
  const { kit } = options;
  if (beat === 'ch3-spray') {
    return runSprayWait(options);
  }
  if (beat === 'ch1-lava') {
    // The eruption beat carries no step: the machine already spoke its line
    // and opened the lava word card; the reveal settles, then the scene
    // commits the authored `lavaSeen` transition.
    await playEruption(kit);
    if (options.isCancelled()) {
      return false;
    }
    await kit.apply({ type: 'lavaSeen' });
    return true;
  }
  if (beat === 'ch2-pump-test' && !kit.getState().tankFull) {
    // The connected hose filled the tower's tank; a restored mid-beat save
    // without the fill re-applies it (the machine gates the duplicate).
    await kit.apply({ type: 'tankFilled' });
    if (options.isCancelled()) {
      return false;
    }
  }

  playBeatCues(options, beat);
  const step = beatStep(beat);
  if (step === undefined) {
    throw new Error(`[volcano-rescue] beat without a step or choreography: ${beat}`);
  }
  return waitForStep(kit, step, (state) => state.beat !== beat);
};

/** Walks the beats from the current one until the celebrations close. */
const runChapters = async (options: StoryDanceOptions): Promise<boolean> => {
  const { kit } = options;
  for (;;) {
    if (options.isCancelled()) {
      return false;
    }
    const state = kit.getState();
    if (state.beat === 'complete') {
      return true;
    }
    if (!(await runBeat(options, state.beat))) {
      return false;
    }
  }
};

/** Runs the three chapters from the current committed state. */
export const runStoryChapters = async (
  options: StoryDanceOptions,
): Promise<boolean> => runChapters(options);