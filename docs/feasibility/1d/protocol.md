---
id: FEAS-1D-PROTOCOL
title: "Phase 1D feasibility protocol (pre-registered)"
status: draft
version: 1
owner: engineering
last_updated: 2026-12-28
---

# Phase 1D feasibility protocol (pre-registered)

- **Registered:** 2026-12-28, before the first retained spike run.
- **Scope:** S2 Godot web baseline, S3 GDScript simulation scaling, S4 PWA/offline/save. This protocol is not a product specification and creates no acceptance-criterion credit.
- **Change rule:** scenarios, sample sizes, thresholds and proxy profiles below are fixed for this evidence round. Any change is appended as a dated amendment; it is not applied retroactively to an earlier run.

## Evidence rules

- Values are `measured` only when taken directly in the stated environment. Device-shaped viewports, touch, CDP network/CPU throttling, fault injection and the 4G profile are `emulated` or `proxy`. Device classes without that hardware are `unverified`.
- A pass for a device criterion requires direct measurement on that device class. A proxy never becomes a pass. Missing hardware stays unknown.
- `fail` means a directly measured value missed the stated target. `unknown` means no defensible measurement exists or a required budget is unapproved.
- No automatic retries. A run invalidated by a validity control is recorded as discarded with its reason; it is not silently repeated until green.
- Scenario assertions (app ready, taps, audio state, offline load, persistence, fallback) must pass for a run to be retained. A performance miss is still a retained measurement, not a failed harness.

## Validity and negative controls

- Nonblank rendered output, nonzero frame samples, visible/foreground page for FPS, and non-software WebGL rendering for a desktop GPU measurement. Otherwise the FPS run is discarded.
- AudioContext must be `suspended` before the first tap under the activation-required policy; an already-running context invalidates the audio check.
- Offline requires a stopped and proven-unreachable server plus browser offline mode and a service-worker-controlled document. A response not served by the worker invalidates the offline claim.
- A denied write must not produce a saved indicator. A `user://` write is labelled `saved_pending_sync` until a reload confirms it; a reloaded value without a confirmed commit is reported as pending-loss, not success.
- Root-release isolation requires both a static artifact scan and a browser global probe. Spike servers bind loopback only and serve only their run build directory.

## S2 — Godot web baseline

**Workload (`scenario.json`):** 300 moving sprites, 6 distinct generated textures with overlap/z variation, generated bundled audio, a full-screen tap target, HUD/panel controls with Vietnamese diacritics, 1280×720 logical canvas. Assets are declared synthetic placeholders, not production art.

| Scenario | Repetitions | Definition / target |
|---|---:|---|
| Desktop FPS | 3 valid runs | Headed foreground Chromium, 1280×720, DPR 1. Sample 10 s after 2 s warm-up. Target is the research 60 FPS: p95 frame interval ≤ 20 ms and frames over 20 ms ≤ 1% of samples. p50/p95/max, dropped count and display refresh are reported. |
| Desktop close-to-tap | same runs | Ready = first interactive start screen. Tap-to-gameplay = first tap accepted, overlay hidden, scene started. Reported separately. |
| Audio and input | per run | Mouse and emulated touch each start from the start screen; first tap moves AudioContext from suspended to running. Audibility is a manual note, not inferred. Raw audio runs must be visible/focused with empty console errors. **Amendment:** audio gating is evidenced by one raw desktop mouse run only; Playwright runs began with audio already running, and touch audio gating remains unverified. |
| Desktop memory | before/after | Dedicated Chromium profile process-tree working set before load and 10 s after start; browser page memory under COI only as a separate diagnostic. GPU/VRAM excluded. No numeric RAM budget is approved. **Amendment:** the COI page-memory diagnostic was not run in this cycle; only the process-tree proxy is reported, and no browser page-memory claim is made. |
| Emulated 4G load | 3 valid runs | Fresh profile, cache disabled, CDP 9 Mbps down / 1.5 Mbps up / 170 ms added RTT, HTTP/1.1 + Brotli. Target ≤ 10 s to interactive start screen. This is a network-only proxy. |
| Mobile / tablet layout | 1 each | 390×844 DPR 2 and 1024×768 DPR 2 viewports, touch tap, screenshots. Layout evidence only; no mobile FPS/load pass. |

