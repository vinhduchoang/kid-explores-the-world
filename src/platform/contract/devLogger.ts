/**
 * The shared DEV-only warning logger for the contract and both story games
 * (log-before-swallowing; CK-24).
 *
 * An intentionally swallowed error — a storage write, a spoken line, a card,
 * an audio failure — must still leave a development trace so a later CI
 * failure or support question has evidence to start from. Production stays
 * silent; development keeps the tag, the message, and the error. The tag
 * names the caller (`volcano-rescue`, `shadow-puppet`) or the contract
 * itself (`contract`), so the contract modules and both story games share
 * one implementation instead of each copying the DEV gate.
 *
 * Adoption boundary (verified by the migration this factory enabled): every
 * swallowed-error warning in `src/platform/contract/*` and in the
 * volcano-rescue and shadow-puppet games routes through `createDevLogger`.
 * Platform modules outside the contract — the shell, the hub, the guide,
 * audio, storage — keep their own inline DEV gates and do not route through
 * this factory.
 */

/** A warning logger pre-bound to one caller's tag. */
export type DevLog = (message: string, error?: unknown) => void;

/**
 * Creates the DEV-only warning logger for one caller tag.
 *
 * In production builds the call is a no-op; in development a swallowed error
 * is reported with the tag prefix and the caught error preserved. The error
 * argument is optional: a call that passes no error keeps the development
 * console line in its exact one-argument form, so log strings pinned by
 * tests stay byte-for-byte identical after migration.
 */
export const createDevLogger = (tag: string): DevLog => (message, ...rest) => {
  if (import.meta.env.DEV) {
    if (rest.length === 0) {
      console.warn(`[${tag}] ${message}`);
      return;
    }
    console.warn(`[${tag}] ${message}`, rest[0]);
  }
};