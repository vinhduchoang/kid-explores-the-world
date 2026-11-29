# Step 04: Original Assets and Provenance Inventory

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `01-scaffold-toolchain`
**Parallel with:** `02-contract-types-geometry`
**Note:** Individual asset groups (icons, hub, words, volcano, teach-cog) MUST be authored in parallel by multiple agents; the provenance inventory and its test run after all groups exist.

**Goal:** Deliver the complete original SVG art pack, PWA icons, and the machine-enforced asset provenance gate so the hub, both games, word cards, and install manifest have every asset they reference — with zero licensed IP, zero AI-generated shipped assets, zero audio files, zero external downloads, and a retained source for every shipped byte (BR-23; CK-26, CK-55; AD-21; design §7 and §14.11).

This step starts only after `01-scaffold-toolchain` because its provenance test runs on the Vitest harness created there. It does not import the lexicon (which is authored concurrently by `03-content-foundation`): the 12 word filenames are fixed in this step and asserted literally; the cross-check against the real lexicon is performed by step 22 when it extends this same provenance test.

Author original art in one consistent cut-paper style (flat shapes, thick friendly outlines, warm palette). Do not trace, copy, or name any licensed franchise character, asset, or lookalike. Characters are exactly Pip (geologist), Cog (inventor robot), and Sprout (biologist) — no other named characters.

