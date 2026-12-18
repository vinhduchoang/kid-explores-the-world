---
id: ADR-0001
title: "Godot 4 + GDScript for the $0 web-first MVP; Rust for backend/CLI/native later"
status: accepted
date: 2026-12-18
deciders: [project-owner]
related: [PRODUCT-BRIEF, GAME-DESIGN, ARCH-OVERVIEW, VERIFY-HARNESS]
---

# ADR-0001 — Godot-first MVP, Rust in supporting roles

## Context

- The game is a 2D/2.5D, web-first educational experience for ages 4–6, built by a small team using coding agents, with **MVP target $0 cash** and free/CC0 assets.
- Original direction was Rust-first for speed/security/portability. Research showed Bevy has no full editor, less mature UI/accessibility/mobile, frequent breaking changes, and no console support; Godot offers a full editor, UI/animation/audio/export, free MIT license, and stronger mobile/console path.
- However, Godot + `godot-rust` GDExtension has **experimental web export**; putting Rust in the web MVP client would add risk.
- Simulation scope is phenomenon-level (buoyancy, light/shadow, melting/freezing, sound, balance), small object counts — GDScript plus Godot’s C++ engine is sufficient; heavy/deterministic simulation is not yet needed.
- Verification/TDD and coding-agent automation favor a responsive editor, headless tests, and web E2E tooling.

## Decision

1. Use **Godot 4 + GDScript** for the MVP client, UI, animation, audio, web export.
2. Keep simulation logic in **pure GDScript** modules decoupled from the scene tree.
3. Use **Rust** later where it has clear leverage:
   - Phase 4B `axum`/Tokio room server for turn-based co-op (optional stream; if legal/safety validated).
   - Optional CLI for anchor-case/content validation, lint, license ledger.
   - Native GDExtension for heavy/deterministic simulation only if profiling proves need on desktop/mobile.
4. Do **not** use Rust GDExtension in the web MVP.
5. Keep **Bevy 0.20 + Rust** as fallback if “Rust-first client” becomes a hard requirement or if Godot web/device spike fails.

## Consequences

**Positive:** fast MVP iteration; full editor/UI/animation; $0; free assets; strong mobile/console future path; simpler coding-agent workflow; TDD-friendly.

**Negative/risks:** Rust is no longer the client’s core language (must be communicated); Godot web export size/perf still needs spike; Godot physics not assumed deterministic cross-platform; Rust integration later requires native GDExtension or backend work; team must maintain clear simulation/view boundaries.

## Alternatives considered

- **Bevy 0.20 + Rust:** rejected for MVP due to productivity/UI/mobile/console/churn risks; retained as fallback.
- **Godot + godot-rust GDExtension for MVP:** rejected because web export is experimental; may be used native later.
- **Macroquad:** too limited for full UX/content pipeline.
- **Custom wgpu:** too costly for small team.

## Follow-ups / gates

Canonical phase/gate plan: `docs/roadmap.md`.

- **Phase 1B (S0a):** environment bootstrap.
- **Phase 1C (S0b):** verification harness walking skeleton.
- **Phase 1D / S2:** Godot web/device baseline (size/load/FPS/touch/audio/parent gate).
- **Phase 1D / S3:** GDScript simulation profiling/anchor cases.
- Confirm Godot version compatibility with GUT/GdUnit4/MCP; pin version.
- Revisit decision only via a new ADR.