## S3 — GDScript simulation scaling

**Synthetic kernels (not FEAT anchor cases):** (1) body force integration, target 64 bodies / stress 512 bodies; typed-array form plus object-based target baseline; (2) 2D grid diffusion, target 32×32 / stress 96×96 cells. Fixed step, fixed seeds, preallocated buffers.

- Warm-up 10 steps. Each sample is 10 kernel steps for body and 2 for grid; 25 samples per batch, 2 batches for the web primary measurement and 1 batch for native reference. One no-op timing loop per host provides overhead baseline.
- Report per-step p50/p95/max in microseconds, sample counts, scaling, and percent of 16.67 ms (60 FPS) and 33.33 ms (30 FPS) frame budgets. There is no approved simulation share budget; the memo may propose one.
- Web release export in headed desktop Chromium is primary. A 4× CDP CPU-throttle run is a labelled sensitivity proxy, not mobile hardware. Native headless is reference only.
- Validity: identical seeds reproduce checksums within a platform; different seeds differ; all values finite; nonzero samples. Cross-platform bitwise equality is not assumed.

## S4 — PWA, offline and save

- Persistent dedicated Chromium profile per backend. Backends: direct localStorage through JavaScriptBridge and Godot `user://` FileAccess. They are alternatives, not independent redundancy.
- A write is labelled saved only after its defined confirmation: localStorage setItem plus read-back; for `user://`, a file-close/read-back plus any observable browser sync completion. If durability is not observable, the evidence records that limitation and does not infer it.
- Scenarios: first-load service-worker control and complete precache; server stopped and proven unreachable then offline reload via worker; confirmed save → reload; immediate reload after mutation without waiting (pending commit); storage-API write failure; save-key-only clear; full site-data clear (save and offline cache may both vanish); `navigator.storage.persist()` result. **Amendment:** the pre-registered hidden/background/freeze lifecycle scenario was not executed; no lifecycle or background persistence claim is made.
- Chromium installability diagnostics are recorded where exposed; installation, Home Screen launch, iOS/Safari eviction and real quota pressure are unverified.

## Amendments

- **2026-12-28 — S2 desktop FPS target clarification.** The original pass rule checked p95/dropped frames but did not require the mean rate to reach 60. A retained run measured a steady 57.1 FPS in-page while still meeting the p95 rule. The literal target is 60 FPS, so subsequent runs require both the pacing rule and mean ≥ 59.5 FPS; a run below that mean is `fail`, not `pass`. The in-page rAF cadence is reported as observed cadence, not as independent proof of hardware refresh rate. Earlier runs are retained as observed and are not relabelled.
- **2026-12-28 — S2 COI page-memory diagnostic not run.** The pre-registered optional `performance.measureUserAgentSpecificMemory` diagnostic under COOP/COEP was not executed; RAM evidence is the dedicated-profile process-tree working set only, with that proxy limitation. This is recorded as an amendment rather than an implied result.
- **2026-12-28 — S2 audio-gating scope narrowed.** The pre-registered per-run mouse and emulated-touch audio-gating checks were not executed for every run. Audio gating is evidenced by one visible/focused raw desktop mouse run; touch audio gating remains unverified.
- **2026-12-28 — S4 freeze/lifecycle scenario not run.** The pre-registered hidden/background/freeze lifecycle scenario was not executed; the S4 runner exercises reload and browser-restart persistence only, and no background or freeze-loss claim is made.

## Retained runs and evidence

Valid runs are copied into `artifacts/spikes/1d/<run-id>/`. Discarded runs remain there with reasons and are not used in reports. Committed evidence under `docs/gate-records/evidence/G4a/` is allowlisted and sanitised; absolute host paths become `[redacted]`, and no browser profiles or temporary directories are copied.
