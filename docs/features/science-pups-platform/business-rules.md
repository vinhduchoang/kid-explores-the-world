# Science Pups — Business Rules

Source of truth for platform-wide product rules. Design: [`design.md`](design.md). Game-specific rules live in [Volcano Lab business rules](../../game/volcano/business-rules.md) and [Teach Cog business rules](../../game/teach-cog/business-rules.md).

## Extension platform

- **BR-1 — Extension = folder.** Each mini-game lives in its own folder under `src/games/<id>/` and exports a manifest plus mount/unmount. Adding a game must not require edits to the shell, the registry, or any other game.
- **BR-2 — Isolation.** Games never import shell internals or other games. Each game gets its own container and Phaser instance, destroyed on exit.
- **BR-3 — Safe failure.** An invalid manifest is quarantined at startup. A mount or runtime failure shows a friendly "this game is napping" screen with a home button. The hub and all other games must keep working.
- **BR-4 — Opt-out without destruction.** Disabling a game removes its hub station and stops its code from loading. Its saved data is retained, and re-enabling restores stars and progress. Other games are unaffected.
- **BR-5 — Immediate toggles.** Parent toggles take effect immediately; the hub rearranges without a restart.

## Kid experience

- **BR-6 — Pre-reader design.** No interaction requires reading. Every instruction is spoken and visually indicated. Touch targets are at least 96×96 px.
- **BR-7 — No fail states.** No timers, lives, penalties, or dead ends. Every step is completable and replayable.
- **BR-8 — Guide escalation.** Idle for ~6 s → repeat a shorter line and pulse the target. Idle for ~12 s → ghost-hand demonstration. Non-critical steps auto-advance after the demo, always with a cheer.
- **BR-9 — Original IP.** Characters, names, art, and audio are original or CC0. No licensed franchise content, official assets, or lookalike designs.

## Language and learning

- **BR-10 — One global language rule.** Exactly two settings: mother language (default Vietnamese) and display language (default English). Every screen, kid or parent, renders display language large and mother language smaller underneath. No separate parent language.
- **BR-11 — Fixed helper mode in v1.** Speech is the mother-language sentence with display-language key words. The full display-language sentence is replayable via the speech bubble. No speech-mode picker in v1.
- **BR-12 — Automatic voices.** The app auto-selects an installed voice per language. No per-voice picker. If a language voice is unavailable, both texts remain visible and the Language tab shows one warning line.
- **BR-13 — Word moments.** Each game declares 6–8 target words. A completed word moment adds the card to the Word Garden and records exposure (heard / tapped / found). Word IDs are shared across games; duplicates are rejected.
- **BR-14 — Bilingual completeness.** Every content line must have non-empty display and mother text. Every referenced word ID and line ID must resolve.

## Parent area and data

- **BR-15 — Parent gate.** Entry requires a 3-second hold on the gear followed by a 4-digit PIN set on first run. A failed gate leaves the kid in the clubhouse. The kid must not be able to reach parent settings accidentally.
- **BR-16 — Local-only privacy.** No accounts, network calls, or analytics. All data stays in IndexedDB. If storage is unavailable, run in memory and show a parent-visible warning.
- **BR-17 — Namespaced storage.** Settings use `settings:*`, profile data uses `profile:*`, and each game owns `game:<id>:*`. No game reads or writes another game's namespace.
- **BR-18 — Offline-first.** After the first successful load and install, the shell, hub, and enabled launch games must work fully offline. Updates are confirmed by the parent, never applied mid-play.
- **BR-19 — Schema migrations.** Persisted data carries a schema version; migrations must preserve stars, enabled-game choices, and word-bank history.
- **BR-20 — Star cap and replay.** Stars are per game and capped by the maximum the game supplies to `awardStar(max)`; each award adds one star and never exceeds the cap. Earned stars persist across reloads and replays, and only a parent progress reset clears them.

## Deployment, release, and operations

- **BR-21 — Secure origin and deployment.** Production runs over HTTPS at a fixed root origin with `base: '/'`; subpath hosting is unsupported. The service worker and entry HTML are served no-cache, hashed assets are immutable, the web manifest is served with its correct MIME, and unknown paths fall back to the SPA entry. Origin is a data boundary: changing host or domain requires a JSON backup, reinstall, and import. The PIN gate fails closed outside a secure context. Design §14.2–§14.5; tests TC-DEP-01..03.
- **BR-22 — Release and rollback.** Every production build is immutable and stamped with the app version, git SHA, build time, and storage schema version, and is released only after the full CI gate and post-deploy smoke. Installed clients update only after parent confirmation, never during play. Rollback is a deployment, not a client time machine; the storage schema is forward-only; a schema-changing release requires a parent backup and a rollback rehearsal; the app never migrates or deletes data written by a newer schema. Design §14.6–§14.7; tests TC-REL-01..03.
- **BR-23 — Asset provenance.** Every bundled asset has a provenance entry with origin, author or tool, license, date, checksum, and retained source. The automated provenance test must pass and the owner must sign off before release. In-house SVG, Web Audio synthesis, and device TTS are the defaults; verified Kenney CC0 packs are allowed for generic visual filler or placeholders only; no AI-generated shipped asset; no remote runtime asset; no audio files in v1. Design §7 and §14.11; [asset-provenance.md](asset-provenance.md); tests TC-ASSET-01..02.
- **BR-24 — Data durability, backup, and support.** V1 data is local-only and the storage layer stays adapter-ready for a future cloud sync. The parent area exports and imports a JSON progress and settings backup (PIN excluded; a new PIN is set after import), requests persistent storage, warns on quota or eviction risk, and shows local diagnostics (versions, storage kind, voice status, last error). Import validates and migrates forward; a newer-schema file is rejected without overwriting. No analytics or external error reporting. PIN recovery is clearing site data with an explicit data-loss warning. The parent-visible privacy statement covers host request logs and the network-TTS caveat. Design §9 and §14.9; tests TC-OPS-01..03.

## Science and learning

- **BR-25 — Science authenticity.** Every mini-game models a real-world phenomenon. Its primary interaction maps to a real cause of that phenomenon, the game design cites the science source, and every simplification is recorded in the game's design document. No mini-game presents an arbitrary mechanic as science. Design §2; game science models live in `docs/game/<slug>/design.md`.
