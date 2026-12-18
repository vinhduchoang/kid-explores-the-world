/**
 * The E2E-only test adapter binding (CK-19; the step-10 reader seam).
 *
 * The shell's bridge owns one stable adapter record per game and hands it to
 * the game as `host.test`; the game installs its live readers into that same
 * object. Outside an E2E build `host.test` is `undefined`, so this module is
 * inert in production. Playwright reads the JSON-safe story snapshot and the
 * same viewport rects the guide uses, and can complete a pending step by ID.
 *
 * The snapshot is detached on read (`immutable-snapshots`): the bridge's JSON
 * round trip must never expose a reference into the live story state.
 */

import type { GameTestAdapter, TargetRect } from '../../platform/contract';
import { stampsFor } from './questState';
import { createStoryState } from './storyMachine';
import type { StoryBeatId } from './storyBeats';
import type { Chapter, RoundCount, ZoneId } from './storyState';
import type { PartKind } from './assemblyRules';

/** How far the current mount has progressed. */
export type RescueTestStatus = 'loading' | 'playing' | 'complete';

/** The JSON-safe snapshot the bridge exposes through `getGameState('volcano-rescue')`. */
export type RescueTestSnapshot = {
  status: RescueTestStatus;
  chapter: Chapter;
  beat: StoryBeatId;
  zone: ZoneId;
  parts: PartKind[];
  roundsDone: RoundCount;
  /** The stamped quest goals, in story order (the E2E spec reads these). */
  stamps: number[];
  badgeEarned: boolean;
  /** True while any resume-recap picture is drawn (the recap-leak observable). */
  recapPicturesVisible: boolean;
  activeStepIds: string[];
};

/** The scene readers the adapter needs; the scene structurally satisfies this. */
export type RescueTestTarget = {
  snapshotForTest(): RescueTestSnapshot;
  targetRectForTest(id: string): TargetRect | null;
  completeTestStep(id: string): void;
};

/** The story before the scene exists, and after it is torn down. */
export const loadingRescueSnapshot = (): RescueTestSnapshot => {
  const state = createStoryState();
  return {
    status: 'loading',
    chapter: state.chapter,
    beat: state.beat,
    zone: state.zone,
    parts: [],
    roundsDone: 0,
    stamps: stampsFor(state),
    badgeEarned: false,
    recapPicturesVisible: false,
    activeStepIds: [],
  };
};

/**
 * Installs the live readers into the bridge-owned adapter and returns a
 * teardown that restores the loading answers.
 *
 * Mutating the handed-in record is the contract's only seam: the record's
 * identity is what makes `getGameState` and `host.test` the same object.
 */
export const bindGameTestAdapter = (
  adapter: GameTestAdapter | undefined,
  getTarget: () => RescueTestTarget | null,
): (() => void) => {
  if (adapter === undefined) {
    return () => undefined;
  }

  adapter.state = () => getTarget()?.snapshotForTest() ?? loadingRescueSnapshot();
  adapter.targetRect = (id) => getTarget()?.targetRectForTest(id) ?? null;
  adapter.complete = (id) => {
    getTarget()?.completeTestStep(id);
  };

  return () => {
    adapter.state = () => loadingRescueSnapshot();
    adapter.targetRect = () => null;
    adapter.complete = () => undefined;
  };
};