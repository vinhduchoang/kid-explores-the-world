/**
 * The host ports the story kit dispatches its effects through.
 *
 * Presentation failures (a line the voice engine cannot speak, a card that
 * cannot open) are swallowed with a development log so play continues and the
 * `save` effect behind them still runs — the project's log-before-swallowing
 * rule. The save port is the only path to storage, and it always writes the
 * current committed state.
 */

import type { GameHost } from '../../../platform/contract';
import { SHADOW_LINES, type ShadowLineId } from '../content/lines';
import type { StoryEffectPorts } from '../storyEffectDispatch';
import { commit, toSave, type StorySaveSource } from '../storySave';

/** The platform caps a game at three stars; one completed mission awards one. */
const STAR_CAP = 3;

/** A swallowed presentation error still leaves a development trace. */
export const logDev = (message: string, error: unknown): void => {
  if (import.meta.env.DEV) {
    console.warn(`[shadow-puppet] ${message}`, error);
  }
};

/** Everything the port set needs from one mount. */
export type StoryPortsOptions = {
  host: GameHost;
  /** The live committed state; the save port reads it at write time. */
  getState(): StorySaveSource;
  isCancelled(): boolean;
  /** A line is about to be spoken; the dialogue card presents it (no text). */
  onSay?: (lineId: ShadowLineId) => void;
  onCelebrate?: () => void;
};

/** The port set plus the kit's own direct line helper. */
export type StoryPorts = {
  ports: StoryEffectPorts;
  say(lineId: ShadowLineId): Promise<void>;
};

/** Builds the effect ports for one kit. */
export const createStoryPorts = ({
  host,
  getState,
  isCancelled,
  onSay,
  onCelebrate,
}: StoryPortsOptions): StoryPorts => {
  const say = async (lineId: ShadowLineId): Promise<void> => {
    try {
      onSay?.(lineId);
    } catch (error) {
      // A broken card must never cost the line or the save behind it.
      logDev('the dialogue card could not show; the line still plays.', error);
    }
    try {
      await host.guide.say(SHADOW_LINES[lineId]);
    } catch (error) {
      logDev('a line could not be spoken; guidance continues.', error);
    }
  };

  const ports: StoryEffectPorts = {
    say: (lineId) => say(lineId),
    word: async (wordId) => {
      try {
        return await host.guide.word(wordId);
      } catch (error) {
        // A card that cannot open never blocks the rest of the commit.
        logDev('a word card could not open; play continues.', error);
        return false;
      }
    },
    awardStar: () => host.progress.awardStar(STAR_CAP),
    save: async () => {
      await commit(host.storage, toSave(getState()));
    },
    celebrate: () => onCelebrate?.(),
    isCancelled,
  };

  return { ports, say };
};