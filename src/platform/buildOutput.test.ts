// @vitest-environment node

import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { build } from 'vite';

import {
  ENTRY_MANIFEST_KEY,
  findFixtureReferences,
  findPrecacheUrls,
  gameEntryKeys,
  staticImportClosure,
  type ViteManifest,
} from '../test/buildOutputChecks';
import { DEPLOYMENT_ORIGIN_PATTERN, isRootOriginPath } from '../test/deploymentChecks';
import { pwaOptions } from './pwa/pwaOptions';

/**
 * Production build-output audit (CK-32, CK-50, CK-52; design §12, §14.4).
 *
 * Builds a private `dist-audit/` through Vite's JS API instead of reading the
 * shared `dist/`: CI runs `npm test` before `npm run build`, and the preview and
 * E2E servers may hold `dist/`. The manifest is emitted for this audit only, so
 * the production config still ships exactly the CI artifact.
 */

const repoRoot = process.cwd();
const auditDir = join(repoRoot, 'dist-audit');

/** Vite appends an 8-character content hash before the JS/CSS extension. */
const CONTENT_HASHED_ASSET = /-[A-Za-z0-9_-]{8}\.(?:js|css)$/;
const TEXT_OUTPUT = /\.(?:html|js|css|json|webmanifest|svg|txt)$/;
const MANIFEST_FILENAME = pwaOptions.manifestFilename ?? 'manifest.webmanifest';

/** Reads one audit-output-relative file as UTF-8. */
const readAuditFile = (relativePath: string): string =>
  readFileSync(join(auditDir, relativePath), 'utf8');

/** Reads the emitted Vite module manifest. */
const readViteManifest = (): ViteManifest =>
  JSON.parse(readAuditFile('.vite/manifest.json')) as ViteManifest;

/** Lists files under the audit output (or a subdirectory) with POSIX separators. */
const listAuditFiles = (relativeDirectory = ''): string[] => {
  const absoluteDirectory =
    relativeDirectory === '' ? auditDir : join(auditDir, relativeDirectory);
  if (!existsSync(absoluteDirectory)) return [];

  return readdirSync(absoluteDirectory, { withFileTypes: true }).flatMap((entry) => {
    const relativePath =
      relativeDirectory === '' ? entry.name : `${relativeDirectory}/${entry.name}`;
    return entry.isDirectory() ? listAuditFiles(relativePath) : [relativePath];
  });
};

type WebAppManifest = {
  start_url?: string;
  scope?: string;
  icons?: { src?: string }[];
};

beforeAll(async () => {
  rmSync(auditDir, { recursive: true, force: true });
  // Vitest runs with NODE_ENV=test; Workbox's generateSW then emits its raw
  // runtime without the injected precache manifest. Reproduce the production
  // environment for the build so the worker under audit is the shipped one.
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    await build({
      root: repoRoot,
      configFile: join(repoRoot, 'vite.config.ts'),
      mode: 'production',
      logLevel: 'warn',
      // `manifest` is audit-only input; the production build does not ship it.
      build: { outDir: 'dist-audit', emptyOutDir: true, manifest: true },
    });
  } finally {
    if (previousNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = previousNodeEnv;
    }
  }
}, 240_000);

afterAll(() => {
  // Keep the private audit directory out of the repository and CI workspace.
  rmSync(auditDir, { recursive: true, force: true });
});

