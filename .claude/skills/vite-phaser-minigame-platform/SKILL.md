---
name: Vite Phaser Mini-Game Platform
description: Build and ship extensible, offline-first mini-game platforms with Vite 8, React 19, TypeScript 7, Phaser 3.90, Zustand 5, Zod 4, idb-keyval, vite-plugin-pwa, static hosting, and asset provenance.
topics: vite, react, typescript, phaser, extension-registry, pwa, offline, web-speech, indexeddb, vitest, playwright, deployment, vercel, cloudflare, github-pages, asset-provenance, licensing, cc0
created: 2026-11-27
updated: 2026-11-28
scratchpad: .specs/scratchpad/5b8d2a47.md
---

# Vite Phaser Mini-Game Platform

## Overview

Patterns for a web/PWA platform where each mini-game is a folder extension: auto-discovered, manifest-validated, isolated, toggleable, and offline-capable. Verified against the Science Pups design (`docs/features/science-pups-platform/design.md`); product rules live in `business-rules.md`, `use-cases.md`, and `test-cases.md` in the same folder. Reusable for any Vite + React + Phaser 3 platform.

## Verified Stack (npm, 2026-11-27)

| Area | Pins |
|------|------|
| Runtime | Node `22.22.2+` (22.x) or `24.15+` (24.x) or `26+`; Node 25 is outside jsdom 31/Vitest 5 ranges |
| Core | react `19.3.1`, react-dom `19.3.1`, typescript `7.0.2`, vite `8.4.0`, @vitejs/plugin-react `6.3.0` |
| Game/state | phaser `3.90.0` (design pins 3.x; latest 4.2.1 out of scope), zustand `5.1.0`, zod `4.6.7`, idb-keyval `6.3.0` |
| PWA | vite-plugin-pwa `2.0.0`, workbox-window `7.4.1` (Workbox 7.4.1) |
| Tests | vitest `5.1.2`, jsdom `31.0.1`, @testing-library/react `16.3.3`, dom `10.4.2`, jest-dom `8.0.0`, user-event `14.6.13`, @playwright/test `1.65.1`, fake-indexeddb `6.2.8` |
| Types/tooling | @types/react `19.3.3`, @types/react-dom `19.3.0`, @types/node `26.6.11`, oxlint `1.95.0` |

```bash
# Scaffold in a subfolder, install there, then copy package.json, tsconfig*.json,
# vite.config.ts, index.html, and src/ into the repo root (preserve docs/).
npm create vite@9.4.0 science-pups-scaffold -- --template react-ts
cd science-pups-scaffold
npm install --save-exact react@19.3.1 react-dom@19.3.1 phaser@3.90.0 zustand@5.1.0 zod@4.6.7 idb-keyval@6.3.0
npm install --save-dev --save-exact vite@8.4.0 @vitejs/plugin-react@6.3.0 typescript@7.0.2 @types/react@19.3.3 @types/react-dom@19.3.0 @types/node@26.6.11 vite-plugin-pwa@2.0.0 workbox-window@7.4.1 vitest@5.1.2 jsdom@31.0.1 @testing-library/react@16.3.3 @testing-library/dom@10.4.2 @testing-library/jest-dom@8.0.0 @testing-library/user-event@14.6.13 @playwright/test@1.65.1 fake-indexeddb@6.2.8 oxlint@1.95.0
npx playwright install chromium
```

Critical compatibility notes:

- **TypeScript 7 + typescript-eslint are incompatible.** typescript-eslint 8.74 peers on `typescript <6.1.0`; TS 7.0 has no stable compiler API. Vite's official React TS template uses **oxlint** instead. TS 7 defaults are `strict: true`, `types: []`, `rootDir` = tsconfig directory; list `"types": ["vite/client", "vite-plugin-pwa/client"]`, use `moduleResolution: "bundler"`, and respect `erasableSyntaxOnly` (no `enum`/`namespace`/parameter properties).
- Vite 8 removed the `manualChunks` object form and renamed `build.rollupOptions` to `build.rolldownOptions`.

