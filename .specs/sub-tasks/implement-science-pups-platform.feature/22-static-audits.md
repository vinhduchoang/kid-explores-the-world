# Step 22: Static Audits (Architecture, Network, Per-Frame, Content, Pins, Build)

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 8
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `01-scaffold-toolchain`, `04-original-assets`, `05-content-validation`, `18-volcano-lab`, `19-teach-cog`, `20-test-bridge-fixtures`, `21-pwa-offline-updates`, `27-ci-pipeline`, `28-deploy-config-headers`, `29-release-version-smoke`, `30-ops-diagnostics-backup`
**Parallel with:** `23-e2e-platform-suite`, `24-e2e-kid-flows`, `25-e2e-operational-suite`
**Note:** Individual audit test files MUST be written in parallel by multiple agents; every audit is read-only over sources/build output, so they do not conflict. This step runs after the delivery configuration (27–30) because the deployment, CI, release-doc, and About/notices audits read the committed files. It MAY run in the same wave as the e2e suites: it builds into its own `dist-audit/` and never touches their `dist-2*` outputs.

**Goal:** Prove the invariants that cannot be observed through the UI: game import isolation, no hardcoded game list, zero network calls, no per-frame allocations, real-content integrity, original IP, centralized shared modules, pinned dependencies, a clean lazy-chunk production build, a deployable root-origin artifact with the committed headers/CI contract, current release/rollback documentation, provenance enforcement, and the two-scope documentation boundary (CK-2, CK-9, CK-10, CK-16, CK-26, CK-32, CK-33, CK-35, CK-36, CK-37, CK-40, CK-42, CK-43, CK-45..CK-49, CK-50..CK-52, CK-55).

> **Implementation notes (step 22):**
> - Game imports allow `phaser` (the mandated play-surface dependency; the contract itself stays Phaser-free) and the game's own folder + `src/platform/contract/*`. Tests and `__fixtures__` are excluded from the scan; the fixtures are audited separately.
> - The hub's former game-ID-keyed station-art map was replaced by an optional `GameManifest.stationArt` field (contract, Zod schema, both manifests, hub scene, design §4.3, and the compile-time contract-shape pin). The hub now falls back to the manifest icon, so adding a game folder needs no hub edit and the shell/hub/registry contain no game-ID catalogue.
> - The build-output audit builds with Vite's JS API and `manifest: true` only for the audit; it also sets `NODE_ENV=production` around the build because Workbox `generateSW` emits its raw runtime without the precache manifest under Vitest's `NODE_ENV=test`.
> - Design §14.5 gained the subpath-hosting bullet required by the deployment audit; the README lint row now matches the `--deny-warnings` gate; `.gitignore` ignores the whole `.specs/scratchpad/` so concurrent probe scripts cannot fail lint.

Implement these Vitest tests (all read-only over sources/build output; no product code changes except fixes they expose):

- `src/platform/architectureBoundary.test.ts`
  - `import.meta.glob('../../games/**/*.ts', { eager: true, query: '?raw', import: 'default' })` (include `_fixtures` only for their own checks).
  - For every real game file: every import must resolve inside `src/platform/contract/` or the same game folder. Reject React, Phaser, Zustand, idb-keyval, shell, hub, platform internals, and other games.
  - Scan `src/shell`, `src/hub`, `src/platform/registry` sources for static game imports or game-ID literals (`volcano`, `teach-cog`) used as a hand-maintained catalogue. Allow strings inside tests and the fixture manifest files only.
  - Assert no module outside `src/platform/registry/glob.ts` calls `import.meta.glob` over `games/*` (one discovery owner). Exclude `*.test.*`/`__fixtures__` files from this ownership scan so the audit does not match its own source.
- `src/platform/networkAudit.test.ts`
  - Scan all runtime sources (exclude tests, `e2e/`, configs) for `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `navigator.sendBeacon`, analytics SDK names, and remote `http(s)://` asset URLs.
  - Allow documentation URLs in comments only if the scan strips comments; keep the allowlist explicit and small.
  - Assert zero matches.
