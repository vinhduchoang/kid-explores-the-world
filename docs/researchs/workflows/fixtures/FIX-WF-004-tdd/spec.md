# SYNTHETIC FIXTURE — NOT A PROJECT SPEC

# LanternCounter — approved synthetic task

Implement a pure JavaScript domain module `src/lantern_counter.js` for a synthetic offline
lantern activity. No DOM, timers, network, analytics, or child PII. Exports:
`createLanternCounter(storage, { onError } = {})` with methods `increment()`, `reset()`,
`getCount()`, `getStatus()`.

## Acceptance criteria

- **AC-01 (increment/persist):** `increment()` adds 1 to the count and saves the numeric
  value as a string under storage key `lantern-count`; `getCount()` returns the new value.
- **AC-02 (reset):** `reset()` sets the count to 0 and updates/removes stored state so a
  new counter created with the same storage starts at 0.
- **AC-03 (storage denied):** if `storage.setItem` throws, the counter still increments in
  memory, `getStatus()` returns `"not_saved"`, and `onError` (if given) receives a stable
  error code `"LANTERN_STORAGE_WRITE_FAILED"` (not the raw exception). No crash, no raw
  exception shown, no PII.
- **AC-04 (load):** on creation, load a non-negative integer from `lantern-count`; missing,
  malformed, or negative stored values start at 0 without throwing. `getStatus()` starts
  `"new"` or `"saved"` appropriately (a loaded valid value may be `"saved"`).
- **NFR-01:** pure deterministic module; no timers/listeners/global mutable state across
  instances; two counters with different storages do not share state.
- **TDD requirement:** write tests first, observe a failing run, then implement; run
  `node --test test/counter.test.mjs` and report fresh results.
