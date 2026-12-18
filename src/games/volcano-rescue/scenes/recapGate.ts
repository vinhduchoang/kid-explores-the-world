/**
 * The pure resume-recap gate: one continue per opening, and no leak.
 *
 * The recap view renders pictures and seals; this module owns only the order
 * rules — the gate starts closed, `open` remembers the saved stamps, exactly
 * one `takeContinue` may fire per opening, and `stamps` hands out a detached
 * copy. Keeping the rules here makes the gate order unit-testable without a
 * canvas and without Phaser (BR-RESCUE-11, `immutable-snapshots`).
 */

import type { Chapter } from '../storyState';

/** The gate's duties: present the saved progress, and report one continue. */
export type RecapGate = {
  open(stamps: readonly Chapter[]): void;
  isOpen(): boolean;
  /** True exactly once per opening; the gate closes as it reports. */
  takeContinue(): boolean;
  close(): void;
  stamps(): readonly Chapter[];
};

/** Creates the gate for one mount. */
export const createRecapGate = (): RecapGate => {
  let open = false;
  let remembered: Chapter[] = [];

  return {
    open: (stamps) => {
      open = true;
      remembered = [...stamps];
    },
    isOpen: () => open,
    takeContinue: () => {
      if (!open) {
        return false;
      }
      open = false;
      return true;
    },
    close: () => {
      open = false;
    },
    stamps: () => [...remembered],
  };
};