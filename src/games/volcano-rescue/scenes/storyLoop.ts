/**
 * Volcano Rescue's one story loop: resume gate → chapters → celebration →
 * replay, repeated until the child leaves or the mount ends.
 *
 * This module owns the ORDER the brief pins (BR-RESCUE-11, BR-RESCUE-12):
 *
 * 1. a saved run opens the three-picture recap and waits for its continue
 *    (or the guide's own settle) before restoring the beat and placements;
 * 2. the chapters run beat by beat — `storyDance.ts` owns that walk;
 * 3. the replay prompt waits for the badge tap, then `replayStart` clears
 *    the run (the badge and stars stay) and the loop restarts at chapter 1.
 *
 * Failures leave through the mount guard, so the shell still shows the
 * friendly napping screen and the trace stays in development.
 */

import type Phaser from 'phaser';

import { routeToHost, type GameHost, type GuideStep } from '../../../platform/contract';
import { TARGET_RECTS } from '../content/targets';
import { stampsFor } from '../questState';
import { loadStorySave, type StorySave } from '../storySave';
import { rectContains } from './targetGeometry';
import type { Celebration } from './celebration';
import { requireStep, runStoryChapters, type StoryDanceOptions } from './storyDance';
import type { RescueStoryKit } from './storyKit';
import type { ResumeRecap } from './resumeRecap';
import { logDev } from './storyPorts';

/** Everything one mounted loop needs from the scene and the kit. */
export type StoryLoopOptions = {
  host: GameHost;
  kit: RescueStoryKit;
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
      routeToHost(options.host, 'volcano-rescue', error);
      return;
    }
    // The mount is gone, so there is no napping screen left to show; keep
    // the trace in development (`log-before-swallowing`).
    logDev('a cancelled story task failed.', error);
  });
};

/** Waits for the badge tap or the guide's own settle of the replay prompt. */
const waitForReplay = (options: StoryLoopOptions): Promise<boolean> => {
  const { kit } = options;
  const step = kit.promptStep(requireStep('replay'));
  const badgeRect = TARGET_RECTS['badge'];

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const onTap = (pointer: Phaser.Input.Pointer): void => {
      if (settled || !rectContains(badgeRect, { x: pointer.worldX, y: pointer.worldY })) {
        return;
      }
      settled = true;
      kit.scene.input.off('pointerdown', onTap);
      step.complete();
      resolve(true);
    };
    kit.scene.input.on('pointerdown', onTap);
    void step.outcome.then((outcome) => {
      if (settled) {
        return;
      }
      settled = true;
      kit.scene.input.off('pointerdown', onTap);
      resolve(outcome !== 'cancelled');
    });
  });
};

/** Rings the badge, waits for the replay, then restarts the run once. */
const playCompletion = async (options: StoryLoopOptions): Promise<boolean> => {
  const { kit, celebration } = options;
  celebration.offerReplay();
  const replayed = await waitForReplay(options);
  if (!replayed || options.isCancelled()) {
    return false;
  }
  celebration.reset();
  // The replay is a committed action: the badge and stars stay, the run
  // clears, and one save records chapter 1 (BR-RESCUE-12).
  await kit.apply({ type: 'replayStart' });
  return true;
};

/** Runs the chapters and their replay celebration until the mount ends. */
const playStory = async (options: StoryLoopOptions): Promise<void> => {
  while (!options.isCancelled()) {
    if (!(await runChaptersOnce(options))) {
      return;
    }
    if (!(await playCompletion(options))) {
      return;
    }
  }
};

/** One chapters walk through the dance, forwarding the shared options. */
const runChaptersOnce = async (options: StoryLoopOptions): Promise<boolean> =>
  runStoryChapters({
    kit: options.kit,
    celebration: options.celebration,
    isCancelled: options.isCancelled,
  } satisfies StoryDanceOptions);

/** Restores the saved run once, then starts play. */
const resumeFromRecap = (options: StoryLoopOptions, gate: RecapGate): void => {
  const save = gate.pendingSave;
  if (save === null || options.isCancelled()) {
    return;
  }

  gate.pendingSave = null;
  options.recap.hide();
  gate.recapStep?.complete();
  gate.recapStep = null;
  options.kit.restore(save);
  launch(options, playStory(options));
};

/** The resume gate: the recap pictures, its line, and the guide's own settle. */
const waitForRecap = async (
  options: StoryLoopOptions,
  gate: RecapGate,
  save: StorySave,
): Promise<void> => {
  gate.pendingSave = save;
  options.recap.show(stampsFor(save));
  await options.kit.sayLine('recapIntro');
  // A press before the prompt existed already started play; a teardown ends
  // the gate without restoring anything.
  if (options.isCancelled() || gate.pendingSave === null) {
    return;
  }

  const step = options.kit.promptStep(requireStep('recap'));
  gate.recapStep = step;
  const outcome = await step.outcome;
  if (outcome === 'cancelled' || options.isCancelled()) {
    return;
  }
  resumeFromRecap(options, gate);
};

/** Loads the stored run, then resumes it or starts a fresh play. */
const run = async (options: StoryLoopOptions, gate: RecapGate): Promise<void> => {
  const load = await loadStorySave(options.host.storage);
  if (options.isCancelled()) {
    return;
  }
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