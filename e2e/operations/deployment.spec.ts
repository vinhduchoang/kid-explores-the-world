import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test } from '@playwright/test';

import { SCHEMA_VERSION } from '../../src/platform/storage/defaults';
import { readPackageVersion } from '../support/opsBuild';
import { openParentAreaWithoutBridge } from '../support/opsGate';
import { registeredServiceWorkerScope } from '../support/opsPwa';
import { tapSplashToHub } from '../support/navigation';

/**
 * Production deployment contract on the built preview (CK-50, CK-52, CK-53;
 * TC-DEP-02, TC-REL-01).
 *
 * The built `dist/` is an assets-only deployment at the site root: the shell is
 * served at `/`, the worker registers with scope `/`, the manifest is served
 * with the manifest MIME, and an unknown path falls back to the SPA entry.
 * `vite preview` does not apply `public/_headers`, so the no-cache/immutable
 * header policy stays a post-deploy `curl -I` smoke (README §Release); this
 * spec checks only what the static artifact itself can prove.
 */

const DIST_DIR = join(process.cwd(), process.env.PW_DIST_PROD ?? 'dist');

test('serves the shell and registers a root-scoped service worker', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('splash-screen')).toBeVisible();

  const scope = await registeredServiceWorkerScope(page);
  expect(scope).toBe(`${new URL(page.url()).origin}/`);
});

test('serves the web app manifest with the manifest MIME and root start/scope', async ({
  page,
}) => {
  const response = await page.request.get('/manifest.webmanifest');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/manifest+json');

  const manifest = (await response.json()) as {
    start_url?: string;
    scope?: string;
    display?: string;
    icons?: Array<{ sizes?: string }>;
  };
  expect(manifest.start_url).toBe('/');
  expect(manifest.scope).toBe('/');
  expect(manifest.display).toBe('standalone');
  expect((manifest.icons ?? []).map((icon) => icon.sizes)).toEqual(
    expect.arrayContaining(['192x192', '512x512']),
  );
});

test('falls back to the SPA entry and has no subpath entry', async ({ page }) => {
  const fallback = await page.goto('/a-path-that-does-not-exist');
  expect(fallback?.status()).toBe(200);
  await expect(page.getByTestId('splash-screen')).toBeVisible();

  const indexHtml = readFileSync(join(DIST_DIR, 'index.html'), 'utf8');
  expect(indexHtml).toContain('/manifest.webmanifest');
  expect(indexHtml).not.toMatch(/(?:src|href)="\.\//);

  const rootAssets = [...indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter(
      (url) =>
        url.startsWith('/assets/') ||
        url.startsWith('/icons/') ||
        url === '/manifest.webmanifest',
    );
  expect(rootAssets.length).toBeGreaterThan(0);
  for (const url of rootAssets) {
    expect(url.startsWith('/')).toBe(true);
    expect(existsSync(join(DIST_DIR, url))).toBe(true);
  }

  const entryAsset = rootAssets.find((url) => url.startsWith('/assets/'));
  if (entryAsset === undefined) {
    throw new Error('The built index.html references no root asset.');
  }
  const assetResponse = await page.request.get(entryAsset);
  expect(assetResponse.status()).toBe(200);
  expect(assetResponse.headers()['content-type']).not.toContain('text/html');

  // A subpath deploy would need its own asset tree; the host serves the SPA
  // entry instead, so the subpath asset URL is HTML and not a real asset.
  const subpathResponse = await page.request.get(`/science-pups${entryAsset}`);
  expect(subpathResponse.status()).toBe(200);
  expect(subpathResponse.headers()['content-type']).toContain('text/html');
  expect(await subpathResponse.text()).toContain('<div id="root">');
});

test('shows a build stamp that matches the artifact', async ({ page }) => {
  await page.goto('/');
  await tapSplashToHub(page);

  await openParentAreaWithoutBridge(page);
  await page.getByTestId('parent-tab-about').click();
  await expect(page.getByTestId('about-tab')).toBeVisible();

  const appVersion = await page.getByTestId('about-version-appVersion-value').textContent();
  const gitSha = await page.getByTestId('about-version-gitSha-value').textContent();
  const buildTime = await page.getByTestId('about-version-buildTime-value').textContent();
  const schemaVersion = await page.getByTestId('about-version-schemaVersion-value').textContent();
  const environment = await page.getByTestId('about-version-environment-value').textContent();

  expect(appVersion).toBe(readPackageVersion());
  expect(schemaVersion).toBe(String(SCHEMA_VERSION));
  expect(environment).toBe('production');
  expect(gitSha).toMatch(/^[0-9a-f]{7,40}$/);
  expect(buildTime).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$/);
});