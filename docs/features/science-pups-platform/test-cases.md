# Science Pups — Test Cases

Maps to platform business rules: [`business-rules.md`](business-rules.md) and platform use cases: [`use-cases.md`](use-cases.md). Game-specific cases live with each game: [Volcano Lab](../../game/volcano/test-cases.md) and [Teach Cog](../../game/teach-cog/test-cases.md) for the v1 launch pair, and [Shadow Puppet Festival](../../game/shadow-puppet/test-cases.md) and [Volcano Rescue](../../game/volcano-rescue/test-cases.md) for the post-v1 Story Adventures.

## Unit tests (Vitest)

| ID | Area | Scenario | Expected | Ref |
|----|------|----------|----------|-----|
| TC-EXT-01 | Registry | A valid game folder is auto-discovered | Its manifest appears in the catalogue | BR-1 |
| TC-EXT-02 | Registry | A manifest fails Zod validation | Game is quarantined, logged, and excluded | BR-3 |
| TC-EXT-03 | Registry | A game is disabled | It is filtered out of the hub catalogue | BR-4 |
| TC-EXT-04 | Storage | A game writes and reads its state | Only its own `game:<id>:*` namespace is touched | BR-17 |
| TC-EXT-05 | Storage | A game is disabled then re-enabled | Saved data is unchanged | BR-4 |
| TC-GUI-01 | Guide | A line has no explicit `helper` text | Helper sentence is generated from mother text + key words | BR-11 |
| TC-GUI-02 | Guide | The kid is idle for 6 s, then 12 s | Shorter repeat + pulse, then ghost-hand demo | BR-8 |
| TC-GUI-03 | Guide | A critical step is idle past the demo | Step waits rather than auto-advancing | BR-7, BR-8 |
| TC-WRD-01 | Word bank | Heard, tapped, and found events occur | Each exposure type is recorded | BR-13 |
| TC-WRD-02 | Word bank | A word ID appears in two games | The same entry is reused, exposures accumulate | BR-13 |
| TC-LAN-01 | Language | Render a bilingual pair | Display language large, mother language smaller underneath | BR-10 |
| TC-LAN-02 | Language | `helper` is omitted and key words exist | Generated sentence keeps mother text and embeds display words | BR-11 |
| TC-CNT-01 | Content lint | Scan all game lines | Every line has non-empty display and mother text | BR-14 |
| TC-CNT-02 | Content lint | Scan all word references | Every ID resolves; no duplicate word IDs | BR-13, BR-14 |
| TC-CNT-03 | Content lint | Scan all guide steps | Every step references a real line and target | BR-14 |
| TC-PER-01 | Persistence | Boot with empty storage | Defaults are created with `seeded: false` and `enabledGameIds: []`; boot seeds all valid game IDs once and writes `seeded: true` | BR-19 |
| TC-PER-02 | Persistence | Migrate an older schema version and boot a stored all-disabled profile | Stars, enabled games, and word bank survive; a v0 profile migrates with `seeded: true`, and `enabledGameIds: []` with `seeded: true` is never reseeded | BR-19 |
| TC-RES-01 | Resilience | IndexedDB open fails | App runs in memory and flags the warning | BR-16 |
| TC-RES-02 | Resilience | Speech synthesis has no voice for a language | Narration degrades; both texts remain visible | BR-12 |

## End-to-end tests (Playwright)

| ID | Area | Scenario | Expected | Ref |
|----|------|----------|----------|-----|
| TC-EXT-06 | Extensions | Parent disables Volcano Lab | Station disappears; Teach Cog still plays; re-enable restores stars | BR-4, BR-5 |
| TC-EXT-07 | Extensions | A deliberately broken extension is tapped | "Game is napping" screen; home returns; hub unaffected | BR-3 |
| TC-UI-01 | Rendering | Open a play surface at 16:9 and 4:3 | The canvas backing store is `surfaceRenderSize(1280, 720)` = 2560×1440 while the CSS box keeps the stage's aspect ratio | Design §5, §11 |
| TC-UI-02 | Hub | Enable 1–3 games whose manifests declare distinct hosts | Each station sits directly above its host pup; a missing host, a duplicate host, or 4–6 enabled games falls back to the even station row | Design §5 |
| TC-UI-04 | Hub | Press a station at its bottom-right quadrant (80% right, 80% down) | The matching game screen mounts | BR-6 |
| TC-PAR-01 | Parent gate | Gear press under 3 s, wrong PIN, direct URL, or browser back | Parent area stays closed; a reload returns to the splash screen | BR-15 |
| TC-PAR-02 | Parent gate | 3 s hold + correct PIN | Parent area opens | BR-15 |
| TC-PAR-03 | Settings | Language dropdowns change | All screens re-render with the new pair | BR-10 |
| TC-PER-03 | Persistence | Earn a volcano star, reload | Star is still shown | BR-19 |
| TC-RES-03 | Offline | Install online, then go offline and launch | Shell, hub, and the enabled games load | BR-18 |
| TC-RES-04 | Offline | A PWA update becomes available mid-play | Update waits for parent confirmation | BR-18 |

