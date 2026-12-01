/**
 * The E2E-only test adapter binding (CK-19; the step-14 reader seam).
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
import type { DetentId, PuppetId, RailId } from './projection';
import { stampsFor } from './questState';
import { createStoryState } from './storyMachine';
import type { StoryBeatId } from './storyBeats';
import type { LampPosition, StoryMission } from './storySave';

/** How far the current mount has progressed. */
export type FestivalTestStatus = 'loading' | 'playing' | 'complete';

/** The JSON-safe snapshot the bridge exposes through `getGameState('shadow-puppet')`. */
export type FestivalTestSnapshot = {
  status: FestivalTestStatus;
  mission: StoryMission;
  beat: StoryBeatId;
  lamp: LampPosition;
  placed: Partial<Record<PuppetId, RailId>>;
  detents: Partial<Record<PuppetId, DetentId>>;
  missionsDone: StoryMission[];
  badgeEarned: boolean;
  /** The stamped quest goals, in story order (the E2E spec reads these). */
  stamps: number[];
  /** True while any resume-recap picture is drawn (the recap-leak observable). */
  recapPicturesVisible: boolean;
  activeStepIds: string[];
  /** True while the celebration's shadow show runs. */
  inShow: boolean;
};

/** The scene readers the adapter needs; the scene structurally satisfies this. */
export type FestivalTestTarget = {
  snapshotForTest(): FestivalTestSnapshot;
  targetRectForTest(id: string): TargetRect | null;
  completeTestStep(id: string): void;
};

/** The story before the scene exists, and after it is torn down. */
export const loadingFestivalSnapshot = (): FestivalTestSnapshot => {
  const state = createStoryState();
  return {
    status: 'loading',
    mission: state.mission,
    beat: state.beat,
    lamp: state.lamp,
    placed: { ...state.placed },
    detents: { ...state.detents },
    missionsDone: [...state.missionsDone],
    badgeEarned: state.badgeEarned,
    stamps: stampsFor(state),
    recapPicturesVisible: false,
    activeStepIds: [],
    inShow: false,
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
  getTarget: () => FestivalTestTarget | null,
): (() => void) => {
  if (adapter === undefined) {
    return () => undefined;
  }

  adapter.state = () => getTarget()?.snapshotForTest() ?? loadingFestivalSnapshot();
  adapter.targetRect = (id) => getTarget()?.targetRectForTest(id) ?? null;
  adapter.complete = (id) => {
    getTarget()?.completeTestStep(id);
  };

  return () => {
    adapter.state = () => loadingFestivalSnapshot();
    adapter.targetRect = () => null;
    adapter.complete = () => undefined;
  };
};