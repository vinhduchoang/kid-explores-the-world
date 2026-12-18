// @vitest-environment node

import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  buildAuditOutput,
  listAuditFiles,
  readAuditFile,
  readViteManifest,
  removeAuditOutput,
  AUDIT_DIR,
} from '../test/buildAuditOutput';
import {
  ENTRY_MANIFEST_KEY,
  findFixtureReferences,
  findPrecacheUrls,
  gameEntryKeys,
  staticImportClosure,
} from '../test/buildOutputChecks';
import { DEPLOYMENT_ORIGIN_PATTERN, isRootOriginPath } from '../test/deploymentChecks';
import { pwaOptions } from './pwa/pwaOptions';

/**
 * Production build-output audit (CK-32, CK-50, CK-52; design §12, §14.4).
 *
 * `buildAuditOutput` builds the private `dist-audit/` and reads its emitted
 * manifest and Workbox service worker; this file asserts the shipped artifact.
 */

const repoRoot = process.cwd();

/** Vite appends an 8-character content hash before the JS/CSS extension. */
const CONTENT_HASHED_ASSET = /-[A-Za-z0-9_-]{8}\.(?:js|css)$/;
const TEXT_OUTPUT = /\.(?:html|js|css|json|webmanifest|svg|txt)$/;
const MANIFEST_FILENAME = pwaOptions.manifestFilename ?? 'manifest.webmanifest';

type WebAppManifest = {
  start_url?: string;
  scope?: string;
  icons?: { src?: string }[];
};

beforeAll(buildAuditOutput, 240_000);

afterAll(removeAuditOutput);

describe('production build output', () => {
  it('copies the committed _headers policy into the output directory', () => {
    const committed = readFileSync(join(repoRoot, 'public/_headers'), 'utf8');

    expect(existsSync(join(AUDIT_DIR, '_headers'))).toBe(true);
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
    expect(existsSync(join(AUDIT_DIR, MANIFEST_FILENAME))).toBe(true);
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
  it('emits one lazy chunk per discovered game and keeps them out of the eager graph', () => {
    const manifest = readViteManifest();
    const entry = manifest[ENTRY_MANIFEST_KEY];
    const gameKeys = gameEntryKeys(manifest);
    const eagerGraph = staticImportClosure(manifest, ENTRY_MANIFEST_KEY);

    expect(gameKeys).toEqual(
      expect.arrayContaining([
        'src/games/teach-cog/index.ts',
        'src/games/shadow-puppet/index.ts',
        'src/games/volcano/index.ts',
        'src/games/volcano-rescue/index.ts',
      ]),
    );
    expect(entry.dynamicImports).toEqual(expect.arrayContaining(gameKeys));
    expect(new Set(gameKeys.map((key) => manifest[key].file)).size).toBe(4);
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

  it('precaches every game chunk, the shell entry chunk, and the entry document', () => {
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