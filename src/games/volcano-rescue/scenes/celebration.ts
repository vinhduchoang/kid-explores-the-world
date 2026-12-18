/**
 * The Big Fix payoff: the authored celebration beats, gated behind round three.
 *
 * The celebration only VISUALIZES. The machine owns every reward and every
 * line: the third star arrives through the story kit's `awardStar` effect, the
 * badge and sticker flags flip in the machine, and the party, animals, apology,
 * and badge lines arrive as `say` effects. This module never writes a reward,
 * so the badge and sticker can only be earned once, by the machine (CK-7).
 *
 * The beat table is authored data: the village party, the animals' return,
 * Bác Chũi's apology and replanting, the Village Hero badge, the mountain-flower
 * sticker, and the third-star flourish. Every cue is gated on the third spray
 * round, and the pure gate keeps a restored or hand-edited run from playing the
 * payoff early (BR-RESCUE-14).
 */

import Phaser from 'phaser';

import { MAX_ROUNDS } from '../bigFixRules';
import type { StoryBeatId } from '../storyBeats';
import type { StoryState } from '../storyState';
import {
  createCelebrationVisuals,
  hideCelebrationVisuals,
  type CelebrationVisuals,
} from './celebrationProps';
import {
  flashStar,
  pulseReplayRing,
  revealBadge,
  revealSticker,
  showAnimalsReturn,
  showApology,
  showParty,
} from './celebrationVisuals';

/** One visual moment the ending plays, in story order. */
export type CelebrationCue = 'party' | 'animals' | 'apology' | 'badge' | 'sticker' | 'star';

/** One authored beat: the cue to play and the machine beat that speaks it. */
export type CelebrationBeat = { cue: CelebrationCue; storyBeat: StoryBeatId };

/**
 * The six ending beats, in the design's order.
 *
 * The badge, sticker, and star share the machine's `celebration-badge` beat:
 * the machine earns all three in that one transition, and the scene reveals
 * them in sequence. The beats before it belong to the party, the animals, and
 * Bác Chũi's apology.
 */
export const CELEBRATION_BEATS: readonly CelebrationBeat[] = [
  { cue: 'party', storyBeat: 'celebration-bread' },
  { cue: 'animals', storyBeat: 'celebration-animals' },
  { cue: 'apology', storyBeat: 'celebration-apology' },
  { cue: 'badge', storyBeat: 'celebration-badge' },
  { cue: 'sticker', storyBeat: 'celebration-badge' },
  { cue: 'star', storyBeat: 'celebration-badge' },
];

/**
 * True only once all three spray rounds have stopped the flow.
 *
 * This re-checks the accumulated invariant instead of trusting the saved beat:
 * a restored record on a celebration beat with fewer rounds earns nothing
 * (`story-machine-restore-invariant-gate`).
 */
export const celebrationGateOpen = (state: Pick<StoryState, 'roundsDone'>): boolean =>
  state.roundsDone >= MAX_ROUNDS;

/** The cues of one machine beat; empty until the third round opens the gate. */
export const celebrationCuesAt = (
  state: Pick<StoryState, 'roundsDone'>,
  storyBeat: StoryBeatId,
): CelebrationCue[] => {
  if (!celebrationGateOpen(state)) {
    return [];
  }
  return CELEBRATION_BEATS.filter((beat) => beat.storyBeat === storyBeat).map((beat) => beat.cue);
};

/** The distinct machine beats the celebration covers, in cue order. */
export const celebrationBeatOrder = (): StoryBeatId[] =>
  CELEBRATION_BEATS.reduce<StoryBeatId[]>(
    (order, beat) => (order.includes(beat.storyBeat) ? order : [...order, beat.storyBeat]),
    [],
  );

/** The celebration's dependencies; the scene builds it once per mount. */
export type CelebrationOptions = {
  scene: Phaser.Scene;
  /** Decorative confetti, pops, and the star burst are off. */
  reducedMotion: boolean;
};

/** The celebration's duties: play one authored cue, offer the replay, reset. */
export type Celebration = {
  /** Plays one authored cue; the story loop calls them in table order. */
  play(cue: CelebrationCue): void;
  /** Rings the badge so the child sees where the replay tap goes. */
  offerReplay(): void;
  /** Hides every celebration visual; called on replay and teardown. */
  reset(): void;
};

/** Dispatches one cue to its authored visual recipe. */
const playCue = (
  scene: Phaser.Scene,
  visuals: CelebrationVisuals,
  cue: CelebrationCue,
  reducedMotion: boolean,
): void => {
  switch (cue) {
    case 'party':
      showParty(scene, visuals, reducedMotion);
      return;
    case 'animals':
      showAnimalsReturn(scene, visuals, reducedMotion);
      return;
    case 'apology':
      showApology(scene, visuals, reducedMotion);
      return;
    case 'badge':
      revealBadge(scene, visuals, reducedMotion);
      return;
    case 'sticker':
      revealSticker(scene, visuals, reducedMotion);
      return;
    case 'star':
      flashStar(scene, visuals, reducedMotion);
      return;
  }
};

/** Builds the celebration and returns the story's step hooks. */
export const createCelebration = (options: CelebrationOptions): Celebration => {
  const { scene } = options;
  const visuals = createCelebrationVisuals(scene);

  const reset = (): void => {
    hideCelebrationVisuals(scene, visuals);
  };
  // A teardown or restart must leave no celebration prop on the play surface.
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, reset);

  return {
    play: (cue) => playCue(scene, visuals, cue, options.reducedMotion),
    offerReplay: () => pulseReplayRing(scene, visuals, options.reducedMotion),
    reset,
  };
};