# QA Lead Test Planning — Detailed Rubric

## 1. Testability audit prompts

For each requirement/AC ask:

- Is the outcome observable by a test or named human gate?
- Is it one primary behavior, or a compound “and … and …” hiding multiple checks?
- Are preconditions, data, and initial state explicit?
- Is the expected result measurable (state, value, visible change, artifact, threshold)?
- What negative/boundary/error/recovery case could break it?
- Does it require reading, hover, precision, multi-touch, or a timed action forbidden by
  project interaction rules?
- Does it change persisted state or offline behavior; what happens on reset/reload/failure?
- Is a human gate required (science/ECE/culture/child safety/legal/playtest) and named?

## 2. Coverage matrix prompts

| Concern | Ask |
|---|---|
| User flow | Does an E2E scenario follow the actual flow from launch to exit? |
| Parity | Is there a separate mouse and single-finger touch path? |
| Offline/save | Cold start offline, reload, background/foreground if in scope, storage denied/cleared |
| Error/recovery | Missing audio/asset, invalid input, repeated/rapid taps, retry/reset |
| Accessibility | Targets ≥2 cm, tap-to-place fallback, captions, volume, reduce motion, color not sole channel |
| Privacy/safety | No PII/accounts/network/analytics; release debug bridge absent; child-safe wording |
| Visual/perf | Named viewports/profiles, thresholds or UNKNOWN, artifact and measurement method |
| Human | Playtest/SME/culture/safety gates with owner and evidence |

## 3. ID and traceability rules

- Reuse only IDs that already exist; new IDs follow the naming pattern in
  `docs/way-of-working.md` and `docs/specs/index.md`.
- Never reuse one test ID for two scenarios. Never map to an AC that does not exist.
- Harness/placeholder tests grant no acceptance credit unless the traceability contract says
  so. Shared tests (`LINT-SEC-001`, `LINT-L10N-001`) are defined once and linked.
- A planned test marked “PASS” before execution is a fake-green finding; use `planned`.

## 4. Data, environment, evidence

- Fixtures: deterministic, synthetic, no child PII; state whether data is placeholder or
  approved. For scientific/cultural anchor data, placeholder cannot satisfy `MAN-*`.
- Environment: browser/engine/device/viewport/DPR/network conditions; mark emulated or
  proxy runs as proxy, real devices as measured, absent coverage as UNKNOWN.
- Evidence: exact command or trigger, expected artifact/log/JUnit/Playwright report,
  log/error scan, zero-test/skip handling, freshness after last code/doc edit.
- Retries: logic tests MUST NOT retry; Playwright/GUT skips do not satisfy required IDs.
  A flaky failure is investigated/quarantined, not hidden by retries.

## 5. Severity calibration and traps

- **High:** a critical flow has no test/gate; an AC is untestable at approval; mouse/touch
  parity, child safety/privacy, offline/save, or release exclusion is untested; evidence is
  fake green or includes child PII.
- **Medium:** missing negative/recovery case, traceability ID/orphan defect, unclear
  environment/evidence, or test seam missing that would cause material rework.
- **Low:** wording/naming/optional extra coverage.

Traps:
- “Touch is the same as mouse” — not acceptable without a project-approved equivalence test.
- “Happy path covers negatives” — false unless each negative is exercised.
- “Works well/child enjoys it” — route to a defined playtest/human gate, not a unit test.
- Demanding a test for every visual detail — use risk-based coverage; do not create noise.
- Test-only production hooks — request a debug-only seam from Technical Lead instead.
