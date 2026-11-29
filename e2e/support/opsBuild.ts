import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The artifact's app version, read from the repository manifest (CK-53).
 *
 * The build stamp injects this same value at build time, so an About assertion
 * compares the shipped artifact against the source of truth rather than a
 * second hardcoded copy.
 */

/** The only `package.json` field these specs read. */
type ParsedPackage = { version: string };

/** Reads the app version from the project manifest. */
export const readPackageVersion = (): string =>
  (JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as ParsedPackage)
    .version;