/**
 * Dispatches one story-machine effect list through the host ports.
 *
 * The loop, the cancellation skip, and the no-fail policy live once in the
 * contract seam (`runStoryEffectList`, CK-24); this module supplies only the
 * game's typed effect vocabulary and ports, so the save and word discipline
 * are unit-tested without a canvas (CK-14):
 *
 * - `say` and `word` are presentation: skipped once the mount is cancelled;
 * - `awardStar`, `save`, and `celebrate` are consequences of a committed
 *   action, so a star and the save always run and progress survives navigation;
 * - exactly one `save` effect performs exactly one awaited `save()` call; the
 *   machine emits at most one per committing transition, never per input tick.
 */

import { runStoryEffectList } from '../../platform/contract';
import type { ShadowLineId } from './content/lines';
import type { ShadowWordId } from './content/words';
import type { StoryEffect } from './storyEffects';
import type { StoryMission } from './storySave';

/** The host capabilities one effect list is dispatched through. */
export type StoryEffectPorts = {
  say(lineId: ShadowLineId): Promise<void>;
  word(wordId: ShadowWordId): Promise<boolean>;
  awardStar(mission: StoryMission): void;
  save(): Promise<void>;
  celebrate(): void;
  isCancelled(): boolean;
};

/**
 * Runs every effect in order through the shared seam.
 *
 * The word port's boolean only reports whether the child found the picture; a
 * skipped card still advances play, so it never blocks the next effect.
 * Navigation is re-checked before each presentation effect, and the save still
 * runs so the committed state is never lost on exit.
 */
export const runStoryEffects = async (
  effects: readonly StoryEffect[],
  ports: StoryEffectPorts,
): Promise<void> => {
  await runStoryEffectList(effects, {
    say: async (effect) => {
      await ports.say(effect.lineId);
    },
    word: async (effect) => ports.word(effect.wordId),
    awardStar: (effect) => {
      ports.awardStar(effect.mission);
    },
    save: () => ports.save(),
    celebrate: () => ports.celebrate(),
    isCancelled: () => ports.isCancelled(),
  });
};