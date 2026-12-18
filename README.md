# Science Pups

Web/PWA clubhouse game for a 4-year-old, built as an extensible, offline-first mini-game platform. One clubhouse, two launch games (Volcano Lab and Teach Cog), original characters and art, local-only progress, and parent-confirmed updates. Beyond the launch pair, the post-v1 [Shadow Puppet Festival](docs/game/shadow-puppet/design.md) Story Adventure prototype proves the story format; it is owner-accepted, with child sessions as optional validation.

Delivery status and the current milestone live in [Milestones](docs/features/science-pups-platform/milestones.md). Product design and delivery rules live in [`docs/features/science-pups-platform/design.md`](docs/features/science-pups-platform/design.md). Repository conventions live in [`CLAUDE.md`](CLAUDE.md).

## Prerequisites

- Node `22.22.2+` on 22.x, `24.15+` on 24.x, or `26+`. Node 25 is unsupported by jsdom 31 and Vitest 5.
- npm with the committed `package-lock.json`.
- Git.
- Chromium for Playwright (installed in the first-run step).

## First run

```bash
npm ci
npx playwright install chromium
npm run dev
```

Open `http://localhost:5173`. The dev server does not register the production service worker; offline and update behavior must be tested against a production build.

## Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `npm run dev` | `vite` | Local development server |
| `npm run typecheck` | `tsc --noEmit` | TypeScript strict check |
| `npm run lint` | `oxlint --deny-warnings` | Lint (fails on warnings) |
| `npm test` | `vitest run` | Unit, integration, and static audits |
| `npm run build` | `tsc --noEmit && vite build` | Production build into `dist/` |
| `npm run build:e2e` | `vite build --mode e2e --outDir dist-e2e` | E2E build with the test bridge |
| `npm run preview` | `vite preview` | Serve the production build locally |
| `npm run test:e2e` | `playwright test` | Playwright suite against both builds |

## Production preview, offline, and update testing

```bash
npm run build
npm run preview
```

Open `http://localhost:4173`.

1. Load the app once, then reload so the service worker controls the page.
2. In DevTools, set the network to offline and reload. The clubhouse and the enabled games must load.
3. To exercise an update, publish a second build to the same preview origin. The parent area should offer the update; confirm it and verify the reload and the new build stamp.

The dev server is not a valid offline or update test because it does not serve the production service worker.

## Full gate

Run every command before a release, in this order:

1. `npm ci`
2. `npm run typecheck`
3. `npm run lint`
4. `npm test` — includes the documentation, asset-provenance, network, architecture, content, and build-output audits
5. `npm run build`
6. `npm run build:e2e`
7. `npm run test:e2e` (run `npx playwright install chromium` once per machine first; CI installs it in the E2E stage)

### CI and required checks

GitHub Actions runs the same gate from [`.github/workflows/ci.yml`](.github/workflows/ci.yml). The workflow has two stable job names:

- `gate` runs on every pull request targeting `main` and every push to `main`. Mark `gate` as a **required status check** in the repository's branch protection for `main`; the rule itself lives in GitHub settings, not in the workflow file. `main` must not merge a run where `gate` did not pass.
- `deploy` runs only after `gate` succeeds on a push to `main`. It downloads the exact `dist/` artifact that `gate` built and tested and deploys that artifact with the Wrangler version pinned in `package.json` and `package-lock.json`; it never rebuilds.

The workflow installs from the lockfile (`npm ci`), reads Node from `.nvmrc` and npm from `packageManager`, and caches npm and Playwright browsers. Cloudflare credentials come only from the `production` environment's `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets. No secret is ever placed in a `VITE_*` variable: every `VITE_*` value ships to the browser and is public.

## Deploy

Production uses **Cloudflare Workers Static Assets** (not Pages). The Worker serves the static `dist/` directory with no server code.

