import type { BackupFile } from './backup';
import { validateBackup } from './backupValidation';

/**
 * Validates a fixture document and narrows it to the typed backup.
 *
 * Single owner for the "fixture document must satisfy the backup contract"
 * assertion: the backup and profile-store fixture modules re-export it instead
 * of restating the body, so both test suites fail the same way when a fixture
 * drifts out of the contract.
 */
export const validatedBackup = (document: Record<string, unknown>): BackupFile => {
  const result = validateBackup(document);
  if (!result.ok) throw new Error(`fixture did not validate: ${result.issues[0].field}`);
  return result.backup;
};