---
id: FEAS-1D-MEMO
title: "Phase 1D engineering feasibility — G4a decision memo"
status: draft
version: 1
owner: engineering
last_updated: 2026-12-28
---

# Phase 1D engineering feasibility — G4a decision memo

- **Date:** 2026-12-28
- **Status:** **evidence prepared; G4a not passed — owner decision pending**
- **Evidence run:** `20261228T150944082Z-f1b1` (`docs/gate-records/evidence/G4a/`)
- **Scope:** S2 web baseline, S3 GDScript scaling, S4 PWA/offline/save. This memo does not approve G4a, 1D, or any later phase, and no acceptance criterion is verified.

## Bottom line

**Do not mark G4a passed.** The spikes show a credible path for Godot/GDScript, with working audio unlock, local start flow, low simulation compute at target scale, and working offline/save in desktop Chromium. The retained S2 run met the literal desktop 60 FPS target, but the load proxy still missed; several device classes also remain missing:

- Desktop Chromium averaged **60.00 FPS** in the retained run at a 60 Hz observed rAF cadence; p95 was 16.8 ms with zero frames >20 ms. Earlier retained sessions on the same host averaged **57.06–57.13 FPS** at 57–58 Hz, so 60 FPS is not stable across sessions.
- The declared **4G-shaped proxy load was 11.35–11.39 s**, above the 10 s target, for a 9.5 MB Brotli transfer of a ~40 MB build. Real 4G and mobile CPU were not tested.
- **Mobile FPS/load, iOS storage, Home Screen launch, and real eviction are unverified.** There is no physical Android/iOS device in this environment.
- Simulation scaling is encouraging at 1× but has no approved share-of-frame budget, and the 96×96 grid stress probe reached 51.0% of a 60 FPS frame under a 4× CPU-throttle proxy.

**Recommendation: conditional technical go — keep Godot/GDScript, do not pivot engines on this evidence, and run a focused S2 follow-up before asking for G4a.** The load-proxy miss and desktop session variance are real and must not be relabelled as passes. If the follow-up still misses, revisit the Bevy/hybrid fallback through the roadmap's stop/pivot path.

## G4a criteria matrix

| G4a element | Status | Evidence and reason |
|---|---|---|
| Web/device load budget | **UNKNOWN / proxy miss** | Desktop local ready 2.50–2.53 s. CDP 4G-shaped proxy 11.35–11.39 s vs ≤10 s, 9,515,220 bytes transferred. Real 4G/mobile untested. |
| Desktop FPS (60) | **PASS (measured)** | Retained run mean 60.00/60.00/60.00 FPS; p50 16.7 ms, p95 16.8 ms, max 17.1 ms; 0 frames >20 ms; 3 runs; 60 Hz cadence. Earlier sessions showed 56.97–57.22 FPS at 57–58 Hz cadence. |
| Mobile FPS (≥30) | **UNKNOWN** | No phone/tablet hardware; touch/layout emulation only. |
| RAM budget | **UNKNOWN** | Process-tree working-set delta 324,517,888 bytes (proxy, browser overhead included; no approved budget). |
| Audio after one tap | **PASS — desktop Chromium only** | Visible/focused raw Chromium: suspended AudioContext → running after first tap; gesture activated; scene and audio started. Audibility not human-checked; mobile unknown. |
| UI not obscured | **PARTIAL / emulated** | Desktop, phone, and tablet rectangles inside viewport with no HUD/status overlap and touch starts; no real device safe-area/text-scaling check. |
| Simulation anchor/frame time | **UNKNOWN — no budget; encouraging at 1×** | Web 1× worst 96×96 grid p95 2.30 ms = 13.8% of a 60 FPS frame; target workloads ≤1.80%; 4× CPU proxy worst 8.50 ms = 51.0% of a 60 FPS frame. Synthetic kernels only. |
| Offline/save works with iOS fallback | **PARTIAL — Chromium working; iOS unknown** | Offline reload via worker after server stopped; both save backends restore across reload and browser reopen after a user:// post-save dwell; localStorage denial handled; clear-save resets safely. user:// is labelled saved_pending_sync until reload and immediate reload lost a value in an earlier pre-label run; no background/freeze lifecycle transition was exercised. iOS/Safari, real eviction, install launch, and browser-level userfs denial unverified; complete clear loses everything. |

## What the evidence supports

- A Godot web build can load a 300-sprite scene, unlock audio on a first tap, and run at the observed 60 Hz display cadence with no frames over 20 ms in the tested session; earlier sessions saw 57 FPS.
- GDScript compute for 64 bodies and 32×32 grid steps is far below one frame at 1×; even 512 bodies and 96×96 grid stress fit at 1×. No Rust/GDExtension/shader fallback is justified for that envelope.
- A simple service worker can serve the full build offline, and trivial saves restore across reload and browser reopen in Chromium when user:// data is given a post-save dwell. Immediate reload of unconfirmed user:// data is not guaranteed and lost a value in an earlier pre-label run; background/hidden and freeze lifecycle behavior was not exercised. A rejected write can remain usable with an honest `not_saved` state.
- Spike code stayed out of the root release: 9 release files scanned, **0 spike markers**, no spike globals in the loaded page, no external requests or errors. `.gdignore` and the artifact-level proof both passed; no root export preset was edited.

## What cannot be claimed

- 60 FPS on desktop, ≥30 FPS on mobile, ≤10 s on real 4G, or any RAM budget.
- iOS/Safari storage persistence or fallback, installed PWA/Home Screen offline launch, or retention after complete storage clearing.
- Any FEAT-001/FEAT-004 simulation value, anchor case, science/education claim, or acceptance criterion; none were implemented or verified. No child playtest or human review occurred here.

## Owner decisions requested

1. **S2 follow-up before G4a or accept a documented exception?** Recommended: run a small focused follow-up first — confirm the 60 Hz+ display/foreground condition and reduce or defer initial web payload/startup, then rerun S2. Do not call 57 FPS or 11.4 s a pass.
2. **Device coverage:** provide at least one real Android/mid-range and one iPhone/iPad for S2/S4, or explicitly narrow G4a scope and carry those gaps as launch risks. Recommended: obtain device evidence before G4a rather than waiving mobile/iOS criteria.
3. **Budgets:** approve a numeric RAM budget and a simulation share-of-frame budget (or keep them unknown); the spike proposes no approved numbers.
4. **Save semantics:** accept that complete storage clearing is an unrecoverable reset, and require honest saved/not-saved UI; choose a primary storage backend only after iOS testing. Do not treat localStorage and `user://` as redundant.
5. **Next action after G4a:** if the owner accepts the evidence after follow-up, proceed to the parallel 1E content/UX and 1F legal work and then G5; do not start Phase 2 FEAT-001 production before the relevant specs, `MAN-SCI-001`, and G5. If the follow-up still misses 60 FPS/10 s, authorize a time-boxed fallback evaluation (Bevy/hybrid) rather than implementing a pivot implicitly.

## Traceability

All spike findings are advisory engineering evidence. This work adds no acceptance-criterion credit, changes no feature spec, and does not modify `verification/traceability-map.json`. The gate record `docs/gate-records/G4a.md` remains pending.