- `src/platform/playSurfaceAudit.test.ts`
  - Scan `src/games/**/scenes/*.ts` and `src/hub/ClubhouseScene.ts`.
  - Assert no `add.sprite`, `add.image`, `add.text`, or equivalent allocations inside `update(...)` method bodies.
  - Assert scene objects are created in `create()`/field initializers and only mutated in `update()`.
- `src/platform/contentLint.integration.test.ts`
  - Load the real Volcano and Teach Cog content modules + manifests (static imports are fine for this test).
  - Run `validateContent` over both: zero issues; each game 6-8 target words; union of target IDs ≥10 distinct; all lines bilingual; all word/line/target refs resolve; no duplicate word IDs.
  - Assert line IDs are unique within each game and step IDs are unique.
- `src/platform/content/assetProvenance.test.ts` (the same file created by step 04; extend it here, do not create a second provenance test elsewhere)
  - Every lexicon `image` is `/assets/words/<id>.svg`, exists, and has a manifest entry; the shipped word-image set equals the lexicon word-ID set.
  - Set equality with the JSON manifest (not a Markdown table), license allowlist, SHA-256, source retention, no remote runtime asset, no audio file, no AI origin, Kenney-filler-only, and character names Pip/Cog/Sprout.
  - **Add the franchise scan that step 04 explicitly deferred**: scan `ui-strings.ts`, both game manifests, and both games' content for `assets-src/franchise-terms.txt` terms, case-insensitively; zero matches. Step 04 covers asset filenames/SVG only.
  - `signOff` exists with a semver `releaseVersion`; the release-match assertion lives in step 29/26 where the artifact version is known.
- `src/platform/centralization.test.ts`
  - Assert exactly one registry module, one lexicon index, one `BilingualText` component; scan for duplicate word records or a second display/mother renderer.
  - Assert both games use `targetWordIds` and do not duplicate word entries.
  - Assert one backup format/validator (in `storage/backup.ts`), one provenance test, and one documentation-structure checker; a second copy fails.
- `src/platform/pinnedDependencies.test.ts`
  - Parse `package.json`: every dependency/devDependency is an exact version (no `^`, `~`, `*`, `latest`, or git URL), including `wrangler`.
  - Assert `package-lock.json` exists and its root package versions match.
  - Assert `engines.node`, `.nvmrc`, and `packageManager` are present and mutually consistent.
- `src/platform/buildOutput.test.ts` (the same file created by step 28; extend it here)
  - Use Vite's JS API (`build` from `vite`) in `beforeAll` with `mode: 'production'` and a **private `outDir: 'dist-audit'`** (cleaned before and after the test). Never read or write the shared `dist/`, because the E2E lanes and preview servers may hold it.
  - Read the Vite manifest (`dist-audit/.vite/manifest.json`) and assert: a separate lazy chunk exists for `volcano` and `teach-cog`; no eager game-scene import in the entry chunk graph; no chunk or precache entry matches `_fixtures` (the fixture folders exist because step 20 completed); the Workbox precache manifest (`dist-audit/sw.js`/`sw-precache`) includes both game chunks and the shell entry, using the final PWA config from step 21.
  - Assert the initial entry graph does not include game scene modules.
  - Keep the step-28 deployment assertions: `_headers` copied into the output, hashed `/assets/*`, manifest emitted with `/` start URL, no second origin, no subpath URL.
- `src/platform/deploymentConfig.test.ts` (authored by step 28; extend it here with cross-file assertions)
  - Re-run the assets-only Worker, SPA-fallback, `base: '/'`, and `_headers` rules.
  - Assert `README.md` and design §14.5 both state that preview and production are separate origins, that a preview must not be installed as the family app, and that a subpath deploy is unsupported.
  - Assert no source or config contains a hardcoded second production origin or `base` other than `/`.
