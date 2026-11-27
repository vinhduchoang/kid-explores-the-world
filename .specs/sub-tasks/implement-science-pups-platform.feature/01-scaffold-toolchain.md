# Step 01: Scaffold Toolchain

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** None
**Parallel with:** `06-design-contract-docs`
**Note:** None

**Goal:** Establish a buildable Vite 8 + React 19 + TypeScript 7 project with exact pinned dependencies, a reproducible Node/npm pin, the build-stamp `define` seam, all required scripts, and working Vitest/Playwright/PWA configuration so every later step starts from a green, reproducible baseline that CI can reproduce on a clean runner.

Create the project from the `create-vite` react-ts template (preserve `docs/`), then pin every dependency to the versions verified in `.claude/skills/vite-phaser-minigame-platform/SKILL.md`: react/react-dom 19.3.1, typescript 7.0.2, vite 8.4.0, @vitejs/plugin-react 6.3.0, phaser 3.90.0, zustand 5.1.0, zod 4.6.7, idb-keyval 6.3.0, vite-plugin-pwa 2.0.0, workbox-window 7.4.1, vitest 5.1.2, jsdom 31.0.1, @testing-library/react 16.3.3, @testing-library/dom 10.4.2, @testing-library/jest-dom 8.0.0, @testing-library/user-event 14.6.13, @playwright/test 1.65.1, fake-indexeddb 6.2.8, oxlint 1.95.0, @types/react 19.3.3, @types/react-dom 19.3.0, @types/node 26.6.11. Use `--save-exact` and commit the generated lockfile.

Scripts must be exactly: `dev` = `vite`, `build` = `tsc --noEmit && vite build`, `build:e2e` = `vite build --mode e2e --outDir dist-e2e` (with `.env.e2e` defining `VITE_E2E=1` so it works on Windows cmd and POSIX shells), `preview` = `vite preview`, `typecheck` = `tsc --noEmit`, `lint` = `oxlint`, `test` = `vitest run`, `test:e2e` = `playwright test`.

Pin the toolchain itself, not only the dependencies:
- Add `.nvmrc` with `22.22.2` (the version CI reads through `node-version-file`).
- Add `packageManager` with the exact npm version used to generate the lockfile, and keep `engines.node` at the supported range (>=22.22.2 <23, >=24.15 <25, or >=26; Node 25 unsupported).
- Add `scripts/check-node.mjs`, invoked from a `preinstall` script, that fails with a clear message when the running Node version is outside `engines` (especially Node 25), so a wrong toolchain never produces a misleading install.
- `.gitignore` must cover `node_modules`, `dist`, `dist-*` (including `dist-audit` and per-lane outputs), `coverage`, `test-results`, `playwright-report`, `.env.local`, `.env.*.local`, and `.idea/` (the repository already contains a JetBrains folder).

Add the build-stamp `define` seam now, because later steps consume it without editing the toolchain again:
- `src/platform/build/buildStamp.ts` exports the `BuildStamp` type (`appVersion`, `gitSha`, `buildTime`, `schemaVersion`, `environment: 'development' | 'e2e' | 'preview' | 'production'`) and a `readBuildStamp()` that reads injected constants only (no runtime import of `package.json`, no network).
- `vite.config.ts` defines `__APP_VERSION__` (from `package.json`), `__GIT_SHA__` (CI `GIT_SHA` or `git rev-parse --short HEAD`, with a documented `'unknown'` fallback), `__BUILD_TIME__` (UTC ISO 8601), `__SCHEMA_VERSION__` (the platform storage schema constant, initially `1`), and `__BUILD_ENV__` (mode-derived). Declare the constants in `src/vite-env.d.ts`.
- Step 29 completes the production placeholder rejection, About display, and release runbook; this step only wires the values so no later step has to touch `vite.config.ts` for stamping.

Production and E2E builds MUST use separate output directories (`dist` and `dist-e2e`) so the two Playwright web servers never race writing the same files.

