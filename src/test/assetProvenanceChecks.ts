import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import type { ProvenanceFileEntry, ProvenanceManifest } from './assetProvenanceSchema';

/** One shipped file with the exact bytes the checksum is computed over. */
export type ShippedAsset = { path: string; bytes: Buffer };

/** A text surface the originality scans read, labelled for failure messages. */
export type TextDocument = { label: string; text: string };

export type AudioRecipe = ProvenanceManifest['audioRecipes'][number];

const SHIPPED_ASSET_ROOTS = ['public/assets', 'public/icons'];
const AUDIO_EXTENSIONS = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.opus'];
const SVG_NAMESPACE_IRIS = ['http://www.w3.org/2000/svg', 'http://www.w3.org/1999/xlink'];

/** PNG renditions the web manifest and iOS entry point require. */
export const ICON_RENDITIONS = [
  { path: 'public/icons/icon-192.png', width: 192, height: 192 },
  { path: 'public/icons/icon-512.png', width: 512, height: 512 },
  { path: 'public/icons/icon-maskable-512.png', width: 512, height: 512 },
  { path: 'public/icons/apple-touch-icon-180.png', width: 180, height: 180 },
] as const;

const walk = (repoRoot: string, relativeDir: string): string[] => {
  const absoluteDir = join(repoRoot, relativeDir);
  if (!existsSync(absoluteDir)) {
    return [];
  }
  return readdirSync(absoluteDir).flatMap((name) => {
    const relativePath = `${relativeDir}/${name}`;
    return statSync(join(repoRoot, relativePath)).isDirectory()
      ? walk(repoRoot, relativePath)
      : [relativePath];
  });
};

/** Every shipped file under the two scanned roots, sorted by POSIX path. */
export const listShippedAssets = (repoRoot: string): ShippedAsset[] =>
  SHIPPED_ASSET_ROOTS.flatMap((dir) => walk(repoRoot, dir))
    .toSorted()
    .map((path) => ({ path, bytes: readFileSync(join(repoRoot, path)) }));

/** Lowercase hex SHA-256 of the shipped bytes. */
export const sha256Hex = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');

const isInsidePublic = (path: string): boolean => path === 'public' || path.startsWith('public/');

/** Reports listed paths that are duplicated, missing, or not shipped, and empty files. */
export const findSetEqualityIssues = (listedPaths: string[], shipped: ShippedAsset[]): string[] => {
  const shippedPaths = new Set(shipped.map((asset) => asset.path));
  const listedCounts = new Map<string, number>();
  for (const path of listedPaths) {
    listedCounts.set(path, (listedCounts.get(path) ?? 0) + 1);
  }

  const issues = [...listedCounts].flatMap(([path, count]) => {
    const problems: string[] = [];
    if (count > 1) problems.push(`listed ${count} times: ${path}`);
    if (!shippedPaths.has(path)) problems.push(`listed but not shipped: ${path}`);
    return problems;
  });
  for (const asset of shipped) {
    if (!listedCounts.has(asset.path)) issues.push(`shipped but not listed: ${asset.path}`);
    if (asset.bytes.length === 0) issues.push(`empty shipped file: ${asset.path}`);
  }
  return issues;
};

/** Compares every recorded checksum with the bytes currently on disk. */
export const findChecksumIssues = (
  entries: ProvenanceFileEntry[],
  shippedByPath: Map<string, ShippedAsset>,
): string[] =>
  entries.flatMap((entry) => {
    const asset = shippedByPath.get(entry.path);
    if (!asset) return [`checksum target missing: ${entry.path}`];
    return sha256Hex(asset.bytes) === entry.sha256 ? [] : [`checksum mismatch: ${entry.path}`];
  });

/** Requires every source to exist and non-shipped sources to sit outside the deployed set. */
export const findSourceIssues = (entries: ProvenanceFileEntry[], repoRoot: string): string[] =>
  entries.flatMap((entry) => {
    if (!existsSync(join(repoRoot, entry.sourceFile))) {
      return [`missing source: ${entry.path} -> ${entry.sourceFile}`];
    }
    const sourceIsNotShipped = entry.sourceFile !== entry.path;
    return sourceIsNotShipped && isInsidePublic(entry.sourceFile)
      ? [`source must be retained outside public/: ${entry.path} -> ${entry.sourceFile}`]
      : [];
  });

/** Banned terms from the shared list, ignoring comments and blank lines. */
export const parseFranchiseTerms = (source: string): string[] =>
  source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

/** Case-insensitive match of each banned term against every document. */
export const findFranchiseTermMatches = (terms: string[], documents: TextDocument[]): string[] =>
  documents.flatMap(({ label, text }) => {
    const haystack = text.toLowerCase();
    return terms
      .filter((term) => haystack.includes(term.toLowerCase()))
      .map((term) => `${label}: banned term "${term}"`);
  });

/** Rejects any audio file under the deployed roots; v1 ships synthesis only. */
export const findAudioFileIssues = (shipped: ShippedAsset[]): string[] =>
  shipped
    .filter((asset) => AUDIO_EXTENSIONS.some((extension) => asset.path.toLowerCase().endsWith(extension)))
    .map((asset) => `audio file under public/: ${asset.path}`);

/** Requires each audio recipe to point at a real source module (empty list is valid). */
export const findAudioRecipeIssues = (recipes: AudioRecipe[], repoRoot: string): string[] =>
  recipes.flatMap((recipe) =>
    existsSync(join(repoRoot, recipe.sourceFile))
      ? []
      : [`audio recipe source missing: ${recipe.id} -> ${recipe.sourceFile}`],
  );

/** Detects remote references in SVG content while allowing the SVG namespace IRIs. */
export const findRemoteReferenceIssues = (documents: TextDocument[]): string[] =>
  documents.flatMap(({ label, text }) => {
    const localOnly = SVG_NAMESPACE_IRIS.reduce((acc, iri) => acc.split(iri).join(''), text);
    return /https?:\/\//i.test(localOnly) ? [`remote reference in ${label}`] : [];
  });

/** Reads width and height from a PNG IHDR chunk, or undefined when not a PNG. */
export const readPngDimensions = (bytes: Buffer): { width: number; height: number } | undefined => {
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const hasSignature = bytes.length >= 24 && bytes.subarray(0, 8).equals(pngSignature);
  const hasIhdr = hasSignature && bytes.subarray(12, 16).toString('ascii') === 'IHDR';
  return hasIhdr ? { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) } : undefined;
};

/** Every PWA icon must be a real PNG at exactly the declared pixel size. */
export const findIconRenditionIssues = (shipped: ShippedAsset[]): string[] => {
  const shippedByPath = new Map(shipped.map((asset) => [asset.path, asset]));
  return ICON_RENDITIONS.flatMap(({ path, width, height }) => {
    const asset = shippedByPath.get(path);
    if (!asset) return [`missing icon file: ${path}`];
    const dimensions = readPngDimensions(asset.bytes);
    if (!dimensions) return [`not a PNG: ${path}`];
    return dimensions.width === width && dimensions.height === height
      ? []
      : [`icon size ${dimensions.width}x${dimensions.height} is not ${width}x${height}: ${path}`];
  });
};