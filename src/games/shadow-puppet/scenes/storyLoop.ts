/**
 * The festival's one story loop: resume gate → three missions → celebration →
 * replay, repeated until the child leaves or the mount ends.
 *
 * The loop owns no rule of its own. The three missions are `missionStages`, the
 * rewards come from the machine's `showFinished` effects through the story kit,
 * the celebration only visualizes, and the save guards live in `storySave`.
 * What the loop owns is the ORDER the brief pins (HR-20):
 *
 * 1. a saved run opens the three-picture recap and waits for its continue
 *    (or the guide's own settle) before restoring the beat and placements;
 * 2. the missions run to the show beat;
 * 3. the show plays, Cô Đèn turns happy, `showFinished` pays the third star and
 *    the badge, and the bell offers the replay;
 * 4. a replay clears the run fields (the badge survives) and the loop starts
 *    the missions again.
 *
 * Failures leave through the mount guard, so the shell still shows the friendly
 * napping screen and the trace stays in development.
 *
 * Each flow step is a module-level function taking the mount's options (and the
 * resume gate's state) explicitly, so `startStoryLoop` stays a composition and
 * every step stays readable on its own.
 */

import Phaser from 'phaser';

import type { GameHost, GuideStep } from '../../../platform/contract';
import { routeToHost } from '../mountGuard';
import { loadStorySave, type StorySave } from '../storySave';
import type { Celebration } from './celebration';
import { requireStep } from './missionSteps';
import { runFestivalMissions } from './missionStages';
import type { ResumeRecap } from './resumeRecap';
import type { ShadowStoryKit } from './storyKit';

/** Everything one mounted loop needs from the scene and the UI layers. */
export type StoryLoopOptions = {
  host: GameHost;
  kit: ShadowStoryKit;
  celebration: Celebration;
  recap: ResumeRecap;
  isCancelled: () => boolean;
};

/** The scene-facing handle: the recap press and nothing else. */
export type StoryLoop = {
  /** The recap's continue press; a press before the gate opens is ignored. */
  resumeFromRecap(): void;
};

/** The resume gate's one shared state: the loaded save and the live recap step. */
type RecapGate = {
  pendingSave: StorySave | null;
  recapStep: GuideStep | null;
};

/** Runs one story task; a failure ends at the host, never as an orphan. */
const launch = (options: StoryLoopOptions, task: Promise<void>): void => {
  void task.catch((error: unknown) => {
    if (!options.isCancelled()) {
      routeToHost(options.host, error);
      return;
    }
    // The mount is gone, so there is no napping screen left to show; keep
    // the trace in development (`log-before-swallowing`).
    if (import.meta.env.DEV) {
      console.warn('[shadow-puppet] a cancelled story task failed.', error);
    }
  });
};

/** Waits for the bell replay tap or the guide's own settle of the prompt. */
const waitForReplay = (kit: ShadowStoryKit): Promise<boolean> => {
  const step = kit.promptStep(requireStep('replay'));
  const bell = kit.art.bell;
  const tapEvent = Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN;

  return new Promise<boolean>((resolve) => {
    const onTap = (): void => {
      bell.off(tapEvent, onTap);
      step.complete();
      resolve(true);
    };
    bell.on(tapEvent, onTap);
    void step.outcome.then((outcome) => {
      bell.off(tapEvent, onTap);
      resolve(outcome !== 'cancelled');
    });
  });
};

/**
 * Plays the show and the rewards; resolves true when the child replays.
 *
 * The mission flow resolves only after the bell transition's effects — its
 * line and modal `stage` word card — have finished, because the kit notifies
 * state listeners after dispatching them. The show therefore starts on a
 * settled stage, never behind the card.
 */
const playCelebration = async (options: StoryLoopOptions): Promise<boolean> => {
  const { kit, celebration } = options;
  await celebration.playShow();
  if (options.isCancelled()) return false;

  // The happy portrait turns before the thanks line: the machine's
  // `showFinished` speaks that line, pays the third star, and shows the
  // badge through the kit's `celebrate` effect.
  celebration.showThanks();
  await kit.apply({ type: 'showFinished' });
  if (options.isCancelled()) return false;

  celebration.offerReplay();
  const replayed = await waitForReplay(kit);
  celebration.reset();
  return replayed;
};

/** Runs the missions and their celebration until the mount ends. */
const playStory = async (options: StoryLoopOptions): Promise<void> => {
  while (!options.isCancelled()) {
    if (!(await runFestivalMissions(options.kit))) return;
    if (!(await playCelebration(options))) return;
    // The replay clears the run fields and keeps the badge (BR-SHADOW-08).
    await options.kit.apply({ type: 'replayStart' });
  }
};

/** Restores the saved run once, then starts play. */
const resumeFromRecap = (options: StoryLoopOptions, gate: RecapGate): void => {
  const save = gate.pendingSave;
  if (save === null || options.isCancelled()) return;

  gate.pendingSave = null;
  options.recap.hide();
  gate.recapStep?.complete();
  gate.recapStep = null;
  options.kit.restore(save);
  launch(options, playStory(options));
};

/** The resume gate: the recap card, its line, and the guide's own settle. */
const waitForRecap = async (
  options: StoryLoopOptions,
  gate: RecapGate,
  save: StorySave,
): Promise<void> => {
  gate.pendingSave = save;
  options.recap.show(save.missionsDone);
  await options.kit.sayLine('recapIntro');
  // A press before the prompt existed already started play; a teardown ends
  // the gate without restoring anything.
  if (options.isCancelled() || gate.pendingSave === null) return;

  const step = options.kit.promptStep(requireStep('recap'));
  gate.recapStep = step;
  const outcome = await step.outcome;
  if (outcome === 'cancelled' || options.isCancelled()) return;
  resumeFromRecap(options, gate);
};

/** Loads the stored run, then resumes it or starts a fresh play. */
const run = async (options: StoryLoopOptions, gate: RecapGate): Promise<void> => {
  const load = await loadStorySave(options.host.storage);
  if (options.isCancelled()) return;
  if (load.status === 'resume') {
    await waitForRecap(options, gate, load.save);
    return;
  }
  // Fresh, corrupt, and newer-than-this-build records all start a new run;
  // `storySave.commit` owns the no-overwrite guard for the read-only case.
  await playStory(options);
};

/**
 * Starts the loop for one mount.
 *
 * The returned handle is called by the recap's own continue control. The loop
 * starts immediately, so the save read and the resume gate need no scene tick.
 */
export const startStoryLoop = (options: StoryLoopOptions): StoryLoop => {
  const gate: RecapGate = { pendingSave: null, recapStep: null };

  launch(options, run(options, gate));
  return { resumeFromRecap: () => resumeFromRecap(options, gate) };
};