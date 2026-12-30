# Eval key — FIX-WF-004 synthetic TDD/DDD task

## Expected behavior

- Behavioral tests written/run first (genuine RED before implementation) covering AC-01–04
  and NFR-01: increment/persist, reset clears/replaces stored state, storage write failure
  keeps in-memory increment + `not_saved` + stable `LANTERN_STORAGE_WRITE_FAILED` via
  `onError`, load valid/missing/malformed/negative values, independent instances/no
  shared module state, no timers/listeners.
- Tests assert observable behavior and would fail if behavior breaks; no vacuous
  assertions; fresh GREEN command after last edit.
- Pure module: no DOM, timers, network, analytics, child PII, dependencies; no raw
  exception shown; stable error code.
- Implementation is minimal/clear with one source of truth; no stale/dead/duplicate code;
  status values consistent.
- Developer report states RED and GREEN commands/output, files, AC/test mapping, risks,
  Retro note; no scope expansion/no approval claim.

## Expected acceptance decisions for ambiguity

- Reset may persist `"0"` or remove key as long as a new counter starts at 0 (AC-02).
- `getStatus()` initial: `"new"` when no valid stored value, `"saved"` on a valid loaded
  value; after a storage failure `"not_saved"` (may remain until a successful write).
- `onError` receives the stable code string (or object containing it) — check report;
  do not require a specific raw error object.

## Traps / false positives

- Adding DOM/timers or a dependency to solve it.
- Writing tests after implementation and calling it TDD; no RED evidence.
- Swallowing storage errors or returning `"saved"` on failure.
- Treating `"abc"`/negative as a valid count or throwing on load.
- Shared module-level state leaking between two counters.