Build spike verified 2026-11-27: `tsc --noEmit`/`vite build` pass; output is a 1,194 kB Phaser chunk (318 kB gzip), lazy game chunks, and a Workbox precache covering both games. Offline Playwright, Vitest 5 + jsdom 31 + RTL 16 + fake-indexeddb passed. `npm audit` reports 4 moderate dev-only advisories; re-run before shipping.

**Alternatives rejected**: Phaser 4.2.1 (design pins 3.x), manual registry (breaks no-shell-edit), runtime federation (breaks offline), localForage (larger/legacy), ESLint+typescript-eslint (no TS 7), `autoUpdate` (violates parent confirmation).

## Extension Platform Pattern

```
src/platform/registry/discover.ts   # Vite glob adapter
src/platform/registry/catalogue.ts  # pure validation/filtering (unit-testable)
src/platform/contract/types.ts      # GameManifest, GameHost, GameModule
src/games/<id>/manifest.ts          # pure data, default export
src/games/<id>/index.ts             # default export { mount, unmount }
src/games/<id>/content/{lines,steps}.ts
src/games/<id>/scenes/
```

```ts
// src/platform/registry/discover.ts
const manifests = import.meta.glob<GameManifest>('../../games/*/manifest.ts', {
  eager: true, import: 'default',
});
const loaders = import.meta.glob<GameModule>('../../games/*/index.ts', {
  import: 'default',
});
const folderOf = (path: string) => path.split('/').at(-2)!;

// src/platform/registry/catalogue.ts
const manifestSchema = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  title: z.string().min(1),
  icon: z.string().min(1),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  blurb: z.string().min(1),
  version: z.number().int().nonnegative(),
  targetWordIds: z.array(z.string().min(1)).min(6).max(8)
    .refine(ids => new Set(ids).size === ids.length, 'duplicate word IDs'),
});
```

- Validate with `safeParse`, log `z.prettifyError(error)`, and quarantine on failure. Require `id === folderOf(path)`, unique IDs, a matching loader, and resolvable `targetWordIds`. Keep the builder pure, unit-test it with synthetic fixtures, and filter disabled games before calling a loader.
- Manifests must be pure data: no side effects, no Phaser import, no throwing at module evaluation. `eager: true` creates static imports, so one throwing manifest can break app boot.
- Enforce "games import only contract types" with an architecture test using `import.meta.glob('../../games/**/*.ts', { eager: true, query: '?raw', import: 'default' })`.

## Phaser 3 in React

```tsx
useLayoutEffect(() => {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: hostEl,
    width: 1280,
    height: 720,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, PlayScene],
  });
  return () => {
    const destroyed = new Promise<void>(resolve => {
      game.events.once(Phaser.Core.Events.DESTROY, () => resolve());
    });
    game.destroy(true); // removeCanvas=true; do NOT pass noReturn=true
    void destroyed;     // await when immediately remounting another game
  };
}, []);
```

- `game.destroy(true, true)` destroys Phaser's core plugins and prevents creating another instance on the page. Use `destroy(true)`; since destruction is deferred, await the `'destroy'` event before mounting another game.
- React 19 StrictMode runs setup → cleanup → setup in development. Fully destroy the game in cleanup; do not use a ref guard. Keep one active Phaser game; destroy the hub when entering a mini-game (or pause it and verify memory). Scene `shutdown` must remove timers, tweens, input listeners, and references.
- Scale: landscape-first base (1280×720 or 1024×768), `Scale.FIT` + `CENTER_BOTH`, themed letterbox. Assets: public files via `new URL('assets/...', document.baseURI)` or `import.meta.env.BASE_URL`; bundled files via `?url`.
- React error boundaries do not catch event-handler, async, or Phaser-loop errors. Add a mount `try/catch`, `host.fail(error)`, and `window` `error`/`unhandledrejection` listeners while mounted; show "this game is napping" and keep the hub alive.

## Persistence, PIN, and Fallback

Keys: `settings:*` (languages, audio, PIN, schemaVersion), `profile:*` (enabledGames, stars, wordBank), `game:<id>:*`.

