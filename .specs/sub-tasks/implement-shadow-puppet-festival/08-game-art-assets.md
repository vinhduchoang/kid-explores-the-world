# Step 08: Game Art Assets and Provenance (14 SVGs)

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 3
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** None
**Parallel with:** `07-stage-visuals`
**Note:** This step is the ONLY writer of `public/assets/games/shadow-puppet/` and `assets-src/provenance.json` in this phase (step 07 writes code only), so the provenance file cannot be edited concurrently. Ship SVGs and their provenance entries atomically: the provenance test enforces set equality between shipped files and the manifest, so SVGs without entries turn the suite red.

**Goal:** Create the 14 in-house game SVGs in the platform's established flat, rounded, kid-friendly style, and register every one in the provenance manifest.

Original characters and art only — no licensed IP (Paw Patrol or otherwise), no franchise terms in filenames or content (`assets-src/franchise-terms.txt` is scanned by the audit), no AI-generated shipped assets, no remote references inside SVGs, style-matched to `public/assets/games/volcano/*.svg` and `public/assets/games/teach-cog/*.svg`.

#### Expected Output

- `public/assets/games/shadow-puppet/icon.svg` — the station icon the hub draws
- `public/assets/games/shadow-puppet/stage-backdrop.svg` — the backstage set
- `public/assets/games/shadow-puppet/screen-side.svg` — paper screen, side profile (cutaway)
- `public/assets/games/shadow-puppet/screen-face.svg` — audience-facing paper screen (780–1280)
- `public/assets/games/shadow-puppet/lamp.svg` — the stage lamp (intentionally generic for #72/#73)
- `public/assets/games/shadow-puppet/puppet-moon.svg` — Mr. Moon puppet
- `public/assets/games/shadow-puppet/puppet-bird.svg` — Bé Sẻ bird puppet
- `public/assets/games/shadow-puppet/puppet-rabbit.svg` — Bé Thỏ rabbit puppet
- `public/assets/games/shadow-puppet/puppet-rack.svg` — the puppet rack
- `public/assets/games/shadow-puppet/co-den-worried.svg` — Cô Đèn worried portrait
- `public/assets/games/shadow-puppet/co-den-happy.svg` — Cô Đèn happy portrait
- `public/assets/games/shadow-puppet/lantern.svg` — decorative lantern
- `public/assets/games/shadow-puppet/bell.svg` — the show-start bell
- `public/assets/games/shadow-puppet/badge-shadow-maker.svg` — the Shadow Maker badge
- `assets-src/provenance.json` — 14 NEW entries following the exact existing game-art entry shape (`kind: 'art'`, icon as `'icon'`; `origin: 'in-house'`, `author: 'Science Pups project'`, `license: 'LicenseRef-Project-Authored'`, `sourceFile` = deployed path, `date: '2026-11-30'`, `modifications: []`, `attribution: 'none'`, `reviewedBy: 'Science Pups owner'`, `status: 'final'`)
- Checksums refreshed via `node scripts/refresh-provenance.mjs` (run AFTER adding the entries — the script never invents entries)

#### Success Criteria

- [X] Exactly the 14 named files exist; puppets read as flat silhouette-friendly figures at 140 design px; lamp (160) and screen art are generic (reusable for #72/#73)
- [X] No franchise terms in filenames or SVG content; no remote references; no AI-generated output shipped (HR-15)
- [X] `assets-src/provenance.json` lists all 14 with correct sha256 (set equality holds: `shipped == listed`)
- [X] `npx vitest run src/platform/content/assetProvenance.test.ts` passes; full `npm test` stays green; `npm run lint` green

#### Subtasks

- [X] Sketch the 14 SVGs following the existing in-house style (flat fills, rounded corners, thick friendly strokes where used, 1280×720-friendly coordinates)
- [X] Save all 14 to `public/assets/games/shadow-puppet/`
- [X] Add the 14 entries to `assets-src/provenance.json`
- [X] Run `node scripts/refresh-provenance.mjs` and confirm the refreshed count includes the new files
- [X] Run the provenance test and the franchise/originality audit section; fix any flags

#### Completion Notes

- Shipped the 14 SVGs and their 14 provenance entries atomically; the first refresh reported `Refreshed 14 checksum(s) across 71 entries`.
- Cross-step alignment: step 07 published `src/games/shadow-puppet/scenes/textures.ts` during this step with display sizes of its own. Phaser's SVG loader letterboxes an aspect mismatch (`preserveAspectRatio` meet), so four assets were re-authored to the consumer's exact aspect: `stage-backdrop` 780×720, `screen-side` 24×520, `screen-face` 500×520, `puppet-rack` 480×160. The other ten are exact-aspect or within 2% (portraits 256×320 vs 160×196; lantern 160×220 vs 96×128), where meet-scaling leaves no visible margin. A second refresh reported 4 checksums after these edits.
- `assets-src/README.md` was checked: its layout table does not enumerate game folders, so no pointer edit was needed.
- Moon puppet: the first sketch placed the face on the thin inner edge and a cheek dot poked outside the silhouette; the crescent band was thickened and the face moved onto it before registration.
- Verification: provenance audit 24/24 pass; full `npm test` 142 files / 1306 tests pass; `npm run lint` exits 0 (a transient failure originated in step 07's `scenes/textures.test.ts`, which that step fixed; no source file was touched here).

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | SVGs land without provenance entries → set-equality audit fails and blocks the phase | High | Med | SVGs + entries + refresh run are atomic in this step |
| Risk | Filename or content trips the franchise scan (audit lists offenders by path) | Med | Low | Re-read `assets-src/franchise-terms.txt` before naming; keep character designs original (Cô Đèn, Bé Thỏ, Bé Sẻ are the project's own) |
| Risk | Character-like SVGs (co-den-*) interact with the pinned Pip/Cog/Sprout character audit | Med | Low | Use `kind: 'art'` for all game art; the character audit pins hub character paths only — if a new flag appears, match the volcano precedent and re-run |
| Risk | Texture keys in step 07 use slightly different basenames than the files shipped here | Med | Low | The basenames above ARE the contract; step 07's spec table lists the same 13 scene keys (icon excluded) |
| Risk | `puppet-rack.svg` conflicts with depot/rack conventions of other games | Low | Low | Naming is per-game; precedent allows game-local art names |
| Risk | Concurrent sibling (step 07) is code-only, but the repo as a whole may be mid-edit while provenance tests run | Low | Med | This step's OWN provenance/originality test run is authoritative for assets; the full green gate lands at step 15 |

Also update the `assets-src/README.md` pointer if it enumerates game folders (check it; keep any list accurate). The owner sign-off itself is requested in step 16.