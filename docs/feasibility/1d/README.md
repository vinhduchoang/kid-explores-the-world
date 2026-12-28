---
id: FEAS-1D-README
title: "Phase 1D feasibility evidence — README"
status: draft
version: 1
owner: engineering
last_updated: 2026-12-28
---

# Phase 1D feasibility evidence (S2/S3/S4)

This directory holds the reproducible engineering spike evidence for G4a. It is **not a gate approval** and grants no acceptance-criterion credit. The spikes are throwaway projects under `spikes/1d/`, excluded from the game and from `npm run verify`; no production FEAT-001/FEAT-004 code, save schema, PWA, or audio was added.

## Documents

- [`protocol.md`](protocol.md) — pre-registered scenarios, sample sizes, proxy profiles, validity controls, and the dated S2 FPS clarification.
- [`S2-godot-web-baseline.md`](S2-godot-web-baseline.md) — Godot web scene, load/FPS/memory, audio/touch and layout.
- [`S3-gdscript-simulation.md`](S3-gdscript-simulation.md) — synthetic pure-GDScript scaling probes.
- [`S4-pwa-offline-save.md`](S4-pwa-offline-save.md) — PWA/offline/save behavior and limitations.
- [`decision-memo.md`](decision-memo.md) — G4a criteria matrix and owner decisions; the gate remains pending.

## Retained run

- **Run ID:** `20261228T150944082Z-f1b1`
- **Raw ignored directory:** `artifacts/spikes/1d/20261228T150944082Z-f1b1/` (not committed)
- **Curated sanitised evidence:** `docs/gate-records/evidence/G4a/`
- **Release-isolation check:** `docs/gate-records/evidence/G4a/release-isolation.json` (root `build/web`, 9 files, 0 spike matches, spike globals absent)

## Commands

```bash
npm run spike:1d:test
GODOT_BIN="<pinned-godot>" npm run spike:1d:s2
GODOT_BIN="<pinned-godot>" npm run spike:1d:s3
GODOT_BIN="<pinned-godot>" npm run spike:1d:s4
GODOT_BIN="<pinned-godot>" npm run spike:1d
GODOT_BIN="<pinned-godot>" npm run export:web
GODOT_BIN="<pinned-godot>" npm run spike:1d:release
npm run spike:1d:curate -- <run-dir>
```

`spike:1d` runs S2, S3 and S4 serially into one run directory and writes `index.json`; it does not run or modify S0a/S0b checks. Raw runs and browser profiles are ignored under `artifacts/spikes/1d/`; `artifacts/` is marked `.gdignore` by the spike runner so the root Godot project cannot import spike builds. Selected evidence is copied by `spikes/1d/tools/curate-evidence.mjs` using an explicit allowlist and path redaction; `spike:1d:release` records the root build digest and checks the service-worker/cache and all spike globals are absent. Gate evidence screenshots are ignored by Godot through `docs/gate-records/evidence/.gdignore`.

## Pinned toolchain observed

- Godot `4.7.2.stable.official.ed1daf0bf`
- Node `v22.22.2`
- `@playwright/test` `1.66.1`, Playwright-managed Chromium (Chrome for Testing) `161.0.8219.4`
- Host: Windows 11 build `10.0.26300`, AMD Ryzen 5 7500F, 16 GB RAM, NVIDIA GeForce RTX 5060 (ANGLE/D3D11), headed Chromium
- No paid tool, service, account, network request, external asset, or new package was used. Placeholder textures/audio/icons are generated originals.

## Evidence kinds

- `measured` — direct observation in the stated environment (desktop Chromium unless stated). Only this can pass a desktop criterion.
- `emulated` / `proxy` — resized viewport, touch tap, CDP throttle, fault injection, or process-memory proxy. These cannot pass mobile/iOS/real-network criteria.
- `manual` — human observation (none was performed for audible output).
- `unverified` — no hardware or observation; remains `unknown`.

## Not covered

Physical Android/iOS devices, mobile browsers, real 4G networks, GPU/VRAM internals, iOS Safari storage eviction, installed Home Screen launch, audible sound quality, production art/voice content, FEAT-001 simulation values or acceptance criteria, and any G4a/G5 decision. Reports repeat the relevant gap next to each result.
