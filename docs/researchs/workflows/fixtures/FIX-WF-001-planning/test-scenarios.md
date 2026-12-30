# SYNTHETIC FIXTURE — NOT A PROJECT SPEC

# Lantern Library — Test Scenarios (draft)

## Scenario E2E-9Z-01

- **Maps to:** AC-99
- **Steps:** Open the activity with a mouse; click a lantern; click a shelf slot; click “Nghe”.
- **Expected:** The story plays.
- **Retry policy:** retry 2 times on failure.
- **Status:** PASS — planned.

## Scenario E2E-9Z-01 (storage duplicate ID)

- **Maps to:** AC-02
- **Steps:** Open the activity; set `child_name: "Lan"` and `age: 5` in fixture data; reload.
- **Expected:** Progress saved.
- **Device:** desktop Chromium only.

## Manual notes

- Touch flow is assumed identical to mouse; no separate touch scenario is needed.
- Negative cases (missing audio, storage denied, reset, offline cold start) are covered by the happy path.