Deliver:
- `public/icons/`: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png`. Author an SVG master (`icon.svg`) and rasterize the PNGs with a committed, reproducible script (for example a Node script using Playwright's Chromium screenshot at exact sizes, since `@playwright/test` is already a dev dependency). PNG files must be valid, non-empty, and exactly the declared sizes.
- `public/assets/hub/`: clubhouse room background, `pip.svg`, `cog.svg`, `sprout.svg`, `station-base.svg`, `station-volcano.svg`, `station-teach.svg`, `gear.svg`, `home.svg`, `speech-bubble.svg`, `ghost-hand.svg`, `garden.svg`, and three stickers (`sticker-star-1.svg`, `sticker-star-2.svg`, `sticker-star-3.svg`). Enabled-station glow/bounce is a Phaser tween, not a second asset.
- `public/assets/words/`: exactly the 12 lexicon images — `magma.svg`, `hot.svg`, `volcano.svg`, `lava.svg`, `boom.svg`, `rock.svg`, `robot.svg`, `learn.svg`, `shape.svg`, `sort.svg`, `color.svg`, `toy.svg`. Each is a simple, recognizable picture that does not depend on text.
- `public/assets/games/volcano/`: `icon.svg`, `volcano-cutaway.svg`, `magma-1.svg`/`magma-2.svg`/`magma-3.svg`, `stone-hot.svg`, `erupt-button.svg`, `smoke.svg`, `lava-flow.svg`, `water-drop.svg`, `rock.svg`, `flower.svg`.
- `public/assets/games/teach-cog/`: `icon.svg`, `cog-body.svg`, `bin-red.svg`, `bin-blue.svg`, `toy-circle-blue.svg`, `toy-circle-red.svg`, `toy-hexagon-blue.svg`, `toy-square-blue.svg`, `toy-star-red.svg`, `toy-triangle-red.svg`. This six-toy set is the authoritative inventory for step 19.
- `assets-src/provenance.json`: the machine source of truth for every shipped file, validated against the JSON Schema in `docs/features/science-pups-platform/asset-provenance.md` §5.1. Each `files[]` entry has `path`, `sha256` (64 lowercase hex, recomputed from the shipped bytes), `kind`, `origin` (`in-house | commission | cc0-pack`), `author`, `license` from the allowlist (`LicenseRef-Project-Authored`, `LicenseRef-Commission-Assignment`, `LicenseRef-Synthesized`, `CC0-1.0`), `sourceUrl` (CC0 only), `receiptRef` (commission only), `sourceFile`, `date`, `modifications`, `attribution`, `reviewedBy`, and `status`. Include top-level `audioRecipes: []` (step 12 adds recipe IDs later), `conceptReferences: []` (no AI-shipped asset; concept entries only if used), and a `signOff` block with the owner, date, and `0.0.0` pre-release version that step 29 updates for a release.
- `assets-src/franchise-terms.txt`: the banned-term source used by both the provenance and content scans (franchise name, character names, and lookalike markers).
- `assets-src/receipts/`: created only if a commission or CC0 license snapshot is needed; never under `public/`.
- Kenney CC0 assets are allowed only for generic UI/icon/shape filler or placeholders, never for Pip/Cog/Sprout or the visual identity; every such entry records the pack, exact source URL, retrieval date, and a license snapshot. No AI-generated shipped asset, and no audio file of any kind under `public/`.
- `docs/features/science-pups-platform/asset-provenance.md` is the policy/schema document and already exists; do not hand-maintain a second inventory table. The JSON is authoritative and the Markdown describes the rules.

Test `src/platform/content/assetProvenance.test.ts` (read-only; Node `fs` + `crypto`):
- Parse and schema-validate `assets-src/provenance.json`; reject unknown fields and any license outside the allowlist.
- Set equality: every file under `public/assets/**` and `public/icons/**` appears exactly once in `files[]`, and every listed path exists and is non-empty. No orphan and no missing entry.
- Recompute SHA-256 for every entry and fail on mismatch; require every `sourceFile` to exist and be retained outside the deployed set where it is not the shipped file.
- Assert every origin-conditional field: `sourceUrl` for CC0, `receiptRef` for commission, project-authored license for in-house.
- Reject an AI origin; require every `conceptReferences[]` entry to carry tool, terms URL, terms date, reviewer, and no file under `public/`.
- Reject any audio file extension under `public/` (`.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac`, `.opus`); every listed `audioRecipes[].id` must resolve to a source module once recipes exist (empty is valid here).
- Franchise scan (**assets only at this step**): read `assets-src/franchise-terms.txt`, then scan asset filenames and SVG text/attributes under `public/assets/**` and `public/icons/**` case-insensitively; zero matches. Character files are exactly `pip`, `cog`, `sprout`. UI strings, game manifests/content, and the lexicon image-set cross-check are **explicitly deferred to step 22**, because `ui-strings.ts` (step 03) and the real game folders (steps 18–19) do not exist yet; do not import or scan them here.
- Reject Kenney entries whose `kind` is a character or whose path names Pip/Cog/Sprout; assert `status` is `final | placeholder` and every entry has a `reviewedBy`.
- Icon files are valid PNGs at the declared dimensions (parse the IHDR header).
- A missing or structurally invalid `signOff` fails; step 29 asserts the sign-off version matches the release version.

#### Expected Output

- `public/icons/` (SVG master + 4 PNG renditions + generation script)
- `public/assets/hub/` (room, 3 pups, stations, controls, stickers)
- `public/assets/words/` (12 original word images)
- `public/assets/games/volcano/` and `public/assets/games/teach-cog/` (scene art)
- `assets-src/provenance.json` (schema-valid, checksummed, signed off at `0.0.0`)
- `assets-src/franchise-terms.txt`
- `src/platform/content/assetProvenance.test.ts`

#### Success Criteria

- [X] Every art file is original, in one cut-paper style, and uses no licensed character, name, or lookalike
- [X] All 12 word image files exist with the fixed lexicon ID names and match the conventional path `/assets/words/<id>.svg` (asserted literally; lexicon cross-check happens in step 22)
- [X] PWA icons exist as valid 192/512/512-maskable/180 PNGs and are listed in the manifest
- [X] `assets-src/provenance.json` validates against the §5.1 schema and lists every bundled file exactly once with origin, author, license, date, checksum, retained source, and reviewer
- [X] Every SHA-256 matches the shipped bytes; a mutated file fails the test
- [X] No AI-generated shipped asset, no remote runtime asset, no audio file, and no licensed franchise term in asset filenames or SVG content (UI-string, game-manifest/content, and lexicon cross-scans are added in step 22)
- [X] Any Kenney CC0 entry is generic filler only and never a character; source URL, date, and license snapshot are recorded
- [X] Every `sourceFile` is retained; a missing source fails the test
- [X] The provenance test passes and the banned-term scan finds zero matches

#### Subtasks

- [X] Author the SVG icon master and generate the four PNG renditions with a committed script
- [X] Author the hub art pack in `public/assets/hub/`
- [X] Author the 12 word images in `public/assets/words/` using the lexicon ID names
- [X] Author the Volcano Lab art pack in `public/assets/games/volcano/`
- [X] Author the Teach Cog art pack in `public/assets/games/teach-cog/`
- [X] Write `assets-src/provenance.json` with one entry per shipped file, computed SHA-256, retained source, reviewer, and the `0.0.0` sign-off
- [X] Write `assets-src/franchise-terms.txt`
- [X] Write `src/platform/content/assetProvenance.test.ts` (schema, set equality, checksums, license allowlist, origin fields, AI/audio/remote exclusion, source retention, asset-only franchise scan, character names, PNG headers, sign-off; UI/manifest/lexicon scans deferred to step 22)
- [X] Prove the test fails on a mutated file, an unknown license, a missing source, and an unlisted file; restore
- [X] Run `npm test src/platform/content/assetProvenance.test.ts`

| Sub-task | Description | Agent | Can Parallel |
|----------|-------------|-------|--------------|
| Icons | SVG master + 192/512/maskable/apple PNG renditions | sdd:developer | Yes |
| Hub art | Room, pups, stations, gear/home/bubble/ghost/garden, stickers | sdd:developer | Yes |
| Word art | 12 word images matching lexicon IDs | sdd:developer | Yes |
| Volcano art | Cutaway, magma states, stones, eruption/water/rock/flower | sdd:developer | Yes |
| Teach Cog art | Cog, bins, shape/color toys | sdd:developer | Yes |
| Provenance | Inventory doc + `assetProvenance.test.ts` | sdd:developer | After art groups |

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | No image editor/rasterizer assumed for PNG icons | Medium | Medium | Generate PNGs with a committed Node + Playwright Chromium screenshot script; SVG masters remain the source |
| Risk | Art filenames drift from lexicon IDs or component paths | High | Medium | The 12 word IDs are fixed in this file; hub/game paths are fixed in steps 15/18/19; provenance test asserts inventory |
| Risk | Accidental licensed lookalike | High | Medium | Characters are Pip/Cog/Sprout only; banned-term scan; final review checks visual similarity |
| Risk | Asset pack is large and slows precache | Medium | Low | Flat SVGs and 4 small PNGs; Workbox 6 MiB limit; the 3 s cold-start test measures the preview build |
| Risk | PWA installability rejects SVG-only icons | High | Low | Ship real PNG renditions at exact sizes; installability test in step 21 |
| Risk | Provenance test is written before the Vitest harness exists | High | Low | Step starts after `01-scaffold-toolchain`; `npm test src/platform/content/assetProvenance.test.ts` uses only the harness and Node `fs`, no product module |
| Risk | Test imports the lexicon/UI strings/game manifests that later steps still author (03, 18, 19) | High | High | This step scans assets only; assert the 12 fixed filenames literally; step 22 adds the lexicon image-set, UI-string, manifest, and game-content scans |
| Risk | A reviewer reads the step-04 franchise criterion as covering UI/manifest text and blocks the phase | Medium | Medium | The success criterion is explicitly asset-only; step 22's provenance bullet states which scans it adds |
| Risk | Checksums go stale after any art edit | High | High | Recompute the manifest in the same change as the art; the test fails closed; add a small `assets-src` note documenting the refresh command |
| Risk | A CC0 pack entry cannot be verified (source page or license snapshot missing) | High | Medium | Prefer in-house art; record the exact pack page, retrieval date, and a local license snapshot before listing |
| Risk | Sign-off at `0.0.0` is mistaken for a release approval | Medium | Medium | The release step 29 requires a current sign-off matching the release version; the test rejects a missing block, the release checklist rejects a stale one |
| Risk | The provenance test duplicates the network/architecture scans | Low | Medium | One provenance file only; the shared scans are imported helpers, not a second test |

#### Implementation Notes

- The step text fixes every hub filename except the room background; it ships as `public/assets/hub/clubhouse-room.svg`.
- `public/icons/icon.svg` is published from the retained master `assets-src/icons/icon.svg`. The PNG renditions name that master as their `sourceFile`, so source retention checks for sources outside `public/` only when the source differs from the shipped file.
- Maintenance commands live in `assets-src/README.md`: `node scripts/generate-icons.mjs` re-rasterizes the icons, and `node scripts/refresh-provenance.mjs` recomputes checksums after any asset edit.
- The gate is split into `src/test/assetProvenanceSchema.ts` (Zod transcription of §5.1), `assetProvenancePolicy.ts` (per-origin, pack, concept, character, and sign-off rules), `assetProvenanceChecks.ts` (filesystem, checksum, and scan helpers), and `assetProvenanceFixtures.ts` (synthetic cases). `src/platform/content/assetProvenance.test.ts` remains the single provenance gate for step 22 to extend.
- Scope kept to step 04: the lexicon image-set equality, UI-string scan, and game manifest/content scans are deferred to step 22; this test asserts the 12 fixed word filenames literally and scans assets only.
- Failure proof performed and restored: appending a byte to `pip.svg`, setting an unknown license, pointing `sourceFile` at a missing file, and creating an unlisted `public/assets/words/extra.svg` each turned the gate red; the restored tree is green. The committed synthetic cases also prove duplicate/ghost/empty set-equality, mutated checksum, missing/undeployed source, per-origin field, AI origin, character-kind, CC0-character, audio file, remote SVG reference, and invalid sign-off failures.
- The four PNG renditions are listed by the scaffold's VitePWA manifest; the built `dist/manifest.webmanifest` was checked and contains all four at the declared sizes.
- Phase 1 review iteration 2 disposition: the flagged toy-filename deviation was not present in the delivered set — the six shipped toys are exactly the filenames above (red: `toy-circle-red`, `toy-star-red`, `toy-triangle-red`; blue: `toy-circle-blue`, `toy-square-blue`, `toy-hexagon-blue`; five shapes). The set is accepted as-is because the 3-red/3-blue split supports color sorting and the five shapes support shape sorting, satisfying BR-COG-2's "4–6 shape/color toys"; no assets were regenerated and the provenance/test record is unchanged.