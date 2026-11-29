import { describe, expect, it } from 'vitest';

import {
  CSP_BASELINE,
  IMMUTABLE_ASSET_CACHE,
  NO_CACHE_PATHS,
  findDeploymentOriginMatches,
  findNonRootBaseDeclarations,
  isRootOriginPath,
  parseHeaderRules,
  parseWranglerConfig,
  requireHeaderRule,
  stripJsonComments,
} from '../test/deploymentChecks';
import { listRepoFiles, readRepoFile, type RepoTextFile } from '../test/repoFile';
import { sectionBody } from '../test/releaseRunbookChecks';
import { pwaOptions } from './pwa/pwaOptions';

/**
 * Deployment configuration audit (CK-50, CK-52; design §14.1–§14.5). Read-only
 * over the committed worker config, headers, origin settings, docs, and config
 * surfaces, so it runs before the production build in CI; `buildOutput.test.ts`
 * proves the same contract on an emitted build.
 */

const REQUIRED_HEADER_PATHS = [...NO_CACHE_PATHS, '/assets/*', '/manifest.webmanifest', '/*'];
const RUNTIME_SOURCE_DIRECTORIES = ['src/shell', 'src/hub', 'src/games', 'src/platform'];
const CONFIG_SURFACES = [
  'vite.config.ts',
  'vitest.config.ts',
  'playwright.config.ts',
  'wrangler.jsonc',
  'index.html',
  'public/_headers',
];

/** Shipped TypeScript under the runtime directories, skipping tests and fixtures. */
const runtimeSourceFiles = (): string[] =>
  RUNTIME_SOURCE_DIRECTORIES.flatMap(listRepoFiles).filter(
    (path) =>
      /\.tsx?$/.test(path) && !/\.test\./.test(path) && !path.includes('/__fixtures__/'),
  );

/** Reads repository files as the deployment scans expect them. */
const readDeploymentTexts = (paths: readonly string[]): RepoTextFile[] =>
  paths.map((path) => ({ path, text: readRepoFile(path) }));

const wranglerConfig = parseWranglerConfig(readRepoFile('wrangler.jsonc'));
const headersRules = parseHeaderRules(readRepoFile('public/_headers'));
const viteConfigText = readRepoFile('vite.config.ts');
const readme = readRepoFile('README.md');
const design = readRepoFile('docs/features/science-pups-platform/design.md');
const designPreview = sectionBody(design, '14.5 Preview versus production', 3);