Configure:
- `tsconfig.json`: TypeScript 7 defaults plus `types: ["vite/client", "vite-plugin-pwa/client"]`, `moduleResolution: "bundler"`, `erasableSyntaxOnly` respected (no enums/namespaces), `jsx: "react-jsx"`.
- `vite.config.ts`: React plugin; `base: '/'`; VitePWA with `registerType: 'prompt'`, manifest `start_url`/`scope` `/`, `display: 'standalone'`, `orientation: 'any'`, 192/512/maskable/apple icons at `/icons/...`, Workbox `globPatterns` covering `js/css/html/svg/png/webp/mp3/ogg/wav/json/webmanifest`, `maximumFileSizeToCacheInBytes: 6 * 1024 * 1024`, `cleanupOutdatedCaches: true`, `navigateFallback: 'index.html'`, `skipWaiting: false`, `clientsClaim: false`.
- `vitest.config.ts`: jsdom, `globals: true`, setup `src/test/setup.ts`, include `src/**/*.{test,spec}.{ts,tsx}`, exclude `e2e/**`, `node_modules/**`, `dist/**`.
- `src/test/setup.ts`: import `@testing-library/jest-dom/vitest` and `fake-indexeddb/auto`; expose Node `webcrypto` as `globalThis.crypto` when jsdom lacks `crypto.subtle`; reset `indexedDB = new IDBFactory()` between tests.
- `playwright.config.ts`: Chromium only; `testDir` `e2e`; `serviceWorkers: 'allow'`.
  - Ports and output directories come from env with defaults: `PW_PROD_PORT` (4173), `PW_E2E_PORT` (4174), `PW_DIST_PROD` (`dist`), `PW_DIST_E2E` (`dist-e2e`).
  - Two web servers: production `npm run build -- --outDir <PW_DIST_PROD> && npm run preview -- --port <PW_PROD_PORT> --outDir <PW_DIST_PROD>`; E2E `npm run build:e2e -- --outDir <PW_DIST_E2E> && npm run preview -- --port <PW_E2E_PORT> --outDir <PW_DIST_E2E>`.
  - Exactly four projects, each with an explicit `testMatch` and viewport so bridge-dependent specs never run against the production server:
    - `prod-16x9` (1280×720, baseURL 4173): `offline.spec.ts`, `network.spec.ts`, `performance.spec.ts`, `deployment.spec.ts`.
    - `prod-4x3` (1024×768, baseURL 4173): the same four production specs.
    - `e2e-16x9` (1280×720, baseURL 4174): `parentGate.spec.ts`, `extensions.spec.ts`, `persistence.spec.ts`, `pwaUpdate.spec.ts`, `volcano.spec.ts`, `teachCog.spec.ts`, `usability.spec.ts`, `failure.spec.ts`, `hub.spec.ts`, `language.spec.ts`, `backupRestore.spec.ts`, `aboutDiagnostics.spec.ts`.
    - `e2e-4x3` (1024×768, baseURL 4174): the same e2e specs.
  - The env overrides let multiple agents run disjoint subsets concurrently (Phase 8 assigns each e2e lane its own ports and output dirs) while `npm run test:e2e` uses the defaults.
- `index.html`: root div, viewport meta, theme color, no remote fonts.
- `src/main.tsx`: minimal React root importing `./styles/global.css`; `src/vite-env.d.ts` references Vite + PWA client types and declares the five build-stamp constants.
- `src/styles/global.css`: minimal reset and letterbox body background (tokens are added in step 03).
- `.gitignore`: add `node_modules`, `dist`, `dist-*` (covers `dist-e2e`, `dist-audit`, and per-lane audit dirs), `coverage`, `test-results`, `playwright-report`, `.env.local`, `.env.*.local`, `.idea/`.

Add two smoke tests:
1. `src/test/harness.smoke.test.ts` proves the harness runs in jsdom with fake-indexeddb (open the database `science-pups` and read back a value).
2. `src/test/toolchain.test.ts` proves the reproducibility seam: `.nvmrc` matches the `engines.node` lower bound, `packageManager` is an exact `npm@x.y.z`, `check-node.mjs` accepts the declared range and rejects Node 25, every `vite.config.ts` define key exists, and `readBuildStamp()` returns the five fields with an environment from the allowed union. Do not add product behavior in this step.

#### Expected Output

- `package.json`, `package-lock.json` (generated, exact pins, `packageManager`, `engines`)
- `.nvmrc`, `scripts/check-node.mjs`
- `tsconfig.json`, `vite.config.ts` (with build-stamp defines), `vitest.config.ts`, `playwright.config.ts`, `.env.e2e`
- `src/platform/build/buildStamp.ts`
- `index.html`, `src/main.tsx`, `src/vite-env.d.ts`, `src/test/setup.ts`, `src/styles/global.css`
- `.gitignore` update (including `.idea/`)
- `src/test/harness.smoke.test.ts`, `src/test/toolchain.test.ts`

#### Success Criteria

