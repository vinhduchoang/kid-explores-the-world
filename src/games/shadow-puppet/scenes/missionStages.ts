/**
 * The three mission controllers: prompts, drops, and the mission rules.
 *
 * Each controller opens the authored guide steps and waits for the committed
 * state to satisfy them, so the story machine stays the only authority on
 * progress. The step-wait plumbing and the demonstration actions live in
 * `missionSteps.ts`; this module owns the brief's per-mission rules:
 *
 * - M1: the lamp prompt is critical and remains if Mr. Moon is placed first;
 *   no shadow appears until the lamp reaches the stand (the shadow layer's
 *   own lamp gate).
 * - M2: the rack puppets are placed at the default middle depth, so three
 *   medium shadows appear and no slide is armed (see `dragRules`).
 * - M3: only a matching detent fills an outline, the bell is accepted only
 *   when every outline is gold, and a premature tap wobbles the bell while
 *   the size match stays active.
 */

import Phaser from 'phaser';

import {
  bellTooSoonLineFor,
  firstUnmatchedPuppet,
  isSizeMatched,
} from '../dragRules';
import type { StoryState } from '../storyState';
import type { ShadowStoryKit } from './storyKit';
import { requireStep, runStep } from './missionSteps';

/** True only for a run that has never placed anything or finished a mission. */
const isFreshRun = (state: StoryState): boolean =>
  state.mission === 1 &&
  state.beat === 'ready' &&
  state.lamp === 'floor' &&
  Object.keys(state.placed).length === 0 &&
  state.missionsDone.length === 0;

/** The committed conditions the mission controllers wait for. */
const isLampOnStand = (state: StoryState): boolean => state.lamp === 'stand';
const isMoonPlaced = (state: StoryState): boolean => state.placed.moon !== undefined;
const isShowStarted = (state: StoryState): boolean => state.beat === 'show';

/** Mission 1: the lamp lift and Mr. Moon, in either order. */
const runFirstMission = async (kit: ShadowStoryKit): Promise<boolean> => {
  if (kit.getState().mission !== 1) return true;

  if (!(await runStep(kit, requireStep('m1-lamp'), isLampOnStand))) return false;
  if (kit.getState().placed.moon !== undefined) {
    return kit.getState().mission === 2;
  }
  if (!(await runStep(kit, requireStep('m1-moon'), isMoonPlaced))) return false;
  return kit.getState().mission === 2;
};

/** Mission 2: Bé Thỏ and Bé Sẻ leave the rack for their home rails. */
const runSecondMission = async (kit: ShadowStoryKit): Promise<boolean> => {
  if (kit.getState().mission !== 2) return true;

  await kit.sayLine('m2Intro');
  if (kit.isCancelled()) return false;

  for (const puppet of ['rabbit', 'bird'] as const) {
    if (kit.getState().placed[puppet] !== undefined) continue;
    const step = requireStep(`m2-${puppet}`);
    const placed = (state: StoryState): boolean => state.placed[puppet] !== undefined;
    if (!(await runStep(kit, step, placed))) return false;
  }
  return kit.getState().mission === 3;
};

/** The bell tap: accepted when ready, otherwise the authored wobble. */
const attachBellTap = (kit: ShadowStoryKit): (() => void) => {
  const bell = kit.art.bell;
  const onTap = (): void => {
    const state = kit.getState();
    if (state.mission !== 3 || state.beat === 'show' || state.beat === 'complete') return;
    if (state.beat === 'm3-ready') {
      kit.applyQuietly({ type: 'bellTapped' });
      return;
    }

    kit.scene.tweens.killTweensOf(bell);
    kit.scene.tweens.add({
      targets: bell,
      angle: { from: -6, to: 6 },
      duration: 90,
      yoyo: true,
      repeat: 1,
      onComplete: () => bell.setAngle(0),
    });
    void kit.sayLine(bellTooSoonLineFor(state));
  };

  bell.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, onTap);
  return () => bell.off(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, onTap);
};

/** Mission 3: the three size matches, the bell, and the show handoff. */
const runThirdMission = async (kit: ShadowStoryKit): Promise<boolean> => {
  const start = kit.getState();
  if (start.mission !== 3 || start.beat === 'show' || start.beat === 'complete') return true;

  const detachBell = attachBellTap(kit);
  try {
    // Re-check after every step: a puppet matched earlier can be knocked off
    // while another puppet's step waits, so the bell prompt opens only when
    // every outline is gold (BR-SHADOW-02/10, TC-SHADOW-34).
    for (;;) {
      const unmatched = firstUnmatchedPuppet(kit.getState());
      if (unmatched === undefined) break;
      const step = requireStep(`m3-${unmatched}-size`);
      const matched = (state: StoryState): boolean => isSizeMatched(state, unmatched);
      if (!(await runStep(kit, step, matched))) return false;
    }

    if (!(await runStep(kit, requireStep('m3-bell'), isShowStarted))) return false;
  } finally {
    detachBell();
  }
  return kit.getState().beat === 'show';
};

/**
 * Runs the three missions in authored order.
 *
 * Resolves true when the bell reaches the show beat and false only when the
 * mount was cancelled. The boot step then plays the celebration, applies the
 * machine's `showFinished`, and offers the replay prompt.
 */
export const runFestivalMissions = async (kit: ShadowStoryKit): Promise<boolean> => {
  if (kit.isCancelled()) return false;
  if (isFreshRun(kit.getState())) {
    await kit.sayLine('m1Intro');
    if (kit.isCancelled()) return false;
  }
  if (!(await runFirstMission(kit))) return false;
  if (!(await runSecondMission(kit))) return false;
  return runThirdMission(kit);
};