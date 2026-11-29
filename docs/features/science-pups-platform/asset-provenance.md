# Science Pups — Asset Provenance

Policy, manifest schema, and enforcement for every visual, audio, and icon asset that ships with the app. Platform design: [`design.md`](design.md) (§7, §14.11). Business rule: BR-23 in [`business-rules.md`](business-rules.md). Tests: TC-ASSET-01 and TC-ASSET-02 in [`test-cases.md`](test-cases.md).

## 1. Rule

Every bundled asset is human-authored for this project or is CC0. Licensed franchise content, official assets, lookalike designs, and AI-generated shipped output are prohibited. Every shipped file has a manifest entry with its origin, author or tool, license, date, checksum, and retained source. The provenance test and owner sign-off gate every release.

## 2. Sourcing routes

| Asset class | Route | V1 rule |
|-------------|-------|---------|
| Pip, Cog, Sprout, clubhouse, stations, stickers | In-house original SVG authored in this repository | Commit the editable SVG; no external download; no licensed or lookalike design. |
| Word cards | One in-house original SVG per lexicon ID | Path is `/assets/words/<id>.svg`; the image set must match the lexicon word IDs. |
| Volcano Lab and Teach Cog game art | In-house original SVG in the shared cut-paper style | Same rule as characters; game-specific inventories live in the game docs. |
| PWA icons | SVG master plus a committed rasterization script | Generate 192 px, 512 px, maskable, and Apple PNGs from the master; retain both the master and the PNGs. |
| Music and SFX | Original Web Audio synthesis recipes under `src/platform/audio/` | Ship no audio files. Each recipe ID is listed in the manifest. Do not reproduce known melodies. |
| Speech | Device `speechSynthesis` voices | Ship no voice assets. The network-TTS caveat is documented in design §14.9. |
| Fonts | System fonts only | Ship no font files and reference no remote fonts. |
| Generic filler or placeholders | Verified Kenney CC0 packs only | Allowed for generic visual UI, props, and shapes; not for the original cast or the visual identity. Interface Sounds are development-only because v1 ships no audio files. Record the pack, source URL, and retrieval date. |

Future commissioning is allowed only with a signed written assignment of all right, title, and interest (a work-for-hire clause alone is usually insufficient for illustration), layered source deliverables, a no-AI clause, and an indemnity. Record the license as `LicenseRef-Commission-Assignment` and store the receipt outside `public/`.

## 3. Approved external packs

| Pack | Verified file count | License | V1 use |
|------|---------------------|---------|--------|
| Kenney UI Pack | 430 | CC0-1.0 | Generic UI filler or placeholder |
| Kenney Shape Characters | 100 | CC0-1.0 | Generic placeholder characters only; must not resemble Pip, Cog, Sprout, or any franchise character |
| Kenney Interface Sounds | 100 | CC0-1.0 | Local development placeholder only; not shipped in v1 because v1 ships no audio files |

Kenney assets are CC0: commercial use is allowed and attribution is not required. CC0 is a waiver, not a warranty; it clears no trademark, publicity, or patent rights. Record the exact pack page URL, retrieval date, and a license snapshot for every pack used.

## 4. Prohibited sources

- Any licensed franchise name, character, art, audio, or lookalike design (BR-9).
- AI-generated shipped assets. Purely AI output is not copyrightable, and prompts alone do not confer authorship. AI may be used only as concept reference; the shipped asset must be a human-authored redraw.
- CC BY, CC BY-SA, CC BY-NC, GPL, proprietary, or unlicensed third-party assets. Attribution, share-alike, and non-commercial obligations complicate a kids app and block future distribution.
- Audio files of any kind in v1: `.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac`, and `.opus` are rejected under `public/`.
- Remote assets loaded at runtime, including remote fonts, images, audio, and stylesheets.

## 5. Manifest

The machine source of truth is `assets-src/provenance.json`. It is not under `public/` and never deploys. The human-readable inventory is generated from it; do not hand-edit a second copy.

