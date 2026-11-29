import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { ManifestOptions } from 'vite-plugin-pwa';
import { describe, expect, it } from 'vitest';

import { readRepoFile } from '../../test/repoFile';
import { pwaOptions } from './pwaOptions';

/**
 * The PWA configuration contract (CK-25, CK-54; design §14.8).
 *
 * The manifest and Workbox options are extracted into `pwaOptions` so they can
 * be asserted without a production build. The tests also pin the two separate
 * build outputs: the production server serves `dist/` and the E2E server serves
 * `dist-e2e/`, never one shared directory.
 */

/** The subset of Workbox generateSW options this project configures. */
type GenerateSwOptions = {
  globPatterns?: string[];
  maximumFileSizeToCacheInBytes?: number;
  cleanupOutdatedCaches?: boolean;
  navigateFallback?: string;
  skipWaiting?: boolean;
  clientsClaim?: boolean;
};

/** Every asset type that must survive offline play after the first load. */
const PRECACHED_EXTENSIONS = [
  'js',
  'css',
  'html',
  'svg',
  'png',
  'webp',
  'mp3',
  'ogg',
  'wav',
  'json',
  'webmanifest',
];

/** The install icons the manifest must declare, with their declared pixel size. */
const REQUIRED_ICONS = [
  { src: '/icons/icon-192.png', size: 192 },
  { src: '/icons/icon-512.png', size: 512 },
  { src: '/icons/icon-maskable-512.png', size: 512, purpose: 'maskable' },
  { src: '/icons/apple-touch-icon-180.png', size: 180 },
];

const PNG_SIGNATURE = '89504e470d0a1a0a';

const manifestOf = (): Partial<ManifestOptions> => {
  const manifest = pwaOptions.manifest;
  if (!manifest) {
    throw new Error('pwaOptions.manifest is required for installability.');
  }
  return manifest;
};

const workboxOf = (): GenerateSwOptions => pwaOptions.workbox as GenerateSwOptions;

/** Reads the PNG signature and the IHDR width/height of a public icon. */
const readPngSize = (src: string): { width: number; height: number } => {
  const bytes = readFileSync(join(process.cwd(), 'public', src.replace(/^\//, '')));

  expect(bytes.subarray(0, 8).toString('hex')).toBe(PNG_SIGNATURE);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
};

describe('web app manifest', () => {
  it('declares the root origin, standalone display, and any orientation', () => {
    const manifest = manifestOf();

    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.orientation).toBe('any');
    expect(manifest.name?.trim()).not.toBe('');
    expect(manifest.short_name?.trim()).not.toBe('');
    expect(manifest.theme_color).toBeTruthy();
    expect(manifest.background_color).toBeTruthy();
  });

  it('declares every required install icon at its declared size', () => {
    const icons = manifestOf().icons ?? [];

    for (const required of REQUIRED_ICONS) {
      const icon = icons.find((candidate) => candidate.src === required.src);

      expect(icon, `${required.src} is missing from the manifest`).toBeDefined();
      expect(icon?.sizes).toBe(`${required.size}x${required.size}`);
      expect(icon?.type).toBe('image/png');
      if (required.purpose) {
        expect(String(icon?.purpose)).toContain(required.purpose);
      }
    }
  });

  it('ships every declared icon as a real PNG of the declared size', () => {
    for (const required of REQUIRED_ICONS) {
      expect(readPngSize(required.src)).toEqual({
        width: required.size,
        height: required.size,
      });
    }
  });
});

describe('prompt-mode update policy', () => {
  it('never updates automatically', () => {
    expect(pwaOptions.registerType).toBe('prompt');
    expect(workboxOf().skipWaiting).toBe(false);
    expect(workboxOf().clientsClaim).toBe(false);
  });

  it('precaches every emitted asset type under the 6 MiB per-file limit', () => {
    const workbox = workboxOf();
    const patterns = workbox.globPatterns?.join(' ') ?? '';

    for (const extension of PRECACHED_EXTENSIONS) {
      expect(patterns).toContain(extension);
    }
    expect(workbox.maximumFileSizeToCacheInBytes).toBe(6 * 1024 * 1024);
    expect(workbox.cleanupOutdatedCaches).toBe(true);
    expect(workbox.navigateFallback).toBe('index.html');
  });
});

describe('configuration wiring', () => {
  it('is the single PWA option object imported by the Vite config', () => {
    const viteConfig = readRepoFile('vite.config.ts');

    expect(viteConfig).toMatch(/from ['"]\.\/src\/platform\/pwa\/pwaOptions(?:\.ts)?['"]/);
    expect(viteConfig).toContain('VitePWA(pwaOptions)');
  });

  it('precaches icons through the shared glob instead of duplicating them', () => {
    expect(pwaOptions.includeManifestIcons).toBe(false);
  });

  it('keeps the production and E2E build outputs in separate directories', () => {
    const packageJson = JSON.parse(readRepoFile('package.json')) as {
      scripts: Record<string, string>;
    };
    const viteConfig = readRepoFile('vite.config.ts');

    expect(packageJson.scripts.build).toContain('vite build');
    expect(packageJson.scripts.build).not.toContain('dist-e2e');
    expect(packageJson.scripts['build:e2e']).toContain('--mode e2e');
    expect(packageJson.scripts['build:e2e']).toContain('--outDir dist-e2e');
    // A config-level outDir would make both commands share one directory.
    expect(viteConfig).not.toMatch(/\boutDir\s*:/);
  });
});