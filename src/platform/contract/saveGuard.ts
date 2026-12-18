/**
 * Generic structural guards for persisted records.
 *
 * Both story games pin a hand-rolled v1 save schema and validate raw stored
 * values with the same primitives — a plain-object check, an exact-key check,
 * a unique-member array parse, and a known-entry map parse. This module owns
 * those primitives so the two games cannot drift apart (reuse-existing-helpers);
 * every game-specific field predicate stays in the owning game's schema
 * module. The module carries no game content and no imports, so the contract
 * boundary stays pure.
 */

/** A plain object, the only container a stored record may use. */
export const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Exact-key check: a record carries exactly the pinned fields and nothing else.
 *
 * Unknown, missing, or extra keys all read as invalid. The pinned list must
 * already be sorted, because the actual keys are compared in sorted order.
 */
export const hasExactKeys = (
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean => {
  const actual = Object.keys(value).toSorted();
  return (
    actual.length === keys.length &&
    actual.every((key, index) => key === keys[index])
  );
};

/**
 * Parses a stored array of unique members.
 *
 * Every element must satisfy the caller's member predicate and no member may
 * repeat; a non-array, an unknown member, or a duplicate all read as corrupt.
 * A valid array comes back as a detached copy (`immutable-snapshots`).
 */
export const parseUniqueArray = <Member>(
  value: unknown,
  isMember: (candidate: unknown) => candidate is Member,
): Member[] | undefined => {
  if (!Array.isArray(value) || !value.every(isMember)) {
    return undefined;
  }

  const members: Member[] = [...value];
  return new Set(members).size === members.length ? members : undefined;
};

/**
 * Parses a stored record whose keys and values must both be known members.
 *
 * The two story games use this for their placed-part/rail maps: an unknown key
 * or an unknown value reads as corrupt. A valid map comes back as a detached
 * copy (`immutable-snapshots`).
 */
export const parseEntryMap = <Key extends string, Value>(
  value: unknown,
  isKey: (candidate: string) => candidate is Key,
  isValue: (candidate: unknown) => candidate is Value,
): Partial<Record<Key, Value>> | undefined => {
  if (!isPlainRecord(value)) {
    return undefined;
  }

  const entries: Partial<Record<Key, Value>> = {};
  for (const [key, entryValue] of Object.entries(value)) {
    if (!isKey(key) || !isValue(entryValue)) {
      return undefined;
    }
    entries[key] = entryValue;
  }
  return entries;
};