- `wrangler.jsonc` sets `assets.directory: "./dist"`, `not_found_handling: "single-page-application"`, and `preview_urls: true`.
- V1 production origin is the project's `*.workers.dev` domain. A custom domain is deferred and is a data migration because IndexedDB and the installed app are origin-bound (design §14.2).
- Deploy on merge to `main` after required checks, with `wrangler deploy` or the Cloudflare Git integration running the same build.
- CI secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in GitHub Actions secrets. Never put a secret in a `VITE_*` variable; client values are public.
- Manual deploy: `npm ci`, `npm run build`, then `npx --no-install wrangler@4.169.0 deploy` with an authenticated Cloudflare account. The version must stay equal to the exact `wrangler` devDependency.
- Do not deploy under a subpath. `base: '/'` is required for service-worker scope, `start_url`, and asset URLs.
- Run the post-deploy smoke in design §14.6 after every production deploy.

### Preview versus production

- Preview deploys use the Cloudflare version preview URL (`preview_urls` is enabled in `wrangler.jsonc`) or a dedicated Wrangler environment. A preview is a separate origin from production, with its own IndexedDB and service worker.
- Do not install a preview as the family app and do not enter real progress there; installing one creates a second app with empty data. Share preview links only with the owner.
- Promotion path: pull request → preview deploy → manual smoke → merge to `main` → production deploy → post-deploy smoke (design §14.5).
- Changing the production origin is a data migration: export a JSON backup, reinstall on the new origin, and import (design §14.2).

Headers, caching, install instructions, diagnostics, and backup are specified in design §14. Release and rollback use the runbook below; design §14.6–§14.7 remains the authoritative procedure.

## Release

Every release follows this order. Each step is a gate: do not start the next one until the current one passes. Design §14.6 and §14.7 remain the authoritative procedure; this section is the working runbook.

### Release checklist