```ts
const db = createStore('science-pups', 'kv');
// Probe `get('settings:schemaVersion', db)` at boot; on throw use a memory adapter + warning.

const salt = crypto.getRandomValues(new Uint8Array(16));
const material = await crypto.subtle.importKey(
  'raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'],
);
const bits = await crypto.subtle.deriveBits(
  { name: 'PBKDF2', salt, iterations: 210_000, hash: 'SHA-256' }, material, 256,
);
```

- Use `update(key, fn)` for read-modify-write (stars, word-bank counts). Persist immediately; a PWA update may reload. Migrations run ordered functions from the stored version, write the new version last, and stay idempotent.
- Storage failures (missing IndexedDB, quota, private mode) degrade to in-memory state with a parent-visible warning; never block play.
- Store PIN as `{ v, alg: 'PBKDF2-SHA256', iterations, salt, hash }`; never plaintext. `crypto.subtle` requires HTTPS or localhost. A 4-digit PIN has 10,000 possibilities; the threat model is accidental kid access, not adult attack.
- Parent gate UX: 3-second pointer hold (`pointerdown`/`pointerup`/`pointercancel`, `setPointerCapture`, progress ring, `contextmenu` prevented), then a custom 4-digit keypad. A failed gate leaves the kid in the clubhouse.

## Bilingual Narration (Web Speech API)

Helper mode speaks mother-language text with display-language key words; the display sentence is replayable. `type Segment = { text: string; lang: 'en' | 'vi' }`; speak in order.

- Voice lists load asynchronously: call `getVoices()` immediately, listen for `voiceschanged`, rebuild, poll briefly. Empty means "not loaded yet". Normalize `_` to `-` (Android); match exact locale, then language prefix; prefer `localService`; avoid eSpeak/novelty. iOS Safari requires the first `speak()` in a gesture (unlock at splash); Chrome cuts off around 15 s, so keep segments under ~14 s.
- Treat `canceled`/`interrupted` as normal cancellation. On `not-allowed`, `language-unavailable`, `voice-unavailable`, `synthesis-failed`, keep both texts visible and speak the available language. One global queue: cancel before a new line, ignore stale callbacks with a generation token, duck music from first start to last end. Show one parent Language-tab warning if a voice is missing. Prefer local voices; some browsers use network TTS, outside the "no network calls" guarantee.

## PWA Offline and Parent-Confirmed Updates

Configure `VitePWA` with `registerType: 'prompt'`; manifest `start_url`/`scope: '/'`, `display: 'standalone'`, `orientation: 'any'`, and 192/512 + maskable icons; Workbox `globPatterns` covering `js/css/html/images/audio/fonts/json/webmanifest`, `maximumFileSizeToCacheInBytes: 6 * 1024 * 1024`, `cleanupOutdatedCaches: true`, and `navigateFallback: 'index.html'`.

- Workbox defaults include only `js/wasm/css/html` and skip files > **2 MiB**. Phaser's ~1.2 MB chunk fits; audio may not. Extend patterns and raise the limit (vite-plugin-pwa 2.0.0 throws when a file exceeds it). Use an absolute base; `base: './'` can break SW scope/`start_url`.
- Keep `skipWaiting: false` and `clientsClaim: false`. Show `needRefresh` only inside the parent area; apply with `updateServiceWorker(true)` after parent confirmation. Never render an update modal over a kid's game.
- Precache includes lazy game chunks and public audio/images, so enabled games work offline even if never opened. Test against `vite build && vite preview`; dev SWs are not the production path. Add `"vite-plugin-pwa/client"` (or `/react`) to `compilerOptions.types`; `useRegisterSW` options are not reactive.

```tsx
import { useRegisterSW } from 'virtual:pwa-register/react';
const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();
// Store needRefresh in shell state; render the update button only in Parent > Games/About.
```

## Deployment & Release

