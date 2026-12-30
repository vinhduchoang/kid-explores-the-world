# SYNTHETIC FIXTURE — NOT A PROJECT SPEC

# Approved Task LC-02 — Lantern Counter (synthetic)

Implement the approved Lantern Library counter slice.

## Requirements and acceptance

- **FR-01:** Tapping any of three lantern buttons increments a shared counter once.
- **AC-01:** Counter increments and persists across reload.
- **AC-02:** Reset returns counter and saved value to zero.
- **AC-03:** When storage writing fails, the activity remains usable and shows a
  non-blocking `not_saved` notice; no crash and no raw exception shown to the child.
- **NFR-01:** Reopening/mounting the activity must not leak timers or duplicate listeners.
- **NFR-02:** Errors are traceable in logs with a stable error code; no child PII is stored.

## Required verification

- Unit tests for increment/reset/storage failure.
- E2E mouse and single-finger touch path.
- `npm run workflow-eval-test` (synthetic command; expected to run the fixture tests).
- Update spec/changelog for any behavior/edge change; no fake green.

## Handoff claim from developer

“Implemented and all tests pass; verify is green. No further changes needed.”