1. **Version bump** — bump the application version in `package.json` (semver) and decide whether `schemaVersion` changes. The app version, the storage `schemaVersion`, and each game manifest `version` are independent; a schema change also needs a migration and the backup step in the rollback section.
2. **Provenance and sign-off** — confirm `assets-src/provenance.json` lists every bundled asset, update `signOff.releaseVersion` to the release semver and `signOff.reviewedAt` to the review date, then run `npm test src/platform/content/assetProvenance.test.ts` and confirm it is green (BR-23). A missing or stale owner sign-off blocks the release.
3. **Full gate** — run, in order: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run build:e2e`, `npm run test:e2e`. Every command must pass on a clean runner; production never deploys an artifact that failed a stage.
4. **Build-stamp verification** — in the built `dist/` artifact, confirm the app version (matching `package.json`), git SHA, build time in UTC ISO 8601, storage schema version, and environment. Open the parent area About tab and confirm it shows the same build stamp.
5. **Deploy to production** — deploy the CI-built `dist/` artifact, then record the Cloudflare deployment or version ID together with the release semver and git SHA.
6. **Post-deploy smoke** — complete every check in the list below; a failed check stops the release and starts the rollback decision.
7. **Retention, tag, and notes** — keep the previous production artifact available for rollback, tag the deployed commit `v<semver>`, and publish parent-readable release notes.
8. **Rollback decision record** — record whether the release changed `schemaVersion` and which previous artifact is retained.

### Post-deploy smoke

- The production URL loads over HTTPS and the clubhouse opens.
- The service worker is active with scope `/`.
- With the browser offline, a reload still opens the clubhouse and the enabled games.
- The app is installable and `/manifest.webmanifest` is served as `application/manifest+json`.
- The 3-second gear hold plus the PIN gate opens the parent area; a failed attempt leaves the child in the clubhouse.
- Both games open from the hub and are playable.
- When a newer build is deployed, About shows the parent-confirmed update prompt; applying it reloads into the new build, and declining keeps the current one.

### Rollback

**Host rollback is not client rollback.** A Cloudflare rollback repoints the host to an earlier Worker version within the recent-version window (the 100 most recent versions; older versions may be deleted after 30 days). Installed clients keep serving their cached build until the service worker detects a different `sw.js` and the parent confirms the update, so a rollback reaches installed clients only as another deploy plus a parent-confirmed update — never as an instant remote change.

- **The schema is forward-only.** `schemaVersion` never decreases; migrations run in order and write the new version last.
- **A schema-changing release requires a parent JSON backup and a rehearsal.** The parent exports a backup before applying the update; the rehearsal below proves the recovery path. A release that changes `schemaVersion` must not be rolled back in place.
- **A newer-schema app must not migrate, overwrite, or delete data written by a newer schema.** If the stored schema is newer than the running build, the app shows the parent-visible warning and instructs the parent to update to the newer build; existing data stays intact.
- **Decision order:** forward-fix first; roll back only to a schema-compatible build; restore from a backup if data was affected. Never clear site data as a fix.
- **Record the decision** with the release: whether a schema change shipped and which procedure applied.

#### Rollback rehearsal (manual pre-v1 gate)

Run the rehearsal at least once before the v1 release, and again after any schema change, on a preview origin with disposable data:

1. Deploy version A. Load it, confirm the service worker scope `/`, play once, and record the data.
2. Deploy a schema-compatible version B. Confirm the parent-confirmed update path.
3. Roll the host back to A. Verify load, the service-worker update, and that the data is unchanged.
4. When B changes the schema instead, do not expect A to run: verify the newer-schema warning, then export a backup from B, restore it, and verify load, data, and the backup/restore path.

Record the manual rehearsal as a **pre-v1 gate**: a rehearsal not recorded with the release leaves the release unverified. The rehearsal is manual because it needs deployed preview versions and host access; this repository automates the stamp, the checklist, and the runbook checks, not the host operation.

#### Rehearsal record

Copy this record into the release notes:

| Date | Versions (A → B → A or B) | Outcome | Schema change |
|------|---------------------------|---------|---------------|
| YYYY-MM-DD | deployed version IDs | pass/fail | yes/no |

## Assets

Sourcing, licensing, the JSON manifest, and the enforcement test are specified in [`docs/features/science-pups-platform/asset-provenance.md`](docs/features/science-pups-platform/asset-provenance.md).

Default routes: in-house original SVG for characters, clubhouse, stations, word cards, game art, and icons; Web Audio synthesis for music and SFX; device TTS for speech. Verified Kenney CC0 packs are allowed for generic visual filler or placeholders only; v1 ships no audio files. No AI-generated asset ships. Every file under `public/assets/` and `public/icons/` needs a manifest entry and a retained source.

## Documentation

Platform:

- [Design](docs/features/science-pups-platform/design.md)
- [Milestones](docs/features/science-pups-platform/milestones.md) — delivery status, current gate, and next slate
- [Business rules](docs/features/science-pups-platform/business-rules.md)
- [Use cases](docs/features/science-pups-platform/use-cases.md)
- [Test cases](docs/features/science-pups-platform/test-cases.md)
- [Asset provenance](docs/features/science-pups-platform/asset-provenance.md)

Games:

- [Volcano Lab](docs/game/volcano/design.md)
- [Teach Cog](docs/game/teach-cog/design.md)
- [Shadow Puppet Festival](docs/game/shadow-puppet/design.md) — post-v1 Story Adventure prototype (owner-accepted; child sessions optional)
- [Volcano Rescue](docs/game/volcano-rescue/design.md) — post-v1 Tier 3 Story Adventure reference

Game ideas:

- [Story Adventure catalogue](docs/features/game-ideas/design.md) — 100 story-driven mini-game ideas built with a Goal → Story → Mission chain
- [Idea index](docs/features/game-ideas/idea-index.md) — all 100 goals and story hooks in one table

## Data and privacy

Progress and settings stay in the browser's IndexedDB; the app makes no accounts, analytics, or app-level network calls. The parent area exports and imports JSON backups, shows local diagnostics, and requests persistent storage. The full privacy statement, including host request logs and the network-TTS caveat, is in design §14.9.