Game-specific end-to-end cases live with each game: [Volcano Lab](../../game/volcano/test-cases.md), [Teach Cog](../../game/teach-cog/test-cases.md), [Shadow Puppet Festival](../../game/shadow-puppet/test-cases.md), and [Volcano Rescue](../../game/volcano-rescue/test-cases.md).

## Manual checks

| ID | Area | Check | Expected | Ref |
|----|------|-------|----------|-----|
| TC-MAN-01 | Kid usability | 4-year-old plays both launch games unaided | No dead ends; 96 px targets; landscape and portrait work | BR-6, BR-7 |
| TC-MAN-02 | Audio/voice | iOS Safari and Android Chrome | Vietnamese and English voices behave or degrade gracefully | BR-12 |
| TC-MAN-04 | Parent flow | First-run PIN setup and recovery | First run sets and confirms the PIN; recovery is clear-site-data with a data-loss warning and there is no reset screen; the kid cannot bypass the gate | BR-15, BR-24 |

## Deployment, release, and operations

### CI and static audits

| ID | Area | Scenario | Expected | Ref |
|----|------|----------|----------|-----|
| TC-DEP-02 | Deployment | Inspect the production build and its URLs | `base: '/'`; asset URLs, `start_url`, and service-worker scope resolve from `/`; a subpath deploy fails smoke | BR-21 |
| TC-ASSET-01 | Asset provenance | Compare the manifest with `public/assets/**` and `public/icons/**` | Set equality; required fields; license allowlist; SHA-256 matches; every source file retained | BR-23 |
| TC-ASSET-02 | Asset provenance | Scan shipped assets, sources, and the lexicon | No AI, orphan, remote, or audio files; recipe IDs resolve; word images resolve; no franchise terms | BR-23 |

### End-to-end tests (Playwright)

| ID | Area | Scenario | Expected | Ref |
|----|------|----------|----------|-----|
| TC-OPS-01 | Backup/restore | Export a backup, clear site data, import the file | Stars, word bank, enabled games, and settings restored; a new PIN is required; a newer-schema file is rejected without overwrite | BR-24 |
| TC-OPS-03 | Diagnostics | Open parent area diagnostics | App version, git SHA, build time, schema version, storage kind, voice status, and last error are shown; no network request | BR-24 |
| TC-REL-01 | Release | Read the build stamp in the parent area | Version, SHA, build time, and schema version match the deployed artifact | BR-22 |

### Post-deploy and manual checks

| ID | Area | Scenario | Expected | Ref |
|----|------|----------|----------|-----|
| TC-DEP-01 | Headers and caching | `curl -I` `/sw.js`, `/index.html`, a hashed asset, and `/manifest.webmanifest` on production | SW and index no-cache; hashed asset immutable; manifest MIME correct; `nosniff` present; HTTPS only | BR-21 |
| TC-DEP-03 | Origin isolation | Open preview and production in separate browser profiles; do not install the preview | Separate origins, service workers, and IndexedDB; preview data never appears in production | BR-21 |
| TC-REL-02 | Release smoke | Run the post-deploy checklist on the production URL | Load, SW scope `/`, offline reload, install, PIN, both launch games, and parent-confirmed update all pass | BR-22 |
| TC-REL-03 | Rollback | Deploy older code over data written by a newer schema | No migration, overwrite, or deletion; parent-visible newer-schema warning; recovery by newer build or JSON backup | BR-22 |
| TC-OPS-02 | Storage durability | Deny persistence and simulate quota pressure | Parent warning shown; play continues; backup path explained | BR-24 |

Volcano Lab's eruption tone check lives in [Volcano Lab test cases](../../game/volcano/test-cases.md).