/**
 * Recomputes the recorded SHA-256 for every entry in the provenance manifest.
 *
 * Run after editing a shipped asset so the recorded checksum and the bytes on
 * disk stay in lockstep. New files still need a reviewed manifest entry with
 * origin, author, license, source, and reviewer; this script never invents
 * provenance metadata and never adds an entry.
 *
 * Run from the repository root: `node scripts/refresh-provenance.mjs`
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = join(import.meta.dirname, '..');
const manifestPath = join(repoRoot, 'assets-src', 'provenance.json');

/** SHA-256 of the shipped bytes, lowercase hex; matches the manifest contract. */
const sha256OfFile = (relativePath) => {
  const absolutePath = join(repoRoot, relativePath);
  if (!existsSync(absolutePath)) {
    throw new Error(`Provenance lists a file that does not exist: ${relativePath}`);
  }
  return createHash('sha256').update(readFileSync(absolutePath)).digest('hex');
};

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
let refreshed = 0;

for (const entry of manifest.files) {
  const digest = sha256OfFile(entry.path);
  if (entry.sha256 !== digest) {
    entry.sha256 = digest;
    refreshed += 1;
  }
}

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`Refreshed ${refreshed} checksum(s) across ${manifest.files.length} entries.`);