---
id: FEAS-1D-S4
title: "S4 — PWA, offline, and save"
status: draft
version: 1
owner: engineering
last_updated: 2026-12-28
---

# S4 — PWA, offline, and save

- **Run:** `20261228T150944082Z-f1b1`
- **Evidence:** `docs/gate-records/evidence/G4a/s4.json`, `screenshots/s4-offline-reload.png`
- **Scope:** throwaway Godot app wrapped in a basic manifest/service worker, with a trivial counter save (not a product save schema). Chromium 161 on Windows 11 only.
- **Verdict:** **offline reload and save/restore work in desktop Chromium after a post-save dwell for `user://`**; a rejected localStorage write shows `not_saved` without crashing, and an immediate reload of unconfirmed `user://` data can lose it. **iOS/Safari, Home Screen installation, real eviction, and a browser-level IndexedDB denial remain unverified.** Progress cannot be retained after complete site-data clearing.

## Method

- Standalone `spikes/1d/s4-pwa/` exports a tiny Godot app with a large +1 button and a save-status indicator. Backends: direct `localStorage` via JavaScriptBridge, or Godot `user://` FileAccess. They are alternatives, not independent backups; both live in origin storage.
- `spikes/1d/tools/pwa-wrap.mjs` generates a manifest, 192/512 PNG icons, and a worker that precaches all 12 non-worker exported/added files plus the root entry (13 cache entries). The build is served from loopback; Playwright uses a persistent Chromium profile per scenario.
- Offline validity requires stopping the local server, proving it unreachable with a request, then setting the browser offline and asserting the document response came from the service worker. Full site-data clear is a separate destructive case.

## Results

| Scenario | Result | Evidence |
|---|---|---|
| Service worker control and precache | PASS — all 12 non-worker build files cached plus root `./` (13 cache entries); registration ready and page controlled | measured, Chromium |
| Chromium installability diagnostic | No diagnostic errors (2 runs); **not** an actual install launch | measured diagnostic only |
| Offline reload after first load | PASS — localStorage backend; server unreachable, browser offline, document `fromServiceWorker=true`, app ready with counter 1 | measured, Chromium tab |
| localStorage persistence | PASS — counter 1 after reload and browser reopen | measured, Chromium |
| `user://` persistence | PASS — counter 1 after reload and browser reopen following a 1 s post-save dwell; file close + read-back, labelled `saved_pending_sync` until reload | measured, Chromium |
| Background / OS suspension / freeze | UNKNOWN — no hidden/background or freeze transition was exercised in this cycle | unverified |
| Rejected localStorage write | PASS — injected `QuotaExceededError` on `setItem`; app stayed usable, `not_saved`, no uncaught error | measured fault injection |
| Rejected `user://` write | UNKNOWN — app-level fault flag produced `not_saved`; real browser IndexedDB denial was not established | emulated / app-injected |
| Cleared save only | PASS — save-key/IndexedDB clear reloaded to counter 0, safe `new` state, no crash in both backends | measured, Chromium |
| Full site-data clear | Offline reload then failed with `ERR_INTERNET_DISCONNECTED`; save and worker cache are both gone | recorded limitation |
| Pending/immediate reload | localStorage showed `saved` and survived. `user://` showed `saved_pending_sync` and survived the retained run; an earlier pre-label run of the same spike lost it to 0; the post-fix pending-loss branch was not observed in this run, and a lost unconfirmed value reloads as generic `new`/0. Immediate `user://` durability is not guaranteed. | observed, not a general guarantee |
| `navigator.storage.persist()` | Returned `{granted:false, persisted:false}` in both scenario profiles | measured; not treated as a guarantee |
| iOS/Safari storage eviction, Home Screen launch | UNKNOWN | no hardware/simulator |

No hidden/background or freeze lifecycle transition was exercised in this cycle; the pre-registered CDP freeze scenario was not run (protocol amendment). Only reload and browser-restart persistence are claimed.



## Interpretation and limits

In this Chromium profile the simple offline/save path is feasible: a static service worker can reload the app from cache after the server is gone, both tested save adapters restore across reload and browser restart when `user://` is given a post-save dwell, and a blocked write is not mislabelled as saved. Immediate reload of unconfirmed `user://` data can lose the value (observed in an earlier pre-label run; the post-fix branch was not reproduced), so `user://` is reported as `saved_pending_sync` until a reload confirms it. Backgrounding/OS suspension was not exercised, so no background-loss claim is made. The service worker is a throwaway cache-first wrapper; cache update/invalidation was not evaluated.

The hard limits matter for G4a: the two save backends share browser quota and eviction, so a failed localStorage write is not saved by `user://`. A full site-data clear removes both the save and the offline cache, so no client-only design can promise progress retention after complete clearing. `storage.persist()` was denied, and Safari's 7-day/eviction behavior was not exercised. The userfs denial result is only an app-level failure path, not evidence that Godot boots and falls back when IndexedDB is blocked.

## Recommendation

For the MVP direction, keep the save layer small and explicit: do not label a write saved until its backend acknowledges it, keep in-memory play available with a clear not-saved state, and treat complete clearing as an unrecoverable reset rather than promising "no progress lost." Choose `localStorage` or `user://` only after iOS/real-device testing; do not count them as redundant. Before G4a closure, test at least one real iPhone/iPad (or obtain an explicit owner scope decision), including eviction/private-mode behavior and an installed Home Screen launch.