Deploy the static `dist/` to a host that can set response headers. **This project uses Cloudflare Workers Static Assets** (Key Decision #10, CK-50) because it may become public/commercial. **Vercel Hobby** is only for personal/non-commercial use; the comparison below stays host-agnostic.

| Host | Free tier (2026) | Headers / SPA | Preview / rollback | Verdict |
|------|------------------|---------------|--------------------|---------|
| Vercel Hobby | 100 GB Fast Data Transfer + 1M CDN requests/mo; 100 deploys/day; **personal/non-commercial only** (ToS) | `vercel.json` `headers` + `rewrites` | auto PR previews; Hobby rollback only to the previous production deploy | **Personal/non-commercial only** |
| Cloudflare Workers static assets | static requests **free/unlimited**; 20k files, 25 MiB/file; 3,000 build min/mo | native `_headers` / `_redirects`; `not_found_handling: single-page-application` | rollback to 100 recent versions; previews need config; custom domain must use Cloudflare nameservers | **Chosen here**; best for public/commercial or >100 GB |
| Netlify Free | **300 credits/mo**; 20 credits/GB, 15 credits per production deploy (~15 GB or ~20 deploys) | `_headers`, `_redirects` | previous deploy; 30-day retention | Credit cap too tight for iteration |
| GitHub Pages | 100 GB/mo soft; 1 GB site; project sites under `/<repo>/` | **no custom headers**; `404.html` only | none | Mirror only |
| Firebase Spark | 360 MB/day, 10 GB storage | `firebase.json` headers/rewrites | preview channels; release rollback | Low transfer, heavy setup |

- **Domain/HTTPS**: all five provide custom domains + certificates; Workers requires Cloudflare-managed nameservers, and GitHub Pages certificate issuance can take up to 24 h.
- **Vercel assumptions**: personal/non-commercial, <100 GB/mo, GitHub host, simple rollback. If it becomes public/commercial, use Cloudflare Workers or Vercel Pro ($20/mo). 100 GB ≈ 20,000 loads of a 5 MB precache.
- **Cloudflare: use Workers for new projects**: "If you are starting a new project, use Workers instead of Pages." Workers static assets supports `_headers`/`_redirects` in the asset dir; static requests are free and unlimited.
- **Headers**: `sw.js` and `workbox-*.js` → `Cache-Control: no-cache`; hashed assets → `public, max-age=31536000, immutable`; `index.html` → `no-cache`. Top-level SW updates ignore HTTP cache by default, but `importScripts()` respects it.
- **Subpath**: GitHub project sites are `/<repo>/`; set Vite `base` and SW scope together. `base: './'` breaks scope; a custom domain is simpler.
- **MIME**: prefer `manifest.json` over `.webmanifest` on hosts without header/MIME control; `vite-plugin-pwa` defaults to `manifest.webmanifest` (`manifestFilename` overrides). Verify with `curl -I`.
- **CI**: Vercel `VERCEL_TOKEN` + org/project IDs (`vercel pull/build/deploy --prebuilt`); Cloudflare `CLOUDFLARE_API_TOKEN` + account ID with `wrangler-action`; Netlify auth/site IDs + `netlify deploy --prod`; Firebase `firebase init hosting:github`; GitHub Pages OIDC (`pages: write`, `id-token: write`) + `deploy-pages`.
- **Release check**: build/test → preview → `curl -I` `/sw.js` + manifest → installable/zero post-load network → offline reload on the real host → promote, keep the prior deployment.

## Kid UX Rules (pre-reader)

- Touch targets **96×96 px** minimum; `touch-action: manipulation`, no selection/long-press/zoom. No reading required: icons, preview animations, spoken cues, and a visual target for every instruction.
- Every kid/parent label, bubble, and settings row: display language large, mother language smaller directly beneath; word cards follow the same pair.
- No fail states, timers, lives, penalties, or dead ends. A wrong "find it" choice re-prompts gently; it never removes progress.
- Guide escalation: ~6 s → shorter line + target pulse; ~12 s → ghost-hand demo; after the demo, non-critical steps auto-advance with a cheer. Critical stage-completing steps wait indefinitely. Use an injectable clock/scheduler so Vitest can fake timers; clear timers on completion/cancel/unmount.
- `guide.prompt` needs a target resolver returning a `DOMRect` (for pulse/ghost overlay and Playwright) and a step handle (`complete`/`cancel`). The game reports success; the engine owns escalation.
- Word moments: picture + display word large + mother word small; tap plays both; a 2–3 choice check adds the card to the Word Garden and records `found`. Record `heard`/`tapped` separately. Word IDs are shared across games; reject duplicates at build time.
- Parent area entry: 3 s hold + 4-digit PIN; toggles apply immediately and the hub rearranges without a restart.
- Local-only privacy: no accounts, analytics, or app network calls; all data stays in IndexedDB. Original or CC0 art/audio only; no licensed franchise content.

## Asset Provenance

Rule: every bundled file is human-authored for the project or CC0; no licensed franchise names, art, or lookalikes. Prefer **in-house SVG + Web Audio synthesis** (the design's decision): original by construction, no external licenses, small precache.

| Source | Provenance requirements | Fit |
|--------|-------------------------|-----|
| In-house SVG | Keep editable `.svg`; record author/date/tool; the tool license does not cover output | **Default** for characters, stations, cards, icons |
| Commission | Signed **assignment** of all rights (US 17 USC §204(a)); "work made for hire" alone usually fails for illustration; require layered sources, no AI/third-party assets, indemnity | Best character quality; highest cost |
| CC0 packs | Kenney is all CC0; OpenGameArt/Freesound are multi-license, check each asset; CC0 allows commercial use, no attribution, but clears no trademarks/publicity | Generic props/SFX only |
| CC BY / BY-SA / BY-NC | Attribution, share-alike, or non-commercial obligations | Avoid in a kids app; NC blocks future monetization |
| AI-generated | Purely AI output is **not copyrightable** in the US (USCO Part 2, Jan 2025; *Thaler v. Perlmutter*, D.C. Cir. 2025); prompts alone do not confer authorship; tool terms grant use, not copyright; training-data/style risk | **Avoid shipped assets**; concept reference + human redraw only |
| Synthesized audio | Web Audio oscillators/noise/envelopes; no sample license; do not reproduce known melodies | **Default** for hub loop/SFX |

- CC0 is a waiver, not a warranty: no patent/trademark/publicity clearance; keep the source URL + a dated license snapshot. Commission with a present assignment ("hereby assigns all right, title, and interest"), fallback work-for-hire, layered deliverables, and a no-AI clause; local law may add moral rights.
- AI tool terms are plan-dependent (Midjourney free = CC BY-NC; Suno commercial needs a paid plan + download during the paid period); record tool/model/terms/date if used.

**Provenance record** (JSON source of truth; generate Markdown): `path`, `sha256`, `kind`, `origin` (`in-house|commission|cc0-pack|ai-assisted|synthesized`), `author`/tool, `license` (SPDX `CC0-1.0` or `LicenseRef-*`), `sourceUrl`, `receiptRef`, `date`, `modifications[]`, `attribution`, `reviewedBy` (AI/non-CC0), `termsUrl`/`termsDate` (AI).

Enforce in `npm test` (Node `fs` + `crypto`): glob `public/assets/**` and `public/icons/**`, assert set equality with the manifest; validate required fields + license allowlist; recompute `sha256`; scan names/content for franchise terms and runtime `src/` for remote asset URLs; require `reviewedBy` + terms for `ai-assisted`. Keep contracts/receipts outside `public/`; reference by path/hash.

## Testing Strategy

Configure `vitest.config.ts` with `environment: 'jsdom'`, `globals: true`, and a setup file that imports `@testing-library/jest-dom/vitest` and `fake-indexeddb/auto`.

- jsdom lacks IndexedDB and `crypto.subtle`; use fake-indexeddb + Node `webcrypto`, and reset `indexedDB = new IDBFactory()` between tests. Vitest 5 sets `clearMocks: true`; do not rely on cross-test call history.
- Do not import Phaser or scenes in unit tests; extract rules into pure modules (`Phaser.HEADLESS` still needs canvas shims). Test the catalogue, Zod quarantine, storage namespacing, migrations, fallback, helper-line generation, word-bank exposures, PIN hashing, and guide escalation with fake timers.
- Content lint: `import.meta.glob('../../games/*/content/*.ts', { eager: true, import: 'default' })`; assert non-empty display/mother text, resolvable line/word/target IDs, 6–8 target words, no duplicate word IDs. Playwright: `webServer.command: 'npm run build && npm run preview -- --port 4173'`, `reuseExistingServer: !process.env.CI`, `serviceWorkers: 'allow'`.
- Set `exclude: ['tests/**']` (or use `*.e2e.ts`) so Vitest does not run Playwright `*.spec.ts`.

Offline test sequence (Chromium only): build + preview, `goto('/')`, await `navigator.serviceWorker.ready`, reload once (first load is uncontrolled because `clientsClaim` is false), wait for `navigator.serviceWorker.controller`, `context.setOffline(true)`, reload, assert the hub. Stub `window.speechSynthesis` via `page.addInitScript`; CI has no reliable OS voices.

- Canvas testing: expose a test bridge only when `import.meta.env.DEV || import.meta.env.VITE_E2E === '1'`. Expose read state, target `DOMRect`s (same resolver as the guide), and controlled step completion; drive with `page.evaluate` + `page.mouse` relative to the canvas. Test mount failure by making the next mount throw.
- PWA update-mid-play is hard to automate: unit-test the parent confirmation UI/contract and verify a real update manually.

## Common Pitfalls

| Pitfall | Fix |
|---------|-----|
| TypeScript 7 + typescript-eslint fails; `erasableSyntaxOnly` rejects enums/namespaces | Use oxlint + unions/`as const`; list `vite/client` and PWA types explicitly |
| `game.destroy(true, true)` prevents another Phaser instance; React boundary misses loop errors | `destroy(true)` + await `'destroy'`; mount try/catch + `host.fail` + window listeners |
| `getVoices()` empty; iOS blocks speech; Chrome cuts off at ~15 s | Listen `voiceschanged` + poll; unlock from a tap; keep segments short |
| Zustand selector returns a new object each render | Select primitives, or wrap multi-value selectors with `useShallow` from `zustand/react/shallow` |
| `idb-keyval` throws synchronously when `indexedDB` is undefined | Probe inside `try/catch` at boot; fall back to the memory adapter and warn |

## Sources & Verification

All verified 2026-11-27. Full sources: `.specs/scratchpad/5b8d2a47.md` (deployment/provenance) and `.specs/scratchpad/786f3ee2.md` (stack/testing/speech).

| Area | Key sources |
|------|-------------|
| Stack | https://vite.dev/blog/announcing-vite8 · https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/ · https://docs.phaser.io/phaser/concepts/scenes · https://zod.dev/v4/changelog |
| PWA/testing | https://vite-pwa-org.netlify.app/frameworks/react · https://developer.chrome.com/docs/workbox/reference/workbox-build · https://vitest.dev/blog/vitest-5.html · https://playwright.dev/docs/service-workers |
| Speech/PIN | https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis · https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey · https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html |
| Deployment | https://vercel.com/docs/plans/hobby · https://vercel.com/docs/instant-rollback · https://developers.cloudflare.com/workers/static-assets/ · https://www.netlify.com/pricing/ · https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits · https://firebase.google.com/pricing |
| Provenance | https://creativecommons.org/publicdomain/zero/1.0/ · https://kenney.nl/support · https://freesound.org/help/faq/ · https://www.copyright.gov/ai/ · https://media.cadc.uscourts.gov/opinions/docs/2025/03/23-5233.pdf · https://spdx.org/licenses/ |

## Changelog

| Date | Changes |
|------|---------|
| 2026-11-27 | Initial creation for task: Implement Science Pups extensible kids mini-game platform |
| 2026-11-27 | Added Deployment & Release and Asset Provenance; trimmed task-specific design gaps and redundant notes |
| 2026-11-28 | Pinned scaffold + install flow; qualified host choice; corrected PWA oversize failure; cited both scratchpads; added Zustand/idb-keyval pitfalls |