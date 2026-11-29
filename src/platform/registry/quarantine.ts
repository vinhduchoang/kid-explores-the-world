/**
 * Quarantine records and their development log (BR-3, CK-3).
 *
 * A quarantined folder is excluded from the catalogue but never crashes boot:
 * the record names the folder, the reason, and every field-level issue so a
 * developer can fix the extension without guessing.
 */

import { compareStrings } from '../content/wordRules';
import type { ManifestIssue } from './manifestSchema';

/** Why a folder is absent from the catalogue. */
export type QuarantineReason =
  | 'invalid-manifest'
  | 'loader-missing'
  | 'folder-id-mismatch'
  | 'unknown-target-word'
  | 'duplicate-game-id';

/** One excluded extension with enough detail for its author to fix it. */
export type Quarantine = {
  folder: string;
  reason: QuarantineReason;
  issues: ManifestIssue[];
};

/** Orders the report by folder so diagnostics are identical everywhere. */
export const compareQuarantine = (left: Quarantine, right: Quarantine): number =>
  compareStrings(left.folder, right.folder);

/**
 * Reports one quarantine during development. Production stays silent: the
 * folder is excluded either way, and a console error is not something a parent
 * or child should ever be shown.
 */
export const logQuarantine = (entry: Quarantine): void => {
  if (!import.meta.env.DEV) {
    return;
  }
  const details = entry.issues.map((issue) => `${issue.field}: ${issue.message}`).join('; ');
  console.error(`[registry] Quarantined "${entry.folder}" (${entry.reason}): ${details}`);
};