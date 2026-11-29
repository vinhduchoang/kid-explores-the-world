/**
 * Rasterizes the Science Pups app icon.
 *
 * `assets-src/icons/icon.svg` is the editable master. This script publishes the
 * shipped SVG copy and renders the four PNG renditions the web manifest and
 * iOS home screen require. Playwright's Chromium is already a dev dependency
 * for the e2e suite, so no system image tool is needed.
 *
 * Run from the repository root: `node scripts/generate-icons.mjs`
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

const repoRoot = join(import.meta.dirname, '..');
const masterPath = join(repoRoot, 'assets-src', 'icons', 'icon.svg');
const outputDir = join(repoRoot, 'public', 'icons');

// The master paints this same cream as a full-bleed background, so the
// maskable safe-zone padding blends into the artwork instead of creating a band.
const ICON_BACKGROUND = '#fff4e0';

/** Each rendition: PNG file name, pixel size, and fraction padded on every side. */
const RENDITIONS = [
  { fileName: 'icon-192.png', size: 192, padding: 0 },
  { fileName: 'icon-512.png', size: 512, padding: 0 },
  { fileName: 'icon-maskable-512.png', size: 512, padding: 0.14 },
  { fileName: 'apple-touch-icon-180.png', size: 180, padding: 0 },
];

/**
 * Builds the HTML that frames one rendition. The SVG is inlined so the page
 * has no file or network dependency while it is captured.
 */
const buildPage = (svgMarkup, size, padding) => {
  const contentSize = Math.round(size * (1 - padding * 2));
  return `<!doctype html>
<html>
  <head>
    <style>
      html, body { margin: 0; padding: 0; }
      .frame {
        width: ${size}px; height: ${size}px;
        display: flex; align-items: center; justify-content: center;
        background: ${ICON_BACKGROUND};
      }
      .art { width: ${contentSize}px; height: ${contentSize}px; }
      .art svg { display: block; width: 100%; height: 100%; }
    </style>
  </head>
  <body><div class="frame"><div class="art">${svgMarkup}</div></div></body>
</html>`;
};

const master = readFileSync(masterPath, 'utf8');
mkdirSync(outputDir, { recursive: true });
// The shipped SVG rendition is byte-identical to the retained master.
writeFileSync(join(outputDir, 'icon.svg'), master, 'utf8');

const browser = await chromium.launch();
try {
  for (const { fileName, size, padding } of RENDITIONS) {
    const page = await browser.newPage({
      viewport: { width: size, height: size },
      deviceScaleFactor: 1,
    });
    await page.setContent(buildPage(master, size, padding));
    await page.screenshot({ path: join(outputDir, fileName) });
    await page.close();
    console.log(`wrote public/icons/${fileName} (${size}x${size})`);
  }
} finally {
  await browser.close();
}