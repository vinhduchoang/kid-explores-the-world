/**
 * The host ports the story kit dispatches its effects through.
 *
 * The shared say/word/save/celebrate pipeline lives once in the contract seam
 * (`createHostStoryPorts`, CK-24); this module supplies only the game-specific
 * halves: the line table, the award-star cap, the save serialization, and the
 * DEV logger pre-bound to this game's tag. Presentation failures (a line the
 * voice engine cannot speak, a card that cannot open, a celebration that
 * cannot run) are swallowed with a development log so play continues and the
 * `save` effect behind them still runs — the project's log-before-swallowing
 * rule. The save port is the only path to storage, and it always writes the
 * current committed state.
 */

import type { GameHost } from '../../../platform/contract';
import { createDevLogger, createHostStoryPorts } from '../../../platform/contract';
import { SHADOW_LINES, type ShadowLineId } from '../content/lines';
import type { StoryEffectPorts } from '../storyEffectDispatch';
import { commit, toSave, type StorySaveSource } from '../storySave';

/** The platform caps a game at three stars; one completed mission awards one. */
const STAR_CAP = 3;

/** A swallowed presentation error still leaves a development trace. */
export const logDev = createDevLogger('shadow-puppet');

/** Everything the port set needs from one mount. */
export type StoryPortsOptions = {
  host: GameHost;
  /** The live committed state; the save port reads it at write time. */
  getState(): StorySaveSource;
  isCancelled(): boolean;
  /** A line is about to be spoken; the dialogue card presents it (no text). */
  onSay?: (lineId: ShadowLineId) => void;
  /** The line settled; the dialogue card may leave the stage. */
  onSayEnd?: (lineId: ShadowLineId) => void;
  onCelebrate?: () => void;
};

/** The port set plus the kit's own direct line helper. */
export type StoryPorts = {
  ports: StoryEffectPorts;
  say(lineId: ShadowLineId): Promise<void>;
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
  createHostStoryPorts<ShadowLineId>({
    host,
    lines: SHADOW_LINES,
    log: logDev,
    isCancelled,
    onSay,
    onSayEnd,
    onCelebrate,
    save: async () => {
      await commit(host.storage, toSave(getState()));
    },
    awardStar: () => host.progress.awardStar(STAR_CAP),
  });