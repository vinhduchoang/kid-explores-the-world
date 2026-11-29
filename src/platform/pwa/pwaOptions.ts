import type { VitePWAOptions } from 'vite-plugin-pwa';

/**
 * The one VitePWA configuration (CK-25, CK-52, CK-54; design §14.8).
 *
 * It lives outside `vite.config.ts` so the manifest, icons, and Workbox limits
 * are testable without running a build. Production stays in prompt mode: a new
 * service worker waits until the parent confirms it in the About tab, and
 * `skipWaiting`/`clientsClaim` stay false so nothing reloads mid-play.
 */

/** Workbox refuses to precache one file above this size (Phaser plus art fit). */
export const PRECACHE_FILE_LIMIT_BYTES = 6 * 1024 * 1024;

/**
 * Every emitted asset type. This covers hashed JS chunks (including each lazy
 * game chunk), CSS, the HTML shell, all public SVG art, the icons and web app
 * manifest, so an installed app plays offline after one load.
 */
export const PRECACHE_GLOB_PATTERNS = [
  '**/*.{js,css,html,svg,png,webp,mp3,ogg,wav,json,webmanifest}',
] as const;

export const pwaOptions: Partial<VitePWAOptions> = {
  registerType: 'prompt',
  // `globPatterns` already precaches every public icon, so the plugin must not
  // add a second copy of the manifest icons to the precache manifest.
  includeManifestIcons: false,
  manifest: {
    name: 'Science Pups',
    short_name: 'Science Pups',
    description: 'A clubhouse of science mini-games for curious kids.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    theme_color: '#0d1b2a',
    background_color: '#0d1b2a',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      { src: '/icons/apple-touch-icon-180.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  workbox: {
    globPatterns: [...PRECACHE_GLOB_PATTERNS],
    maximumFileSizeToCacheInBytes: PRECACHE_FILE_LIMIT_BYTES,
    cleanupOutdatedCaches: true,
    navigateFallback: 'index.html',
    // Prompt mode: the waiting worker is activated only by `updateServiceWorker`.
    skipWaiting: false,
    clientsClaim: false,
  },
};