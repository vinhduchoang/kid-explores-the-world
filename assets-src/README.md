# Asset sources

Retained, editable sources and the machine provenance manifest. Nothing here is
deployed; `public/` holds only shipped files. See
[`docs/features/science-pups-platform/asset-provenance.md`](../docs/features/science-pups-platform/asset-provenance.md)
for the policy and manifest schema.

## Layout

| Path | Purpose |
|------|---------|
| `provenance.json` | Authoritative inventory of every shipped file under `public/assets/**` and `public/icons/**`. |
| `franchise-terms.txt` | Banned-term source for the asset and content scans. |
| `icons/icon.svg` | Editable PWA icon master. `public/icons/icon.svg` is its published copy. |
| `receipts/` | Only when a commission or CC0 license snapshot exists; never deployed. |

## Keeping checksums current

Every shipped asset edit invalidates its recorded SHA-256 and the owner
sign-off. The provenance test fails closed, so refresh in the same change:

```bash
node scripts/refresh-provenance.mjs
npm test -- src/platform/content/assetProvenance.test.ts
```

`refresh-provenance.mjs` recomputes hashes for the existing entries. A newly
added shipped file needs its own reviewed `files[]` entry first; the test rejects
an unlisted file and a listed file that does not exist.

## Regenerating the PWA icons

The SVG master is the source of truth; the PNGs are generated from it:

```bash
node scripts/generate-icons.mjs
```

The script publishes `public/icons/icon.svg` from `assets-src/icons/icon.svg`
and writes the 192, 512, maskable 512, and Apple 180 PNG renditions with
Playwright's Chromium. Do not edit the PNGs by hand.

## Editing the art

Each shipped in-house SVG is itself the editable master, so no separate copy is
retained. Keep the shared cut-paper language: flat fills, thick warm outlines,
and the palette used across the pack. Do not add text to art, do not trace a
licensed design, and do not load anything from a remote URL.