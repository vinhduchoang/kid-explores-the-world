/**
 * Documentation requirements asserted by the release-readiness audit
 * (`src/platform/releaseReadiness.test.ts`): the committed install paths
 * (CK-54; design §14.8) and the supported-device matrix with its performance
 * baseline (CK-58; design §14.10).
 *
 * Phrases are matched against prose normalized by the release-runbook checks
 * (whitespace-collapsed, lowercased), so Markdown emphasis inside a phrase
 * would break the match; every phrase below is copied from the committed doc
 * without emphasis markers.
 */

/** Install paths that design §14.8 must keep documenting (CK-54). */
export const INSTALL_GUIDANCE_PHRASES: readonly string[] = [
  'android (chrome)',
  'tap the install prompt',
  'add to home screen',
  'ipad (safari)',
  'ios safari has no install prompt',
  'share path is the only install route',
];

/** Supported devices and baseline that design §14.10 must keep documenting (CK-58). */
export const DEVICE_MATRIX_PHRASES: readonly string[] = [
  '| device | supported | notes |',
  'current ipados and safari at release time',
  'android tablet',
  'current android and chrome at release time',
  'desktop (chromium, firefox, safari)',
  'best effort',
  'private and incognito modes are unsupported',
  'storage is ephemeral and install is unavailable',
  'cold start under 3 seconds',
  '60 fps on play surfaces',
  // The recorded localization and accessibility checks (CK-58).
  'localization and accessibility checks',
  'english and vietnamese',
  'aria-live',
  'keyboard',
  'at least 96 px',
];