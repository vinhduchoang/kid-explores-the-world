/**
 * Dispatches one story-machine effect list through the host ports.
 *
 * This is the story kit's pure half: the kit supplies the ports, this module
 * owns the order and the no-fail policy. It imports no Phaser, so the save and
 * word discipline are unit-tested without a canvas (CK-14):
 *
 * - `say` and `word` are presentation: skipped once the mount is cancelled;
 * - `awardStar`, `save`, and `celebrate` are consequences of a committed
 *   action, so a star and the save always run and progress survives navigation;
 * - exactly one `save` effect performs exactly one awaited `save()` call; the
 *   machine emits at most one per committing transition, never per input tick.
 */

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
 * Runs every effect in order.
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
  for (const effect of effects) {
    switch (effect.type) {
      case 'say':
        if (!ports.isCancelled()) await ports.say(effect.lineId);
        break;
      case 'word':
        if (!ports.isCancelled()) await ports.word(effect.wordId);
        break;
      case 'awardStar':
        ports.awardStar(effect.mission);
        break;
      case 'save':
        await ports.save();
        break;
      case 'celebrate':
        if (!ports.isCancelled()) ports.celebrate();
        break;
      default: {
        // Compile-time exhaustiveness: a new machine effect type must be
        // handled here, or TypeScript rejects this assignment.
        const unhandled: never = effect;
        void unhandled;
      }
    }
  }
};