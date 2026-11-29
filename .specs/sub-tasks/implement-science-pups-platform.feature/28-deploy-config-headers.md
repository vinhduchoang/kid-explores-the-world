# Step 28: Deploy Configuration and Headers

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 7
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `01-scaffold-toolchain`, `21-pwa-offline-updates`
**Parallel with:** `27-ci-pipeline`
**Note:** None

**Goal:** Commit the host configuration that makes the production artifact deployable at a fixed HTTPS root origin — an assets-only Cloudflare Worker with SPA fallback and a `_headers` policy that keeps the service worker and entry fresh, hashed assets immutable, the manifest installable, and every response nosniff — with automated configuration and build-output audits (BR-21; CK-50, CK-52; AD-17; design §14.2–§14.5).

Implement:

1. **`wrangler.jsonc`** — Worker `name`, `compatibility_date`, `assets.directory: "./dist"`, `not_found_handling: "single-page-application"`, and no `main`, bindings, routes, or server code. The file must be parseable after comment stripping by the audit (no trailing commas).
2. **`public/_headers`** — exact rules:
   - `/sw.js`, `/workbox-*`, `/index.html`, `/` → `Cache-Control: no-cache`
   - `/assets/*` → `Cache-Control: public, max-age=31536000, immutable`
   - `/manifest.webmanifest` → `Content-Type: application/manifest+json` and `Cache-Control: no-cache`
   - `/*` → `X-Content-Type-Options: nosniff`
   - CSP baseline from design §14.4 (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`). Record the verified policy as the final value; if Phaser or Workbox needs an allowance, update design §14.4 and this file in the same change.
3. **Root-origin enforcement** — confirm `vite.config.ts` keeps `base: '/'` and the PWA manifest keeps `start_url`/`scope` `/`; the audit fails any subpath base or scope.
4. **Preview/production separation** — document in `README.md` (short subsection under Deploy) that preview URLs are separate origins with their own IndexedDB/service worker, must not be installed as the family app, and that promotion is PR preview → smoke → merge → production → post-deploy smoke (design §14.5).
5. **Hosting decision record** — verify design §14.2 already states Workers Static Assets, the `*.workers.dev` v1 origin, and the custom-domain migration caveat; do not duplicate it in the README beyond the pointer.

Add `src/platform/deploymentConfig.test.ts` (read-only; Node `fs` + comment-stripped JSON parse):

- `wrangler.jsonc` declares assets-only hosting: `assets.directory === './dist'`, `not_found_handling === 'single-page-application'`, and no `main`/`bindings`/`routes`.
- `vite.config.ts` sets `base: '/'`; a fabricated subpath base (`'/app/'`) is rejected by the same rule function.
- `public/_headers` contains each required rule exactly once, the manifest MIME, nosniff, and the CSP baseline with `frame-ancestors 'none'`.
- The PWA manifest options keep `start_url` and `scope` at `/`.
- `index.html` contains no absolute URL bound to a second origin; scan shipped source for a hardcoded production origin other than the build-time placeholder.

Create `src/platform/buildOutput.test.ts` with the deployment assertions. Step 22 later extends this **same file** with lazy-chunk, fixture-exclusion, and precache assertions; do not create a second build-output test.

- `npm run build` output copies `_headers` into the output directory.
- Emitted JS/CSS under `/assets/` carry content-hashed filenames.
- The web manifest is emitted with the configured filename and `/` start URL.
- No emitted URL or `start_url` uses a subpath; no second deployment origin appears.

#### Expected Output

- `wrangler.jsonc`
- `public/_headers`
- `README.md` preview/production subsection
- `src/platform/deploymentConfig.test.ts`
- `src/platform/buildOutput.test.ts` (deployment assertions; step 22 extends the same file)

#### Success Criteria

- [X] `wrangler.jsonc` is an assets-only Worker with `./dist` and SPA fallback, and declares no server entry or bindings
- [X] `public/_headers` sets no-cache for the service worker, Workbox scripts, entry HTML, and `/`; immutable one-year caching for hashed `/assets/*`; manifest MIME; nosniff; CSP baseline
- [X] `base: '/'` and `start_url`/`scope` `/` are enforced by the audit, and a subpath fails
- [X] The production build copies `_headers`, emits hashed assets, and contains no second-origin or subpath URL
- [X] Preview/production separation and the install warning are documented without duplicating design §14
- [X] `npm test src/platform/deploymentConfig.test.ts` passes, and the build-output assertions pass on a fresh build

#### Subtasks

- [X] Write `wrangler.jsonc` (assets-only, dist, SPA fallback, no main/bindings)
- [X] Write `public/_headers` with caching, manifest MIME, nosniff, and the CSP baseline
- [X] Verify `base: '/'`, `start_url`, and `scope` remain root-based; fail on subpath
- [X] Add the preview/production subsection to `README.md`
- [X] Write `src/platform/deploymentConfig.test.ts` including the subpath-rejection rule
- [X] Extend `src/platform/buildOutput.test.ts` with `_headers` copy, hashed assets, manifest, no-second-origin, and no-subpath assertions
- [X] Run `npm run build`, `npm test src/platform/deploymentConfig.test.ts`, and the extended build-output test
- [X] Record the CSP verification result (Phaser/Workbox allowances) in design §14.4 or confirm the baseline needs none

**Implementation notes:**

- `wrangler.jsonc` also sets `preview_urls: true` so version preview URLs are real separate origins (design §14.1/§14.5); the CI command `npx --no-install wrangler@4.169.0 deploy` is unchanged and validates with `wrangler deploy --dry-run`.
- The CSP baseline needed no allowance: the emitted Phaser 3.90.0 bundle has no `eval`/`new Function`/`new Worker`, and Workbox 7.4.1 calls `importScripts()` only for the same-origin `workbox-*.js`. Design §14.4 now records the verified final policy.
- Verified the committed policy through `wrangler dev` on the built `dist/`: `/sw.js` and `/workbox-*` return `no-cache`, a hashed `/assets/*` file returns the immutable one-year policy, `/manifest.webmanifest` returns `application/manifest+json`, and an unknown path returns the SPA entry (200 HTML). Cloudflare honours the manifest MIME override; production `curl -I` remains the release gate.
- Added `src/test/deploymentChecks.ts` (shared by both audits) so the header parser, JSONC stripper, root-origin predicate, CSP baseline, and deployment-origin pattern are single-sourced and each test file stays within the size limit.
- Added `.wrangler/` to `.gitignore` so local Wrangler dev/deploy state can never be committed.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Cloudflare ignores a `_headers` MIME override for `.webmanifest` | High | Medium | Verify with `curl -I` at the first deploy; if it fails, set VitePWA `manifestFilename: 'manifest.json'` and update references (design §14.4) |
| Risk | CSP blocks Phaser's canvas/worker or Workbox `importScripts` | High | Medium | Verify against the first production preview; record any required allowance in design §14.4 and keep the policy explicit |
| Risk | `_headers` syntax errors deploy but silently do nothing | Medium | Medium | The audit asserts exact rule strings; TC-DEP-01 `curl -I` remains the post-deploy gate |
| Risk | A subpath base returns via a config edit | High | Medium | `deploymentConfig.test.ts` rejects any base other than `/`; service-worker scope and `start_url` are asserted too |
| Risk | `wrangler.jsonc` contains JSONC constructs the audit cannot parse | Low | Medium | Keep comments line-based and no trailing commas; the test strips `//` comments before `JSON.parse` |
| Risk | Preview data is mistaken for production data | High | Low | README states preview is a separate origin and must not be installed; design §14.5 remains authoritative |