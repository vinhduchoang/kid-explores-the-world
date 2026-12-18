/**
 * The one story-effect runner every story game's kit dispatches through
 * (CK-24).
 *
 * Both story machines emit the same five-effect vocabulary — `say`, `word`,
 * `awardStar`, `save`, `celebrate` — differing only in the payload types each
 * game carries (chapter vs mission, its own line and word IDs). The loop, the
 * cancellation policy, and the one-awaited-save rule are identical across the
 * games, so this contract owns them and each game supplies only its typed
 * handlers. The contract carries no game content: the effect shape is the
 * caller's own generic type.
 *
 * Shared policy:
 * - `say`, `word`, and `celebrate` are presentation: skipped once the mount is
 *   cancelled;
 * - `awardStar` and `save` are consequences of a committed action, so they
 *   always run and progress survives navigation;
 * - each `save` handler is awaited once, in order, before the next effect
 *   runs.
 */

/** The minimum an effect carries: its type name. */
export type StoryEffectRecord = { type: string };

/** The handlers one effect vocabulary is dispatched through. */
export type StoryEffectHandlers<Effect extends StoryEffectRecord> = {
  say: (effect: Extract<Effect, { type: 'say' }>) => Promise<void>;
  word: (effect: Extract<Effect, { type: 'word' }>) => Promise<boolean>;
  awardStar: (effect: Extract<Effect, { type: 'awardStar' }>) => void;
  save: () => Promise<void>;
  celebrate: () => void;
  isCancelled: () => boolean;
};

/**
 * Runs one effect list in authored order under the shared dispatch policy.
 *
 * An unknown effect type is a programming error — both machines' vocabularies
 * are the five typed names — so it throws instead of vanishing silently.
 */
export const runStoryEffectList = async <Effect extends StoryEffectRecord>(
  effects: readonly Effect[],
  handlers: StoryEffectHandlers<Effect>,
): Promise<void> => {
  for (const effect of effects) {
    switch (effect.type) {
      case 'say':
        if (!handlers.isCancelled()) {
          await handlers.say(effect as Extract<Effect, { type: 'say' }>);
        }
        break;
      case 'word':
        if (!handlers.isCancelled()) {
          await handlers.word(effect as Extract<Effect, { type: 'word' }>);
        }
        break;
      case 'awardStar':
        handlers.awardStar(effect as Extract<Effect, { type: 'awardStar' }>);
        break;
      case 'save':
        await handlers.save();
        break;
      case 'celebrate':
        if (!handlers.isCancelled()) {
          handlers.celebrate();
        }
        break;
      default:
        throw new Error(`unhandled story effect: ${String(effect.type)}`);
    }
  }
};