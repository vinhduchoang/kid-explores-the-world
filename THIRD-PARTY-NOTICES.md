# Third-Party Notices — Science Pups

Inventory of third-party code licenses and asset credits for each release. The authoritative policies live in [`docs/features/science-pups-platform/design.md`](docs/features/science-pups-platform/design.md) §14.9 (operations, diagnostics, backup, and support) and [`docs/features/science-pups-platform/asset-provenance.md`](docs/features/science-pups-platform/asset-provenance.md) (asset credits). A short bilingual summary of this file is rendered in the parent area About tab; the full text is not duplicated into the platform design.

## Runtime dependencies

These packages ship inside the app bundle. Versions are pinned exactly in `package.json` and the committed `package-lock.json` is the reproducible source. The test `src/platform/content/notices.test.ts` fails when this table drifts from `package.json`.

| Package | Pinned version | License |
|---------|----------------|---------|
| idb-keyval | 6.3.0 | Apache-2.0 |
| phaser | 3.90.0 | MIT |
| react | 19.3.1 | MIT |
| react-dom | 19.3.1 | MIT |
| zod | 4.6.7 | MIT |
| zustand | 5.1.0 | MIT |

The MIT and Apache-2.0 licenses are permissive: use, modification, and distribution are allowed when each package's copyright and license notices are retained. The full license texts ship inside `node_modules/<package>/LICENSE*` at install time and are reproduced in the package archives.

## Shipped support code declared as devDependencies

This package is classified as a development tool but its code is bundled into the app.

| Package | Pinned version | License | Role |
|---------|----------------|---------|------|
| workbox-window | 7.4.1 | MIT | Service-worker registration and update client, bundled by vite-plugin-pwa |

The remaining `devDependencies` (Vite, TypeScript, oxlint, Vitest, Playwright, Testing Library, Wrangler, jsdom, fake-indexeddb, and their transitive packages) are build, test, or deploy tooling and are not shipped in the app bundle.

## Asset credits

Asset policy and the machine-readable inventory live in [`docs/features/science-pups-platform/asset-provenance.md`](docs/features/science-pups-platform/asset-provenance.md) and [`assets-src/provenance.json`](assets-src/provenance.json).

- Every bundled asset is listed in `assets-src/provenance.json`. In the 0.1.0 inventory, all 54 shipped files are in-house original art licensed `LicenseRef-Project-Authored`; no third-party asset ships in v1.
- The approved external packs are the Kenney CC0 packs from [kenney.nl](https://kenney.nl) — UI Pack, Shape Characters, and Interface Sounds — licensed CC0-1.0, allowed only as generic visual filler or placeholders, never for the original characters or visual identity. Interface Sounds are development-only and never ship. CC0 requires no attribution; the credits are kept so provenance stays auditable.
- Audio ships as original Web Audio synthesis recipes under `src/platform/audio/` and device speech-synthesis voices. No audio files ship in v1.

## Updating this file

- When a runtime dependency is added, removed, or bumped, update its row above in the same change; `npm test src/platform/content/notices.test.ts` fails otherwise.
- Asset-credit or pack changes follow `assets-src/provenance.json` and `docs/features/science-pups-platform/asset-provenance.md`; update this section together with the manifest.
- The About tab's bundled summary stays a short pointer to this file, so the rendered copy does not need updating with every dependency change.