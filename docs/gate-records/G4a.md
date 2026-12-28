# Gate Record — G4a (1D Engineering Feasibility Spikes S2/S3/S4)

- **Date:** 2026-12-28
- **Gate:** G4a — web/device load/FPS/RAM; simulation frame time; offline/save with iOS storage fallback (`docs/roadmap.md`)
- **Decision:** **PENDING — evidence prepared; not passed, not failed by the owner**
- **Status:** Draft record for product-owner review. No approval, no G4a pass, and no 1D completion is claimed.
- **Scope:** Phase 1D engineering feasibility spikes only. No production FEAT-001/FEAT-004 code, no production PWA/save/audio, no child playtest, no Rust/Bevy fallback implementation.

## 1. Commands and tools

```bash
npm run spike:1d:test
GODOT_BIN="<pinned-godot>" npm run spike:1d
GODOT_BIN="<pinned-godot>" npm run export:web
GODOT_BIN="<pinned-godot>" npm run spike:1d:release
npm run spike:1d:curate -- <run-dir>
```

Observed: Node.js `v22.22.2`, Godot `4.7.2.stable.official.ed1daf0bf`, `@playwright/test` `1.66.1`, Chromium `161.0.8219.4`, Windows 11 build `10.0.26300`, AMD Ryzen 5 7500F, 16 GB RAM, NVIDIA GeForce RTX 5060 (ANGLE/D3D11), headed Chromium. No paid service, network call, external asset, or new package.

## 2. Evidence

- **Retained run:** `20261228T150944082Z-f1b1` (raw under ignored `artifacts/spikes/1d/20261228T150944082Z-f1b1/`).
- **Curated sanitised evidence:** `docs/gate-records/evidence/G4a/` — `s2.json`, `s3.json`, `s4.json`, `criteria-index.json`, `release-isolation.json`, selected screenshots under `screenshots/`.
- **Protocol, reports, memo:** `docs/feasibility/1d/` (`protocol.md`, `S2-godot-web-baseline.md`, `S3-gdscript-simulation.md`, `S4-pwa-offline-save.md`, `decision-memo.md`).
- **Traceability:** no acceptance criterion verified; no feature spec or traceability map changed.

## 3. Criteria snapshot

| Criterion | Status | Key measured value |
|---|---|---|
| S2 desktop 60 FPS | **PASS (measured)** | Mean 60.00/60.00/60.00 FPS; p50 16.7 ms, p95 16.8 ms, max 17.1 ms; 0 frames >20 ms; 3 runs; 60 Hz cadence; scene content valid; earlier sessions saw 57.06–57.13 FPS |
| S2 local start/tap | PASS (measured) | Ready 2.50–2.53 s; tap-to-gameplay 2.8–3.3 ms (page-side pointerdown capture) |
| S2 4G load | UNKNOWN / proxy miss | 11.37 / 11.35 / 11.39 s vs ≤10 s; real 4G untested |
| S2 audio unlock | PASS (desktop Chromium) | Visible/focused raw Chromium: suspended → running on first tap; gesture activated, no probe errors; audible/mobile untested |
| S2 RAM | UNKNOWN | Process-tree working-set delta 324,517,888 bytes; no budget |
| S2 mobile FPS/load | UNKNOWN | No physical devices |
| S3 benchmark validity | PASS | Invariants and finite samples; native + web |
| S3 frame cost | UNKNOWN — no budget | Web 1× worst p95 2.30 ms (13.8% of 60 FPS); target workloads ≤1.80%; 4× proxy 8.50 ms (51.0% of 60 FPS) |
| S4 offline reload | PASS (Chromium, localStorage backend) | Server unreachable + offline; document from service worker; counter restored |
| S4 save restore | PASS (Chromium) | localStorage and user:// survived reload and browser reopen (user:// after a 1 s post-save dwell); user:// is labelled `saved_pending_sync` until reload; immediate reload lost a value in an earlier pre-label run; background/freeze lifecycle was not tested |
| S4 pending reload | PASS (honest status) | localStorage immediate reload survived; user:// showed `saved_pending_sync` and survived the retained run; an earlier pre-label run lost it, so immediate user:// durability is not claimed |
| S4 denied write | PASS local / UNKNOWN userfs | localStorage throw → usable + not_saved; userfs only app-injected fault |
| S4 cleared storage | PASS save-only reset / limitation full clear | Safe zero after save-key/IDB clear; full site clear loses offline too |
| S4 iOS/Home Screen | UNKNOWN | Not tested |

## 4. What is not claimed

- No G4a pass, no 1D Done, no G5/later phase status change.
- No mobile/real-device, real-4G, iOS/Safari, installed-PWA, or audible-output result.
- No production performance, memory, save, PWA, simulation, or accessibility validation; the spike workload and assets are synthetic.
- No FEAT-001/FEAT-004 acceptance criteria, `MAN-SCI-001`, or human review signoff.

## 5. Owner decisions required

The full list and recommendation are in [`decision-memo.md`](../feasibility/1d/decision-memo.md). In short: decide whether to run a focused S2 follow-up (confirm display/foreground and reduce/defer initial payload) before G4a; provide real device coverage or explicitly narrow the gate; approve any RAM/simulation budgets; accept complete-storage-clear semantics; and choose the next action after G4a.

## 6. Release-isolation evidence

- Root `build/web` scan: 9 files, 39,833,568 bytes, **0 spike markers**; build digest `c5adada4da3a5081e907029f5736a9eeefae6854c5d74a5bf7556a5aae41b526` (recorded in `release-isolation.json`).
- Browser probe: all 15 spike globals (`__s2Probe`, `__s2State`, `__s2Update`, `__s2SampleFps`, `__s2AudioStates`, `__s3Done`, `__s3Result`, `__s4Bridge`, `__s4Backend`, `__s4Events`, `__s4State`, `__s4Pwa`, `__s4Update`, `__s4Persist`, `__lanternVerify`) are `undefined`; no service-worker controller or cache keys; canvas present; 0 external requests, page errors, or console errors.
- No root export preset was edited; `.gdignore` files at `spikes/1d/`, `artifacts/`, and `docs/gate-records/evidence/` keep spike code and evidence screenshots out of Godot imports, and the artifact scan verified the exported build.
- The scan was rerun after the final `npm run export:web`; curation copies that report afterward and the recorded build digest was checked against `build/web`. An earlier scan caught stale generated dev assets that had been imported before `artifacts/` was ignored; the dev artifacts were removed, `.gdignore` was added at `artifacts/`, and the root project was re-exported. This check is the reason the artifact-level proof exists rather than trusting directory settings alone.