- `src/platform/ciWorkflow.test.ts` (authored by step 27; extend it here with tree-level assertions)
  - Re-run the stage, artifact, deploy-condition, and secrets checks against the final tree.
  - Assert every command in the CI gate exists in `package.json` scripts, that `npm run test:e2e` is the same command the local full gate uses, and that no workflow file other than `ci.yml` deploys.
  - Assert the required checks documented in `README.md` match the workflow job names.
- `src/platform/documentationStructure.test.ts` (new; read-only pure checker + Node `fs`; no jsdom)
  - Four-artifact presence: `design.md`, `business-rules.md`, `use-cases.md`, and `test-cases.md` under both `docs/game/volcano/` and `docs/game/teach-cog/`.
  - Platform purity: platform docs contain no game-specific gameplay headings (stage flow, scoring, per-game word lists, game scenarios, game test definitions) and reference games only through the §10 catalogue/links.
  - ID uniqueness: platform `business-rules.md` defines BR-1..BR-24 with no gaps/duplicates; platform docs define no `BR-VOL-*`, `BR-COG-*`, `TC-GAM-*`, or `TC-MAN-03`; each game doc set defines its own IDs exactly once.
  - Link resolution: every relative Markdown link among platform docs (including `asset-provenance.md`), game docs, and `README.md` resolves.
  - Moved-ID traceability: `TC-GAM-01`/`TC-MAN-03` only in `docs/game/volcano/test-cases.md`, `TC-GAM-02` only in `docs/game/teach-cog/test-cases.md`, and the platform inventory links to both.
  - `.specs/` purity: no product design/business-rule/use-case/test-case document under `.specs/`; `CLAUDE.md` describes both doc scopes and the no-duplication rule.
  - Synthetic doc-map fixtures prove each violation path (missing artifact, reintroduced "Stage flow", duplicate ID, broken link, lost moved ID) fails the checker.

#### Expected Output

- `src/platform/architectureBoundary.test.ts`
- `src/platform/networkAudit.test.ts`
- `src/platform/playSurfaceAudit.test.ts`
- `src/platform/contentLint.integration.test.ts`
- `src/platform/content/assetProvenance.test.ts` (the step-04 file, extended)
- `src/platform/centralization.test.ts`
- `src/platform/pinnedDependencies.test.ts`
- `src/platform/buildOutput.test.ts` (the step-28 file, extended)
- `src/platform/deploymentConfig.test.ts` (the step-28 file, extended)
- `src/platform/ciWorkflow.test.ts` (the step-27 file, extended)
- `src/platform/documentationStructure.test.ts`

#### Success Criteria

- [X] Game sources import only contract types or their own files; no cross-game or shell imports
- [X] No shell/registry hardcoded game-ID catalogue exists
- [X] Only `registry/glob.ts` calls `import.meta.glob` over `games/*`
- [X] Runtime sources contain zero network calls or remote asset URLs
- [X] No `add.sprite`/`add.image` allocation inside any update loop
- [X] Real game content passes the full content lint; union of words is ≥10
- [X] Every asset is original/listed; no banned franchise term appears in assets, UI strings, manifests, or game content (the UI/manifest/content scan completes the step-04 asset-only scan)
- [X] One registry, one lexicon, one bilingual renderer; no duplicated word entries
- [X] All dependency versions are exact and the lockfile matches
- [X] The production build emits per-game lazy chunks, ships no fixture chunk, and the precache includes both games
- [X] The build-output audit builds into a private `dist-audit/` and leaves `dist/`/`dist-e2e/` untouched
- [X] The glob-ownership scan excludes test files and does not flag itself
- [X] The deploy config is root-origin only, `_headers` rules and CSP are present, and no second origin or subpath appears in the build
- [X] The CI audit sees every required stage, the artifact hand-off, the main-only deploy, and secrets-only credentials
- [X] The documentation audit proves four artifacts per game, platform purity, unique IDs, resolving links, moved-ID traceability, and no product docs in `.specs/`
- [X] Each synthetic violation fixture fails the checker
- [X] `npm test` passes with all audits green

#### Subtasks

