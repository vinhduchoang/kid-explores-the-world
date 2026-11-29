/**
 * Pure readers for the production build-output audit
 * (`src/platform/buildOutput.test.ts`; CK-32, CK-52).
 *
 * The test builds a private `dist-audit/` through Vite's JS API; these helpers
 * read its emitted manifest and Workbox service worker without assuming a
 * chunk ordering, so the assertions survive Vite's content hashes.
 */

/** One chunk record from Vite's `.vite/manifest.json`. */
export type ManifestChunk = {
  file: string;
  src?: string;
  isEntry?: boolean;
  isDynamicEntry?: boolean;
  /** Static imports this chunk needs before it runs. */
  imports?: string[];
  /** Modules loaded only when the app calls `import()`. */
  dynamicImports?: string[];
};

export type ViteManifest = Record<string, ManifestChunk>;

/** The manifest key of the HTML entry that becomes `index.html`. */
export const ENTRY_MANIFEST_KEY = 'index.html';

/** Every game entry module in the manifest, in manifest order. */
export const gameEntryKeys = (manifest: ViteManifest): string[] =>
  Object.keys(manifest).filter((key) => /^src\/games\/[^/]+\/index\.ts$/.test(key));

/**
 * The module keys reachable from an entry through static `imports` only.
 *
 * Dynamic imports are excluded on purpose: a lazy game chunk may be reachable
 * from the entry, but its code must not be part of the eager graph.
 */
export const staticImportClosure = (
  manifest: ViteManifest,
  entryKey: string,
  closure: Set<string> = new Set(),
): string[] => {
  if (closure.has(entryKey)) {
    return [...closure];
  }
  closure.add(entryKey);
  for (const imported of manifest[entryKey]?.imports ?? []) {
    staticImportClosure(manifest, imported, closure);
  }
  return [...closure];
};

/** Every `url:"..."` entry in the Workbox precache array, in file order. */
export const findPrecacheUrls = (serviceWorkerSource: string): string[] =>
  Array.from(serviceWorkerSource.matchAll(/url:"([^"]+)"/g), (match) => match[1]);

/**
 * Values that reference an E2E-only `_fixtures*` folder.
 *
 * Production globs start with `[!_]*`, so a fixture reference in an emitted
 * manifest, chunk name, or precache entry means the exclusion broke.
 */
export const findFixtureReferences = (values: readonly string[]): string[] =>
  values.filter((value) => /_fixtures/.test(value));