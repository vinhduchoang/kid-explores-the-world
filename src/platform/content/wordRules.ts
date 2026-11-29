/**
 * Shared content primitives owned by the content layer.
 *
 * The lexicon, the content validator, and the registry ordering all need the
 * same small rules. This module is their single owner so the target-word band,
 * duplicate detection, and string ordering cannot drift between consumers
 * (BR-13, CK-10, CK-35).
 */

/** BR-13's per-game target-word band: at least 6 and at most 8. */
export const TARGET_WORD_MIN = 6;

/** BR-13's per-game target-word band: at least 6 and at most 8. */
export const TARGET_WORD_MAX = 8;

/**
 * Returns each value that appears more than once, once, in the order its
 * repeat is first seen.
 *
 * Set membership keeps the scan linear, and the stable order keeps lint and
 * test reports identical across runs.
 */
export const findDuplicateValues = (values: readonly string[]): string[] => {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    } else {
      seen.add(value);
    }
  }

  return [...duplicates];
};

/**
 * Locale-independent string ordering using code-unit comparison.
 *
 * Catalogue ordering must be identical on every machine, so this deliberately
 * avoids `localeCompare`, whose result depends on the host locale.
 */
export const compareStrings = (left: string, right: string): number => {
  if (left === right) {
    return 0;
  }
  return left < right ? -1 : 1;
};