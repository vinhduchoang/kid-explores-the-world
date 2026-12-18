/**
 * The one host-port set every story game's kit builds (CK-24).
 *
 * Both story games wrap the same host capabilities with the same
 * log-before-swallowing discipline: a broken dialogue card must never cost the
 * spoken line or the save behind it, and a line the voice engine cannot speak,
 * a word card that cannot open, or a celebration that cannot play all degrade
 * with a development log while play continues. This factory owns that whole
 * say/word/celebrate pipeline and the port shape; each game supplies only its
 * own material — the line table, the star cap, the save serialization, and the
 * pre-tagged DEV logger.
 */

import type { DevLog } from './devLogger';
import type { GameHost, GuideLine } from './types';

/** Everything one port set needs from a game's mount and save policy. */
export type StoryPortsPolicy<LineId extends string> = {
  host: GameHost;
  /** The game's full line table, story and word-card lines together. */
  lines: Readonly<Record<LineId, GuideLine>>;
  /** The game's pre-tagged DEV logger for every swallowed presentation failure. */
  log: DevLog;
  /** One awaited write of the current committed state; the game serializes it. */
  save: () => Promise<void>;
  /** The platform-capped star award for the committing transition. */
  awardStar: () => void;
  isCancelled: () => boolean;
  /** A line is about to be spoken; the dialogue card presents it (no text). */
  onSay?: (lineId: LineId) => void;
  /** The line settled (finished, failed, or was superseded); the card may leave. */
  onSayEnd?: (lineId: LineId) => void;
  onCelebrate?: () => void;
};

/** The assembled host port set plus the kit's own direct line helper. */
export type HostStoryPorts<LineId extends string> = {
  ports: {
    say: (lineId: LineId) => Promise<void>;
    word: (wordId: string) => Promise<boolean>;
    awardStar: () => void;
    save: () => Promise<void>;
    celebrate: () => void;
    isCancelled: () => boolean;
  };
  say: (lineId: LineId) => Promise<void>;
};

/**
 * Builds one kit's effect ports over the game's lines and save/star policy.
 *
 * Every swallowed presentation failure is reported through `log`; the save
 * port always writes the current committed state in one awaited call per
 * committed action, and the factory never throws on presentation.
 */
export const createHostStoryPorts = <LineId extends string>(
  policy: StoryPortsPolicy<LineId>,
): HostStoryPorts<LineId> => {
  const {
    host,
    lines,
    log,
    save: saveState,
    awardStar,
    isCancelled,
    onSay,
    onSayEnd,
    onCelebrate,
  } = policy;

  // The newest line owns the dialogue card; an older, settled line may not hide
  // a card that a newer line has already shown.
  let sayGeneration = 0;

  const say = async (lineId: LineId): Promise<void> => {
    const token = ++sayGeneration;

    try {
      onSay?.(lineId);
    } catch (error) {
      // A broken card must never cost the line or the save behind it.
      log('the dialogue card could not show; the line still plays.', error);
    }
    try {
      await host.guide.say(lines[lineId]);
    } catch (error) {
      log('a line could not be spoken; guidance continues.', error);
    }
    // A failed utterance still ends the line; a superseded one must not hide
    // the newer card.
    if (token !== sayGeneration || isCancelled()) {
      return;
    }
    try {
      onSayEnd?.(lineId);
    } catch (error) {
      log('the dialogue card could not hide; play continues.', error);
    }
  };

  const ports = {
    say,
    word: async (wordId: string): Promise<boolean> => {
      try {
        return await host.guide.word(wordId);
      } catch (error) {
        // A card that cannot open never blocks the rest of the commit.
        log('a word card could not open; play continues.', error);
        return false;
      }
    },
    awardStar,
    save: saveState,
    celebrate: () => {
      try {
        onCelebrate?.();
      } catch (error) {
        log('the platform celebration could not play.', error);
      }
    },
    isCancelled,
  };

  return { ports, say };
};