- [ ] `npm ci` (or a clean `npm install`) resolves from the lockfile with no floating ranges
- [ ] `npm run typecheck` passes
- [ ] `npm run build` succeeds and emits `dist/`
- [ ] `npm run lint` succeeds
- [ ] `npm test` passes with the harness smoke test green
- [ ] `npx playwright test --list` runs without config errors, and the four projects define disjoint `testMatch` sets (production specs only in `prod-*`, bridge specs only in `e2e-*`)
- [ ] `npm run build` writes `dist/` and `npm run build:e2e` writes `dist-e2e/`; the two web servers cannot overwrite each other
- [ ] `PW_PROD_PORT`, `PW_E2E_PORT`, `PW_DIST_PROD`, `PW_DIST_E2E` overrides change the server ports and output directories without editing the config
- [ ] VitePWA config uses prompt mode and precaches a raised 6 MiB limit
- [ ] Node version is checked (>=22.22.2 <23 or >=24.15 <25; Node 25 unsupported by jsdom 31/Vitest 5) and documented in `package.json` `engines`, `.nvmrc`, and `packageManager`
- [ ] `scripts/check-node.mjs` fails Node 25 and accepts the declared range; the `preinstall` hook invokes it
- [ ] All five build-stamp constants are defined and typed, and `readBuildStamp()` returns app version, git SHA, UTC build time, schema version, and environment
- [ ] `.gitignore` covers `.idea/`, `dist-audit`, and local env files
- [ ] `src/test/toolchain.test.ts` passes

#### Subtasks

- [ ] Scaffold the Vite react-ts project and pin all dependencies in `package.json` with `--save-exact`; generate `package-lock.json`
- [ ] Add scripts, `.env.e2e`, `packageManager`, `engines`, and the `preinstall` Node check in `package.json`; add `.nvmrc` and `scripts/check-node.mjs`
- [ ] Write `tsconfig.json` with strict TS 7 settings, explicit `types`, and bundler resolution
- [ ] Write `vite.config.ts` with React, VitePWA prompt/precache/install configuration, and the five build-stamp defines
- [ ] Write `src/platform/build/buildStamp.ts` and declare the injected constants in `src/vite-env.d.ts`
- [ ] Write `vitest.config.ts` and `src/test/setup.ts` (jest-dom, fake-indexeddb, webcrypto, IDB reset)
- [ ] Write `playwright.config.ts` with both web servers, env-overridable ports/outDirs, four projects with explicit `testMatch`, and 16:9/4:3 viewports
- [ ] Write `index.html`, `src/main.tsx`, and the minimal `src/styles/global.css`
- [ ] Update `.gitignore` (including `.idea/`) and the package metadata
- [ ] Write `src/test/harness.smoke.test.ts` and `src/test/toolchain.test.ts`
- [ ] Run `npm run typecheck`, `npm run build`, `npm run build:e2e`, `npm run lint`, `npm test`, and `npx playwright test --list`; verify per-project routing, the two output directories, and the emitted build stamp

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | `npm install` needs registry access and Playwright browser download | High | Low | Run install once in this step; `npx playwright install chromium`; commit the lockfile |
| Risk | Windows npm scripts cannot use inline `VITE_E2E=1` | High | High | Use `vite build --mode e2e` + `.env.e2e`; keep the `build:e2e` script name |
| Risk | TypeScript 7 is incompatible with typescript-eslint | High | Medium | Use oxlint only; no ESLint/tsconfig-eslint setup |
| Risk | Vite 8 removed `manualChunks` object form and renamed `rollupOptions` | Medium | Medium | Use `build.rolldownOptions` only when needed; rely on dynamic imports for per-game chunks |
| Risk | PWA icon files do not exist yet (step 04 authors them) | Low | High | Manifest references are static; build does not require files; step 04 provides them before PWA verification |
| Risk | jsdom has no `crypto.subtle` | Medium | High | Inject Node `webcrypto` in `src/test/setup.ts` |
| Risk | Node 25 runtime is outside Vitest 5/jsdom 31 ranges | High | Low | Current environment is v22.22.2; declare `engines`, `.nvmrc`, `packageManager`, and a `preinstall` check |
| Risk | CI uses a different Node/npm than local, producing a different lockfile tree | High | Medium | `.nvmrc` is the CI source; `packageManager` pins npm; `ciWorkflow.test.ts` (step 27) asserts `node-version-file` |
| Risk | The git SHA or build time is missing in a local or CI build | Medium | Medium | CI injects `GIT_SHA`; Vite falls back to `git rev-parse`; step 29 rejects `unknown` only in production |
| Risk | A build-stamp define is renamed later and step 29 breaks | Medium | Low | All five constants are declared in `vite-env.d.ts` and covered by `toolchain.test.ts` |
| Risk | Both Playwright web servers build into the same `dist/` and corrupt each other | High | High | Production builds to `dist/`, E2E to `dist-e2e`; `build:e2e` passes `--outDir`; never share an output dir |
| Risk | Bridge-driven specs run against the production build and fail on missing `window.__sciencePups` | High | High | Four projects with explicit `testMatch`; bridge specs only in `e2e-*` projects |
| Risk | Concurrent Phase 8 e2e lanes collide on ports 4173/4174 | High | Medium | `PW_PROD_PORT`/`PW_E2E_PORT`/output-dir env overrides; steps 23-25 are assigned disjoint values |