---
id: FEAS-1D-S2
title: "S2 — Godot web/device baseline"
status: draft
version: 1
owner: engineering
last_updated: 2026-12-28
---

# S2 — Godot web/device baseline

- **Run:** `20261228T150944082Z-f1b1` (retained); scenario and protocol: [`protocol.md`](protocol.md)
- **Evidence:** `docs/gate-records/evidence/G4a/s2.json`, screenshots under `docs/gate-records/evidence/G4a/screenshots/`
- **Scope:** throwaway Godot 4.7.2 web export with a synthetic 300-sprite 2D scene, generated placeholder assets, UI, one tap-to-start target, and one audio stream. Not production gameplay or art.
- **Verdict:** **desktop FPS met the literal 60 FPS target in this run (60.00 FPS, p95 16.8 ms)**; web load under the declared 4G-shaped proxy missed 10 s (~11.4 s). Audio unlock, start flow, and local load worked. Mobile, real 4G, and iOS remain unverified. An earlier retained session on the same host measured 56.97–57.22 FPS at a 57–58 Hz cadence, so the result varies with the display/session; no G4a pass is claimed.

## Method

- Standalone project `spikes/1d/s2-web/`; 300 `Sprite2D`s, 6 distinct 512×512 generated textures, 1 generated WAV tone, HUD controls with Vietnamese diacritics, full-screen tap target, and 1280×720 logical canvas. `scenario.json` fixes the workload; generated assets total **2,560,711 bytes** (manifest hashes in `s2.json`). Build digest: `ec7f220f6a29fad7838699a36b60248c6aca2ed68d7f107e3cab06f8f91b2944` (10 files, including copied `probe.js`).
- "Ready" means the first interactive start screen, not Godot's engine-ready callback; tap-to-gameplay is measured from the page-side `pointerdown` capture timestamp to Godot's started callback.
- Hosted by a loopback static server with precompressed Brotli; headed Chromium 161.0.8219.4 on Windows 11, RTX 5060 via ANGLE/D3D11, Node 22.22.2. Audio gating was tested in raw Chromium (no Playwright automation activation) under `--autoplay-policy=document-user-activation-required`; Playwright runs were not used as evidence for gesture gating.
- Full details, samples, flags, and limitations are in `s2.json`.

## Measured results — Windows 11 desktop Chromium

| Criterion | Result | Evidence kind | Notes |
|---|---|---|---|
| Desktop FPS target 60 | **PASS** — mean **60.00 / 60.00 / 60.00 FPS**; p50 16.7 ms, p95 16.8 ms, max 17.1 ms, 0 frames >20 ms | measured | Three 10 s samples (n=600/600/600 after 2 s warm-up); in-page observed rAF cadence 60 Hz; 305 draw calls, 14,829,169 texture-memory bytes, scene content valid; no foreground loss during sampling. Earlier sessions observed 56.97–57.22 FPS at 57–58 Hz cadence. |
| Start screen / first tap | **PASS** — local ready 2.50–2.53 s; tap-to-gameplay 2.8–3.3 ms | measured | Mouse pointerdown → scene started; 300 sprites, 305 draw calls reported. |
| Audio after one tap | **PASS for unlock** — visible/focused raw Chromium AudioContext `suspended` before tap, `running` after; gesture activated, audio started/playing, no probe errors | measured | Audibility/manual listening was not performed; mobile audio unverified. |
| Emulated 4G load target ≤10 s | **UNKNOWN** — 11.37 / 11.35 / 11.39 s | proxy | CDP 9 Mbps down, 1.5 Mbps up, 170 ms added RTT, cold cache, HTTP/1.1 + Brotli; 9,515,220 transferred bytes / 9 requests. Real 4G and mobile CPU are untested. |
| RAM budget | **UNKNOWN** — process-tree working set 663,179,264 → 987,697,152 bytes (delta **324,517,888 bytes**, 12 → 13 processes) | proxy | Visible/focused page, dedicated profile before load vs 10 s after start; includes browser overhead, excludes GPU/VRAM/driver internals. No threshold is approved. |
| Phone/tablet layout and tap | **UNKNOWN** — phone 390×844 @2 and tablet 1024×768 @2: scene started by touch (3.4 ms phone, 2.9 ms tablet), HUD/status rects inside viewport, no rect overlap, AudioContext running | emulated | Desktop Chromium touch/viewport only; screenshots retained. Fixed 1280-wide canvas makes the phone HUD text tiny (~7 CSS px) and leaves much of portrait height empty; not a mobile layout pass. Logical target sizes were 1280×2770 and 1280×960; safe areas and real touch behavior unverified. |
| Mobile ≥30 FPS / mobile load | **UNKNOWN** | unverified | No physical Android, iPad, or iPhone; no mobile browser. |

## What this means

The synthetic scene averaged 60.00 FPS on this retained run at a 60 Hz observed rAF cadence (p95 16.8 ms, no >20 ms frames), with audio gated by the first tap and a ~3 ms tap-to-start response; earlier retained sessions on the same host measured 56.97–57.22 FPS at 57–58 Hz, so desktop 60 FPS is not stable across sessions. The 4G-shaped proxy missed the 10 s target by about 1.3–1.4 s, with ~9.5 MB transferred for a 38 MB WASM/engine payload plus placeholder assets. Neither is evidence for a mobile device.

Limits of the evidence: synthetic placeholders omit shaders, particles, voice/subtitles, production art, and real interactions; memory is a process-tree proxy (the pre-registered COI page-memory diagnostic was not run, per the protocol amendment, so no browser page-memory figure is claimed); the 4G profile does not slow CPU/GPU or TLS; layout screenshots are desktop emulation; audio unlock does not prove audibility; scene-content validity uses engine draw-call/texture-memory counters (no independent pixel-diff baseline).

## Recommendation

**Do not mark G4a's load criterion passed or pivot engines yet.** The load result is a near-miss requiring a focused follow-up: reduce or defer the initial 38 MB engine payload or otherwise bring the 4G-shaped load under 10 s, and repeat FPS on a confirmed 60 Hz+ foreground display in an independent session. Mobile/real-device gaps need either hardware or an explicit owner scope decision.