- [X] Write the game import-boundary and no-hardcoded-catalogue audit
- [X] Write the zero-network source audit
- [X] Write the per-frame allocation audit for games and hub
- [X] Write the real-content lint integration test over both games
- [X] Finalize the asset provenance and banned-term test
- [X] Write the centralization/shared-module audit
- [X] Write the pinned-dependency audit
- [X] Extend the production build-output/lazy-chunk/precache audit (Vite JS API, private `dist-audit` outDir)
- [X] Extend the deployment-config audit with README/design preview-origin and no-subpath assertions
- [X] Extend the CI-workflow audit with package-script, single-deploy-workflow, and required-check assertions
- [X] Write `documentationStructure.test.ts` with the pure checker, real-tree assertions, and synthetic violation fixtures
- [X] Fix any violation the audits expose in the owning module
- [X] Run `npm run build`, `npm run typecheck`, and `npm test`

| Sub-task | Description | Agent | Can Parallel |
|----------|-------------|-------|--------------|
| Architecture audit | Game import boundary, no hardcoded catalogue, one glob owner | sdd:developer | Yes |
| Network audit | Zero fetch/XHR/WebSocket/beacon/remote URLs | sdd:developer | Yes |
| Play-surface audit | No per-frame sprite/image allocation | sdd:developer | Yes |
| Content lint | Real game content integrity, 6-8 words, union ≥10 | sdd:developer | Yes |
| Provenance | Asset inventory, banned terms, character names | sdd:developer | Yes |
| Centralization | One registry/lexicon/bilingual renderer | sdd:developer | Yes |
| Pins | Exact versions + lockfile match | sdd:developer | Yes |
| Build output | Lazy chunks, no fixtures, precache, `_headers`, no second origin | sdd:developer | After a build |
| Deploy config | Wrangler assets-only, SPA fallback, root base, headers/CSP | sdd:developer | Yes |
| CI workflow | Stages, artifact, main-only deploy, secrets, required checks | sdd:developer | Yes |
| Documentation structure | Four artifacts, platform purity, unique IDs, links, moved IDs, `.specs/` purity | sdd:developer | Yes |

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | `query: '?raw'` glob typing/support differs in Vitest | Medium | Medium | Fall back to `fs` reads of `src/games` in Node test environment; keep the audit semantics identical |
| Risk | Build-output test is slow or Windows path-sensitive | Medium | Medium | Use Vite's JS API with an absolute `root`; allow a longer test timeout; do not spawn shell commands |
| Risk | Comment URLs trip the network scan | Medium | High | Strip comments before scanning; explicit allowlist |
| Risk | Banned-term list is incomplete | Medium | Medium | Include all Paw Patrol character names and the franchise phrase; final review adds any missed term |
| Risk | Audits fail because of earlier-step shortcuts | High | Medium | This step is allowed to fix violations in their owning modules; keep fixes minimal and scoped |
| Risk | Fixtures matched by the boundary audit | Low | Medium | Exclude `_fixtures` from real-game assertions; test fixtures separately |
| Risk | Build-output audit races the E2E builds and reads a half-written `dist/` | High | High | Builds into its own `dist-audit/`; cleans before/after; never reads shared output |
| Risk | Fixture-exclusion or precache assertions run before fixtures/PWA config exist | High | Medium | 20/21 are explicit dependencies; this step runs after them |
| Risk | Glob-ownership scan matches its own test source | Medium | Medium | Exclude `*.test.*` and `__fixtures__` from the scan |
| Risk | Deploy/CI audits run before the delivery files exist | High | High | 27–30 are explicit dependencies; this step is Phase 8, after the Phase 7 delivery lane |
| Risk | Documentation audit duplicates the provenance or content-lint checks | Medium | Medium | It checks structure/purity/IDs/links only; provenance stays in the asset test, content in the content lint |
| Risk | Synthetic doc fixtures accidentally ship or are read as real docs | Medium | Low | Keep fixture maps in `src/platform/__fixtures__/docs/` (outside `docs/`) and pass them to the pure checker |