describe('production build output', () => {
  it('copies the committed _headers policy into the output directory', () => {
    const committed = readFileSync(join(repoRoot, 'public/_headers'), 'utf8');

    expect(existsSync(join(auditDir, '_headers'))).toBe(true);
    expect(readAuditFile('_headers')).toBe(committed);
  });

  it('emits every JS and CSS file under /assets/ with a content hash', () => {
    const assets = listAuditFiles('assets').filter((file) => /\.(?:js|css)$/.test(file));

    expect(assets.length).toBeGreaterThan(0);
    for (const asset of assets) {
      expect(basename(asset), asset).toMatch(CONTENT_HASHED_ASSET);
    }
  });

  it('emits the web app manifest with the configured filename and root start URL', () => {
    expect(existsSync(join(auditDir, MANIFEST_FILENAME))).toBe(true);
    const manifest = JSON.parse(readAuditFile(MANIFEST_FILENAME)) as WebAppManifest;

    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(isRootOriginPath(String(manifest.start_url))).toBe(true);
    expect(isRootOriginPath(String(manifest.scope))).toBe(true);
    expect(manifest.icons?.length).toBeGreaterThan(0);
    for (const icon of manifest.icons ?? []) {
      expect(icon.src, 'manifest icons must resolve from the root').toMatch(/^\/(?!\/)/);
    }
  });

  it('emits only root-relative entry URLs, with no subpath base', () => {
    const indexHtml = readAuditFile('index.html');
    const urls = Array.from(indexHtml.matchAll(/\b(?:src|href)="([^"]+)"/g), (match) => match[1]);

    expect(urls.length).toBeGreaterThan(0);
    expect(urls.some((url) => url.startsWith('/assets/'))).toBe(true);
    for (const url of urls) {
      expect(url, url).toMatch(/^\/(?!\/)/);
    }
    expect(indexHtml).not.toMatch(/<base\s/i);
  });

  it('contains no URL bound to a second deployment origin', () => {
    const textFiles = listAuditFiles().filter((file) => TEXT_OUTPUT.test(file));
    expect(textFiles.length).toBeGreaterThan(0);

    const offenders = textFiles.flatMap((file) =>
      readAuditFile(file)
        .split('\n')
        .filter((line) => DEPLOYMENT_ORIGIN_PATTERN.test(line))
        .map((line) => `${file}: ${line.trim()}`),
    );

    expect(offenders).toEqual([]);
  });
});

describe('lazy game chunks, fixtures, and precache', () => {
  it('emits one lazy chunk per launch game and keeps both out of the eager graph', () => {
    const manifest = readViteManifest();
    const entry = manifest[ENTRY_MANIFEST_KEY];
    const gameKeys = gameEntryKeys(manifest);
    const eagerGraph = staticImportClosure(manifest, ENTRY_MANIFEST_KEY);

    expect(gameKeys).toEqual(
      expect.arrayContaining(['src/games/teach-cog/index.ts', 'src/games/volcano/index.ts']),
    );
    expect(entry.dynamicImports).toEqual(expect.arrayContaining(gameKeys));
    expect(new Set(gameKeys.map((key) => manifest[key].file)).size).toBe(2);
    expect(eagerGraph.filter((key) => key.startsWith('src/games/'))).toEqual([]);
  });

  it('ships no fixture chunk, no fixture precache entry, and no test bridge', () => {
    const manifest = readViteManifest();
    const precacheUrls = findPrecacheUrls(readAuditFile('sw.js'));
    const values = [
      ...Object.keys(manifest),
      ...Object.values(manifest).map((chunk) => chunk.file),
      ...precacheUrls,
    ];
    const bridgeFiles = listAuditFiles().filter(
      (file) => TEXT_OUTPUT.test(file) && readAuditFile(file).includes('__sciencePups'),
    );

    expect(existsSync(join(repoRoot, 'src/games/_fixtures-broken'))).toBe(true);
    expect(findFixtureReferences(values)).toEqual([]);
    expect(bridgeFiles).toEqual([]);
  });

  it('precaches both game chunks, the shell entry chunk, and the entry document', () => {
    const manifest = readViteManifest();
    const precacheUrls = findPrecacheUrls(readAuditFile('sw.js'));

    for (const key of gameEntryKeys(manifest)) {
      expect(precacheUrls, key).toContain(manifest[key].file);
    }
    expect(precacheUrls).toContain(manifest[ENTRY_MANIFEST_KEY].file);
    expect(precacheUrls).toContain('index.html');
  });

  it('uses the committed prompt-mode PWA policy for the emitted worker', () => {
    expect(pwaOptions.registerType).toBe('prompt');
    expect([pwaOptions.workbox?.skipWaiting, pwaOptions.workbox?.clientsClaim]).toEqual([false, false]);
    expect(readAuditFile('sw.js')).toContain('precacheAndRoute');
  });
});