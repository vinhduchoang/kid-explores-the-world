---
id: FEAS-1D-S3
title: "S3 — GDScript simulation scaling"
status: draft
version: 1
owner: engineering
last_updated: 2026-12-28
---

# S3 — GDScript simulation scaling

- **Run:** `20261228T150944082Z-f1b1`
- **Evidence:** `docs/gate-records/evidence/G4a/s3.json`
- **Scope:** two synthetic pure-GDScript kernels — body force integration and a 2D grid step — not FEAT-001 anchor cases and not science validation. No approved simulation value, AC, or save data is involved.
- **Verdict:** **GDScript is sufficient for the tested target workloads at 1× desktop Chromium; no engine/Rust/shader pivot is justified by this evidence.** A 96×96 grid stress workload rises to ~10–14% of a 60 FPS frame at 1× and ~51% under a labelled 4× CPU throttle; mobile and real module algorithms remain unverified. No share-of-frame budget is approved, so the gate criterion remains unknown.

## Method

- `spikes/1d/s3-sim/`: pure `RefCounted` kernels, fixed `dt=1/60`, fixed seed `20261228`, preallocated `PackedFloat64Array`s, no scene-tree access. A body-object baseline measures data-layout sensitivity.
- Workloads: 64 typed bodies (target), 512 typed bodies (stress), 64-object bodies (target baseline), 32×32 grid (target), 96×96 grid (stress). One batch = 25 samples; bodies sample 10 steps each, grids sample 2. Web uses 2 batches; native headless uses 1 reference batch. A no-op loop measures timing overhead.
- Validity: within-platform repeat checksums match, different seeds differ, all values finite, and p95/max timing samples must be above timer resolution (a selftest rejects a zero-timing result). First-batch native/web checksums matched exactly in this run (delta 0 for all five), but equality across platforms is not assumed.
- Web: release Web export in headed desktop Chromium 161 on Windows 11 (RTX 5060); the 4× CPU-throttle pass is a CDP sensitivity proxy, not a phone. Native: Godot 4.7.2 editor binary headless, reference only. Environment and all sample arrays are in `s3.json`.

## Results — per-step compute, microseconds

| Workload | Native headless p50/p95 | Web 1× p50/p95 (run A) | Web 1× p95 share of 16.67 ms | Web 4× p95 | Web 4× p95 share of 16.67 ms |
|---|---:|---:|---:|---:|---:|
| 64 typed bodies | 9.7 / 11.1 | 20 / 30 | 0.18% | 110 | 0.66% |
| 512 typed bodies | 79.4 / 82.6 | 100 / 170 | 1.02% | 560 | 3.36% |
| 64 object bodies | 22.1 / 27.6 | 40 / 40 | 0.24% | 220 | 1.32% |
| 32×32 grid | 190 / 200 | 200 / 250 | 1.50% | 1,050 | 6.30% |
| 96×96 grid | 1,171.5 / 1,242.5 | 1,600 / 1,700 | 10.20% | 7,900 / 8,500 | 51.00% |

- Web 1× run B was slower: 96×96 p95 **2,300 µs (13.8% of 60 FPS, 6.9% of 30 FPS)**; 512 bodies 210 µs; 32×32 300 µs.
- Max web 1× p95: **2,300 µs (13.8% of 16.67 ms; 6.9% of 33.33 ms)**. Max web 4× p95: **8,500 µs (51.0% of 16.67 ms; 25.5% of 33.33 ms)**, from the 96×96 grid stress.
- The object baseline is higher than the typed-array cost for the target body count (11.1 vs 27.6 µs native p95; 30 vs 40 µs web p95).
- Per-workload sample count is 25 per batch; invariants and all sample arrays are retained in `s3.json`.

## Interpretation and limits

The target workloads (64 bodies, 32×32 grid) use a small fraction of a frame at 1× in desktop Chromium; even the 512-body and 96×96 stress cases fit inside a 60 FPS frame at 1×. The 4× CPU proxy leaves the 96×96 grid at roughly 51% of a 60 FPS frame and about 25.5% of a 30 FPS frame, which is a warning for mobile but not a mobile measurement. Rendering, audio, UI, GC under real state, scene-tree glue, and future approved module algorithms are excluded.

There is no approved simulation share-of-frame budget. The criterion is therefore `unknown` despite the low measured costs; the memo may propose an allocation. Native headless timings are not predictive of web performance and are reported only as a reference. This is not a substitute for FEAT-001 anchor cases, `MAN-SCI-001`, or any acceptance criterion.

## Recommendation

Continue with pure GDScript for the scoped MVP simulation approach. Do not add a shader/GPU or Rust native fallback for these workloads. Re-profile with the real module kernel and a real mobile device when available; if the 96×96-scale grid or a real algorithm exceeds the owner-approved share on target hardware, revisit the fallback then.
