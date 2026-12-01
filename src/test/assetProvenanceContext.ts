/**
 * Shared repository state for the asset-provenance gate.
 *
 * The gate is split by concern across `assetProvenance.test.ts` (schema and
 * set integrity) and `assetProvenanceOriginality.test.ts` (originality and
 * deployment exclusions). Both audit the same committed manifest and shipped
 * bytes, so the reads happen once here instead of being duplicated per suite.
 */

import { listShippedAssets, parseFranchiseTerms } from './assetProvenanceChecks';
import { provenanceManifestSchema } from './assetProvenanceSchema';
import { readRepoFile } from './repoFile';

import type { ShippedAsset, TextDocument } from './assetProvenanceChecks';

/** Repository root; `npm test` and `npx vitest` run from the package root. */
export const repoRoot = process.cwd();

/** Raw committed provenance manifest text, reused by the schema audit. */
export const provenanceText = readRepoFile('assets-src/provenance.json');

/** The committed manifest, parsed by the schema under test. */
export const manifest = provenanceManifestSchema.parse(JSON.parse(provenanceText));

/** Every file currently shipped under the deployed asset roots. */
export const shipped = listShippedAssets(repoRoot);

/** Shipped asset paths, for set-equality and word-image checks. */
export const shippedPaths = shipped.map((asset) => asset.path);

/** Shipped assets keyed by path, for checksum lookups. */
export const shippedByPath = new Map<string, ShippedAsset>(
  shipped.map((asset) => [asset.path, asset]),
);

/** Manifest-listed paths, compared against the shipped set. */
export const listedPaths = manifest.files.map((entry) => entry.path);

/** Banned franchise terms from the shared list. */
export const franchiseTerms = parseFranchiseTerms(readRepoFile('assets-src/franchise-terms.txt'));

/** Every shipped SVG as a labelled text document for content scans. */
export const svgDocuments: TextDocument[] = shipped
  .filter((asset) => asset.path.endsWith('.svg'))
  .map((asset) => ({ label: asset.path, text: asset.bytes.toString('utf8') }));