/**
 * The host ports the story kit dispatches its effects through.
 *
 * The shared say/word/save/celebrate pipeline lives once in the contract seam
 * (`createHostStoryPorts`, CK-24); this module supplies only the game-specific
 * halves: the line table, the award-star cap, the save serialization, and the
 * DEV logger pre-bound to this game's tag. Presentation failures (a line the
 * voice engine cannot speak, a card that cannot open, a celebration the guide
 * cannot run) are swallowed with a development log so play continues and the
 * `save` effect behind them still runs — the project's log-before-swallowing
 * rule. The save port is the only path to storage, and it always writes the
 * current committed state in one awaited call per committed action (CK-27,
 * BR-RESCUE-08).
 */

import type { GameHost, GuideLine } from '../../../platform/contract';
import { createDevLogger, createHostStoryPorts } from '../../../platform/contract';
import { RESCUE_LINES, type RescueLineId } from '../content/lines';
import { RESCUE_WORD_LINES, type RescueWordLineId } from '../content/moments';
import type { StorySaveSource } from '../storyState';
import { commit, toSave } from '../storySave';
import type { StoryEffectPorts } from './storyEffectDispatch';

/** Every spoken line the port resolves, story and word-card lines together. */
export type RescueLineSelection = RescueLineId | RescueWordLineId;

/** The platform caps a game at three stars; one chapter awards one. */
const RESCUE_STAR_CAP = 3;

/** The full line table; word-card lines join the story lines. */
const ALL_LINES: Readonly<Record<RescueLineSelection, GuideLine>> = {
  ...RESCUE_LINES,
  ...RESCUE_WORD_LINES,
};

/** A swallowed port failure still leaves a development trace. */
export const logDev = createDevLogger('volcano-rescue');

/** Everything the port set needs from one mount. */
export type StoryPortsOptions = {
  host: GameHost;
  /** The live committed state; the save port reads it at write time. */
  getState(): StorySaveSource;
  isCancelled(): boolean;
  /** A line is about to be spoken; the dialogue card presents it (no text). */
  onSay?: (lineId: RescueLineSelection) => void;
  /** The line settled; the dialogue card may leave the stage. */
  onSayEnd?: (lineId: RescueLineSelection) => void;
  onCelebrate?: () => void;
};

/** The port set plus the kit's own direct line helper. */
export type StoryPorts = {
  ports: StoryEffectPorts;
  say(lineId: RescueLineSelection): Promise<void>;
};

/** Builds the effect ports for one kit through the shared seam. */
export const createStoryPorts = ({
  host,
  getState,
  isCancelled,
  onSay,
  onSayEnd,
  onCelebrate,
}: StoryPortsOptions): StoryPorts =>
  createHostStoryPorts<RescueLineSelection>({
    host,
    lines: ALL_LINES,
    log: logDev,
    isCancelled,
    onSay,
    onSayEnd,
    onCelebrate,
    // One awaited write per committed action; the store logs its own
    // failures in DEV and never throws, and the port resolves in every
    // outcome (BR-RESCUE-09).
    save: async () => {
      await commit(host.storage, toSave(getState()));
    },
    awardStar: () => host.progress.awardStar(RESCUE_STAR_CAP),
  });