### 5.1 JSON Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "urn:science-pups:asset-provenance:1",
  "title": "Science Pups asset provenance manifest",
  "type": "object",
  "additionalProperties": false,
  "required": ["schemaVersion", "files", "audioRecipes", "conceptReferences"],
  "properties": {
    "schemaVersion": { "const": 1 },
    "files": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["path", "sha256", "kind", "origin", "author", "license", "sourceFile", "date", "modifications", "attribution", "reviewedBy", "status"],
        "properties": {
          "path": { "type": "string", "pattern": "^public/(assets|icons)/[^/]+(/[^/]+)*$" },
          "sha256": { "type": "string", "pattern": "^[a-f0-9]{64}$" },
          "kind": { "enum": ["art", "icon", "ui", "word-card"] },
          "origin": { "enum": ["in-house", "commission", "cc0-pack"] },
          "author": { "type": "string", "minLength": 1 },
          "license": { "enum": ["LicenseRef-Project-Authored", "LicenseRef-Commission-Assignment", "CC0-1.0"] },
          "sourceUrl": { "type": "string", "format": "uri" },
          "receiptRef": { "type": "string", "minLength": 1 },
          "sourceFile": { "type": "string", "minLength": 1 },
          "date": { "type": "string", "format": "date" },
          "modifications": { "type": "array", "items": { "type": "string" } },
          "attribution": { "type": "string" },
          "reviewedBy": { "type": "string", "minLength": 1 },
          "status": { "enum": ["final", "placeholder"] }
        },
        "allOf": [
          {
            "if": { "properties": { "origin": { "const": "in-house" } }, "required": ["origin"] },
            "then": { "properties": { "license": { "const": "LicenseRef-Project-Authored" } } }
          },
          {
            "if": { "properties": { "origin": { "const": "cc0-pack" } }, "required": ["origin"] },
            "then": {
              "properties": { "license": { "const": "CC0-1.0" } },
              "required": ["sourceUrl", "reviewedBy"]
            }
          },
          {
            "if": { "properties": { "origin": { "const": "commission" } }, "required": ["origin"] },
            "then": {
              "properties": { "license": { "const": "LicenseRef-Commission-Assignment" } },
              "required": ["receiptRef", "reviewedBy"]
            }
          }
        ]
      }
    },
    "audioRecipes": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["id", "sourceFile", "description", "license", "date"],
        "properties": {
          "id": { "type": "string", "minLength": 1 },
          "sourceFile": { "type": "string", "minLength": 1 },
          "description": { "type": "string", "minLength": 1 },
          "license": { "const": "LicenseRef-Synthesized" },
          "date": { "type": "string", "format": "date" }
        }
      }
    },
    "conceptReferences": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["id", "tool", "termsUrl", "termsDate", "reviewedBy", "usedFor"],
        "properties": {
          "id": { "type": "string", "minLength": 1 },
          "tool": { "type": "string", "minLength": 1 },
          "termsUrl": { "type": "string", "format": "uri" },
          "termsDate": { "type": "string", "format": "date" },
          "reviewedBy": { "type": "string", "minLength": 1 },
          "usedFor": { "type": "string", "minLength": 1 },
          "file": { "type": "string" }
        }
      }
    },
    "signOff": {
      "type": "object",
      "additionalProperties": false,
      "required": ["reviewedBy", "reviewedAt", "releaseVersion"],
      "properties": {
        "reviewedBy": { "type": "string", "minLength": 1 },
        "reviewedAt": { "type": "string", "format": "date" },
        "releaseVersion": { "type": "string", "pattern": "^[0-9]+\\.[0-9]+\\.[0-9]+$" }
      }
    }
  }
}
```

### 5.2 Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `path` | Yes | Shipped path under `public/assets/` or `public/icons/`, POSIX separators. |
| `sha256` | Yes | SHA-256 of the shipped bytes; detects silent replacement after review. |
| `kind` | Yes | `art`, `icon`, `ui`, or `word-card`. |
| `origin` | Yes | `in-house`, `commission`, or `cc0-pack`. AI-assisted shipped assets are not a valid origin. |
| `author` | Yes | Human author or project identity. For a pack, name the pack and its author. |
| `license` | Yes | SPDX identifier or `LicenseRef-*` from the allowlist in §5.3. |
| `sourceUrl` | CC0 only | Exact pack or asset page. Allowed in the manifest only; never loaded at runtime. |
| `receiptRef` | Commission only | Path or hash of the signed assignment and receipt, stored outside `public/`. |
| `sourceFile` | Yes | Editable source path (`assets-src/...`) or the shipped file itself when it is the master. |
| `date` | Yes | ISO `YYYY-MM-DD` of creation or acquisition. |
| `modifications` | Yes | Empty array or a short list such as `["recolored"]`. |
| `attribution` | Yes | `none` or the exact credit string. |
| `reviewedBy` | Yes | Reviewer who checked the license, source, and originality. |
| `status` | Yes | `final` or `placeholder`. |
| `audioRecipes[]` | Yes, may be empty | Synthesis recipe ID, source module, description, license, date. |
| `conceptReferences[]` | Yes, may be empty | AI concept use only: tool, terms URL, terms date, reviewer, purpose. Never a shipped file. |
| `signOff` | Release gate | Owner, date, and release version. |

### 5.3 License allowlist

| Value | Use |
|-------|-----|
| `LicenseRef-Project-Authored` | Human-authored in this project. |
| `LicenseRef-Commission-Assignment` | Commissioned work with a signed written assignment. |
| `LicenseRef-Synthesized` | Web Audio synthesis recipe; no sample license. |
| `CC0-1.0` | Verified CC0 pack or asset. |

Any other value fails the test. Use SPDX identifiers for standard licenses and `LicenseRef-` for project-specific ones.

### 5.4 Example entry

```json
{
  "path": "public/assets/characters/pip.svg",
  "sha256": "0000000000000000000000000000000000000000000000000000000000000000",
  "kind": "art",
  "origin": "in-house",
  "author": "Science Pups project",
  "license": "LicenseRef-Project-Authored",
  "sourceFile": "public/assets/characters/pip.svg",
  "date": "2026-11-27",
  "modifications": [],
  "attribution": "none",
  "reviewedBy": "Science Pups owner",
  "status": "final"
}
```

## 6. Source retention

- `assets-src/` holds editable sources: SVG masters, layered files, rasterization inputs, `provenance.json`, `franchise-terms.txt`, and license snapshots in `assets-src/receipts/`.
- `public/` holds only shipped files: assets, icons, the web manifest, and host configuration such as `_headers`. Never store contracts, receipts, private notes, or source-only files under `public/`.
- Keep the editable source for every shipped file. For rasterized icons, keep the SVG master and the rasterization script.
- Store CC0 source URLs, retrieval dates, and a license snapshot with the asset record.
- Store commission contracts and receipts outside `public/` and outside the deploy artifact. In a private repository, `assets-src/receipts/` is acceptable; otherwise use a private `legal/` location and reference it by hash.
- Never delete the only editable source. If a source is lost, replace the asset or record the loss in the manifest review.

## 7. Enforcement test

`src/platform/content/assetProvenance.test.ts` runs in `npm test` and in CI. It is read-only over the repository and build output.

1. Parse `assets-src/provenance.json` and validate it against the §5.1 schema; reject unknown fields and unknown license values.
2. Set equality: every file under `public/assets/**` and `public/icons/**` appears in `files[]`, and every listed path exists and is non-empty. No orphans and no missing files.
3. Validate required fields per origin and require `reviewedBy` on every entry.
4. Verify every `sourceFile` exists and is retained.
5. Recompute `sha256` and compare; fail on mismatch.
6. Franchise-term scan: read `assets-src/franchise-terms.txt`, then scan asset filenames, SVG text and attributes, manifest strings, UI strings, and game content. Case-insensitive; zero matches.
7. Remote-runtime scan: runtime sources contain no `fetch`, `XMLHttpRequest`, `WebSocket`, beacon, remote `http(s)://` asset URL, remote font, or remote stylesheet. Manifest `sourceUrl` values are data and are never imported.
8. No audio files under `public/`; every `audioRecipes[].id` resolves to a reviewed source module on the explicit allowlist in `src/platform/audio/audioProvenance.test.ts` (currently `src/platform/audio/sfx.ts` and `src/games/teach-cog/scenes/feedbackTone.ts`), and every recipe uses the `LicenseRef-Synthesized` license; no `new Audio`, `<audio>`, or remote audio URL.
9. Word-card resolution: every lexicon `image` is `/assets/words/<id>.svg`, exists, and has a manifest entry; the image set equals the lexicon word-ID set.
10. AI check: `files[]` uses no AI origin; every `conceptReferences[]` entry has a tool, terms URL, terms date, reviewer, and no file under `public/`.
11. Character naming: character files are exactly `pip`, `cog`, and `sprout`; no extra character-like names or franchise terms.
12. No `TODO` or `lorem` markers in shipped SVG or UI text. A `status: placeholder` entry is still a reviewed, listed file.

The test shares the network and originality scans with the static audits; do not create a second provenance test elsewhere.

## 8. Owner sign-off and release gate

1. The owner (parent-maintainer) reviews the generated inventory, the license evidence, the source-retention check, and the provenance test result.
2. The owner records `signOff` in `assets-src/provenance.json` with name, date, and release version.
3. The release checklist in design §14.6 requires a green provenance test and a current sign-off. Any asset change invalidates the sign-off and requires a new one.
4. A release with a missing sign-off, a failed provenance test, an unlisted file, an unknown license, or an AI-generated shipped asset is blocked.

## 9. Related documents

- [Platform design](design.md) — §7 asset rule and §14.11 provenance gate.
- [Business rules](business-rules.md) — BR-23.
- [Test cases](test-cases.md) — TC-ASSET-01 and TC-ASSET-02.
- [Volcano Lab design](../../game/volcano/design.md) and [Teach Cog design](../../game/teach-cog/design.md) — game-specific art inventories.
- [First-run guide](../../../README.md) — contributor workflow.