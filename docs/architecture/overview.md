---
id: ARCH-OVERVIEW
title: "Architecture Overview"
status: draft
version: 6
owner: engineering
last_updated: 2026-12-25
---

# Architecture Overview

> Initial architecture direction. Phase 1B/S0a has an environment bootstrap and a non-gameplay placeholder skeleton; the pinned toolchain is documented in `docs/development-environment.md`. Phase 1C/S0b adds a harness-only pilot and debug bridge under `verification/`, excluded from release builds; **production feature runtime code does not exist yet**. Detailed choices/versions/commands are validated in Phase 1B–1D per `docs/roadmap.md`.

## Current direction (ADR-0001)

- **Client:** Godot 4 + GDScript; web-first PWA; 2D/2.5D.
- **Simulation core:** pure GDScript (`RefCounted`/`Resource`, `step(dt, state)`, no scene-tree dependencies) so it is deterministic-testable and portable later.
- **Scene/view layer:** Godot nodes, `Control` UI, `AnimationPlayer`, `AudioStreamPlayer`, input/touch, parent gate, localization, save.
- **Visual effects:** Godot shaders, `Light2D`, `GPUParticles2D`; GPU/visual layer is not the authoritative simulation.
- **Physics:** Godot Physics 2D for collisions/joints/raycasts; custom rule models for phenomenon-level simulations (buoyancy, shadow/light, heat/melting for MVP modules; future sound/balance when those modules are approved). Do not assume cross-platform physics determinism.
- **Content:** JSON/Resource data + claim ledger + anchor cases; schemas versioned.
- **Language-rich layer (post-MVP/deferred):** not in MVP. If introduced later: data-driven `vi`/`en` word entries + pre-generated audio/caption manifest; rendered by scene/view; optional word-peek trigger; **no runtime TTS/network, no speech recognition, no child voice capture**.
- **Web:** Godot web export (GDScript, Compatibility/WebGL2) + PWA manifest/service worker; **test bridge only in debug/test builds**.
- **Backend:** none in MVP; **Phase 4B** (optional stream) Rust `axum`/Tokio room server for turn-based invite-only co-op; no free chat/voice.
- **Rust:** optional CLI validators/asset ledger; native GDExtension only for profiling-proven heavy simulation later. **No Rust GDExtension on web MVP.**

## Layer diagram

```text
[Content packs: JSON/Resource + claim ledger + anchor cases]
        ↓
[Simulation core: pure GDScript, step(dt, state), no SceneTree]
        ↓
[Godot scene/view: Node2D/Control UI, AnimationPlayer, AudioStreamPlayer,
 touch/input, parent gate, accessibility, l10n, save]
  + shader / Light2D / GPUParticles2D visual effects
        ↓
[Godot web export (WebGL2/Compatibility) + PWA wrapper]
        ↓ Phase 4B (legal + validated need only; optional stream)
[Godot client] ──WSS──> [Rust axum/Tokio room server, turn-based,
                        ≤4 players, room code, no chat/voice]
```

## Module boundaries

| Layer | Owns | Must not own |
|---|---|---|
| Simulation core | Rules, state transitions, anchor cases, deterministic step | Scene nodes, rendering, audio playback, platform APIs |
| Scene/view | Presentation, animation, input, audio, UI/accessibility, parent gate | Hidden business rules not in simulation spec |
| Content data | Material tables, dialogue graphs, anchor cases, sources/claims | Untracked magic numbers in code |
| Verification harness | Tests, artifacts, traceability, log checks, visual/perf | Production runtime behavior |
| Test bridge (debug-only) | Semantic state/commands for E2E tests | Production exposure/PII |

## Security/privacy

- Local-first profiles; no child accounts/PII; no third-party analytics/ads in MVP.
- Parent gate for settings/purchases/external links/invites; no network calls in MVP beyond static asset loading.
- If a post-MVP language layer is introduced, its audio must be generated at build time and bundled; no runtime third-party calls, no child voice recording/speech recognition; language preference stored locally.
- Test bridge disabled/removed in production builds; no secrets in client; secure headers/CSP for PWA.
- Server authoritative if/when co-op launches; validate allowlisted messages, rate limit, tokens, log scrubbing.

## Open architecture questions

- PWA wrapper approach and service worker caching strategy.
- Local save persistence on iOS web storage.
- Whether any module ever needs Rust native GDExtension (profiling-driven only).
- Whether/when to pursue the post-MVP language-rich layer (deferred; validate with real children after MVP).

**Resolved in S0a:** Godot **4.7.2-stable** and GUT **9.7.1** are pinned for the bootstrap; Playwright 1.66.1 covers the web smoke. The Godot 4.8 upgrade path remains a future change that must revalidate the test runner and web export. MCP and other editor plugins are not adopted in S0a.

## Related documents

`docs/roadmap.md`, `docs/architecture/adr/ADR-0001-godot-first-mvp.md`, `docs/testing/verification-harness.md`, `docs/way-of-working.md`, `docs/development-environment.md`, `docs/researchs/phase-0-deep-research.md`.

## Changelog

- 2026-12-19 — v2: added language layer; v3: room code wording; v4: moved language layer to post-MVP, clarified MVP simulation scope (sound/balance future).
- 2026-12-21 — v5: recorded S0a bootstrap skeleton and pinned Godot 4.7.2 / GUT 9.7.1 / Playwright 1.66.1; linked `docs/development-environment.md`; removed the resolved Godot-version question.
- 2026-12-25 — v6: recorded S0b harness-only pilot/debug bridge under `verification/`, excluded from release; production feature runtime remains absent.