describe('wrangler worker configuration', () => {
  it('is an assets-only Worker serving ./dist with SPA fallback and no server code', () => {
    expect(wranglerConfig.name).toMatch(/^[a-z0-9][a-z0-9-]*$/);
    expect(wranglerConfig.compatibility_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(wranglerConfig.assets?.directory).toBe('./dist');
    expect(wranglerConfig.assets?.not_found_handling).toBe('single-page-application');
    expect(wranglerConfig.assets?.binding).toBeUndefined();
    expect(wranglerConfig.main).toBeUndefined();
    expect(wranglerConfig.bindings).toBeUndefined();
    expect(wranglerConfig.routes).toBeUndefined();
  });

  it('enables version preview URLs as separate origins', () => {
    expect(wranglerConfig.preview_urls).toBe(true);
  });

  it('parses as JSON after line comments are stripped (no trailing commas)', () => {
    expect(readRepoFile('wrangler.jsonc')).toContain('//');
    expect(() => JSON.parse(stripJsonComments(readRepoFile('wrangler.jsonc')))).not.toThrow();
  });
});

describe('root-origin enforcement', () => {
  it('sets exactly one Vite base at the site root and documents the subpath ban', () => {
    const bases = Array.from(viteConfigText.matchAll(/\bbase:\s*'([^']*)'/g), (match) => match[1]);

    expect(bases).toEqual(['/']);
    expect(readme).toMatch(/Do not deploy under a subpath/);
  });

  it('keeps the PWA start URL and service-worker scope at the root', () => {
    const manifest = pwaOptions.manifest;
    if (!manifest) throw new Error('pwaOptions.manifest is required for installability');

    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(isRootOriginPath(String(manifest.start_url))).toBe(true);
    expect(isRootOriginPath(String(manifest.scope))).toBe(true);
  });

  it('rejects a fabricated subpath base with the same rule', () => {
    expect(isRootOriginPath('/')).toBe(true);
    for (const subpath of ['/app/', '/app', './', 'app/']) {
      expect(isRootOriginPath(subpath)).toBe(false);
    }
  });

  it('declares no second production origin or non-root base in source or config', () => {
    const surfaces = readDeploymentTexts([...runtimeSourceFiles(), ...CONFIG_SURFACES]);

    expect(findNonRootBaseDeclarations(surfaces)).toEqual([]);
    expect(findDeploymentOriginMatches(surfaces)).toEqual([]);
  });

  it('flags a synthetic subpath base and a second deployment origin', () => {
    expect(findNonRootBaseDeclarations([{ path: 'x.ts', text: "base: '/app/'" }])).not.toEqual([]);
    expect(
      findDeploymentOriginMatches([{ path: 'x.ts', text: 'https://other.workers.dev' }]),
    ).not.toEqual([]);
  });
});

describe('host headers', () => {
  it('serves the service worker, Workbox scripts, and entry documents no-cache', () => {
    for (const path of NO_CACHE_PATHS) {
      expect(requireHeaderRule(headersRules, path).get('Cache-Control'), path).toBe('no-cache');
    }
  });

  it('caches hashed assets immutably for one year', () => {
    expect(requireHeaderRule(headersRules, '/assets/*').get('Cache-Control')).toBe(
      IMMUTABLE_ASSET_CACHE,
    );
  });

  it('serves the web manifest with the manifest MIME and no-cache', () => {
    const manifestHeaders = requireHeaderRule(headersRules, '/manifest.webmanifest');

    expect(manifestHeaders.get('Content-Type')).toBe('application/manifest+json');
    expect(manifestHeaders.get('Cache-Control')).toBe('no-cache');
  });

  it('sets nosniff and the final CSP baseline on every response', () => {
    const globalHeaders = requireHeaderRule(headersRules, '/*');
    const csp = globalHeaders.get('Content-Security-Policy');

    expect(globalHeaders.get('X-Content-Type-Options')).toBe('nosniff');
    expect(csp).toBe(CSP_BASELINE);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain('unsafe-eval');
  });

  it('declares every required path exactly once', () => {
    const paths = headersRules.map((rule) => rule.path);

    expect(paths).toEqual([...new Set(paths)]);
    for (const path of REQUIRED_HEADER_PATHS) {
      expect(paths.filter((candidate) => candidate === path), path).toHaveLength(1);
    }
  });
});

describe('origin isolation documentation', () => {
  it('documents preview and production as separate origins with the promotion path', () => {
    expect(readme).toMatch(/### Preview versus production/);
    expect(readme).toContain('separate origin');
    expect(readme).toContain('own IndexedDB and service worker');
    expect(readme).toMatch(/Do not install a preview as the family app/);
    expect(readme).toMatch(
      /pull request → preview deploy → manual smoke → merge to `main` → production deploy → post-deploy smoke/,
    );
    expect(readme).toContain('design §14.5');
    expect(readme).toMatch(/export a JSON backup, reinstall on the new origin, and import/);

    expect(design).toContain('Previews are separate origins from production');
    expect(design).toContain('Do not install a preview as the family app');
    expect(design).toMatch(
      /Promotion path: pull request → preview deploy → manual smoke → merge to `main` → production deploy → post-deploy smoke/,
    );
    expect(design).toMatch(/Export a JSON backup before the change, then reinstall and import/);
    expect(design).toContain(CSP_BASELINE);
  });

  it('states the preview-origin and subpath rules in both README and design §14.5 (CK-50)', () => {
    for (const text of [readme, designPreview]) {
      expect(text).not.toBe('');
      expect(text).toMatch(/separate origins? from production/i);
      expect(text).toMatch(/Do not install a preview as the family app/i);
      expect(text).toMatch(/(?:Do not deploy under a subpath|Subpath hosting is unsupported)/i);
    }
  });

  it('binds every index.html reference to the site root without a second origin', () => {
    const indexHtml = readRepoFile('index.html');
    const urls = Array.from(indexHtml.matchAll(/\b(?:src|href)="([^"]+)"/g), (match) => match[1]);

    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      expect(url).toMatch(/^\/(?!\/)/);
    }
    expect(indexHtml).not.toMatch(/<base\s/i);
    expect(indexHtml).not.toMatch(/https?:\/\//i);
  });
});