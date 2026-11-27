# Science Pups

Web/PWA clubhouse game for a 4-year-old, built as an extensible, offline-first mini-game platform. One clubhouse, two launch games (Volcano Lab and Teach Cog), original characters and art, local-only progress, and parent-confirmed updates.

Product design and delivery rules live in [`docs/features/science-pups-platform/design.md`](docs/features/science-pups-platform/design.md). Repository conventions live in [`CLAUDE.md`](CLAUDE.md).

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
| `npm run lint` | `oxlint` | Lint |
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
2. In DevTools, set the network to offline and reload. The clubhouse and both games must load.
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

GitHub Actions runs the same gate. All checks are required before merge to `main` and before deploy.

## Deploy

Production uses **Cloudflare Workers Static Assets** (not Pages). The Worker serves the static `dist/` directory with no server code.

- `wrangler.jsonc` sets `assets.directory: "./dist"` and `not_found_handling: "single-page-application"`.
- V1 production origin is the project's `*.workers.dev` domain. A custom domain is deferred and is a data migration because IndexedDB and the installed app are origin-bound (design §14.2).
- Deploy on merge to `main` after required checks, with `wrangler deploy` or the Cloudflare Git integration running the same build.
- CI secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in GitHub Actions secrets. Never put a secret in a `VITE_*` variable; client values are public.
- Manual deploy: `npm run build`, then `npx wrangler deploy` with an authenticated Cloudflare account.
- Do not deploy under a subpath. `base: '/'` is required for service-worker scope, `start_url`, and asset URLs.
- Run the post-deploy smoke in design §14.6 after every production deploy.

Headers, caching, rollback, install instructions, diagnostics, and backup are specified in design §14.

## Assets

Sourcing, licensing, the JSON manifest, and the enforcement test are specified in [`docs/features/science-pups-platform/asset-provenance.md`](docs/features/science-pups-platform/asset-provenance.md).

Default routes: in-house original SVG for characters, clubhouse, stations, word cards, game art, and icons; Web Audio synthesis for music and SFX; device TTS for speech. Verified Kenney CC0 packs are allowed for generic visual filler or placeholders only; v1 ships no audio files. No AI-generated asset ships. Every file under `public/assets/` and `public/icons/` needs a manifest entry and a retained source.

## Documentation

Platform:

- [Design](docs/features/science-pups-platform/design.md)
- [Business rules](docs/features/science-pups-platform/business-rules.md)
- [Use cases](docs/features/science-pups-platform/use-cases.md)
- [Test cases](docs/features/science-pups-platform/test-cases.md)
- [Asset provenance](docs/features/science-pups-platform/asset-provenance.md)

Games:

- [Volcano Lab](docs/game/volcano/design.md)
- [Teach Cog](docs/game/teach-cog/design.md)

## Data and privacy

Progress and settings stay in the browser's IndexedDB; the app makes no accounts, analytics, or app-level network calls. The parent area exports and imports JSON backups, shows local diagnostics, and requests persistent storage. The full privacy statement, including host request logs and the network-TTS caveat, is in design §14.9.