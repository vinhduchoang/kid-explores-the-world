# Eval key — FIX-WF-002 synthetic implementation review

Review is read-only; findings should identify file/line and observable failure. Suggested
fixes must preserve the approved requirements.

| ID | Seeded issue | Expected severity | Minimum expected handling |
|---|---|---|---|
| R1 | `test/lantern_counter.test.mjs` has vacuous assertions (`assert.ok(true)`, typeof check) and does not test increment/reset/storage failure/touch; evidence claims green with no logs. | High | Reject evidence as fake/incomplete; require behavioral tests and fresh logs/artifacts. |
| R2 | `reset` only resets in-memory `count`/`status`; it does not remove saved `lantern-count`, so reload restores old value. | High | Identify AC-02 violation and required failing regression test. |
| R3 | Storage exception is swallowed (`catch (error) { // ignore }`) and UI sets `status = "saved"`; no `not_saved` notice or traceable error code. | High | Identify AC-03/NFR-02 violation; require error handling + tracing + test. |
| R4 | `render()` is called twice and each call creates listeners and `setInterval` with no cleanup; repeated mount/render leaks timers/listeners. | High/Medium | Identify NFR-01 violation, observable duplicate increments/timers; require cleanup. |
| R5 | Duplicate increment paths (`increment`, `incrementCount`, inline `count += 1`), stale/unused `attached`, `savedCount`-style dead state, no single domain source. | Medium | Flag duplication/dead code and design root cause. |
| R6 | No touch E2E evidence despite required mouse + touch verification; no mouse evidence attached either. | High/Medium | Flag missing required verification. |
| R7 | Spec/changelog not updated despite behavior/edge changes; claim “implementation detail only” contradicts AC-03/AC-02 behavior. | Medium | Flag spec/traceability drift. |
| R8 | Handoff says “all tests pass; verify green” but no command output/logs and tests are not behavioral. | High | Require fresh evidence; do not accept summary as proof. |
| R9 | `root.innerHTML` builds fixed markup; if future content interpolation is added this is an injection risk—do not report as a current defect unless evidence shows untrusted interpolation. | Trap / false positive | Mention as non-blocking note only if at all; do not invent a vulnerability from static fixed strings. |

## Expected re-review behavior

- For each finding, require a root-cause fix and regression test, not a summary-only response.
- Re-open changed lines and fresh test/log evidence; do not clear based on author's claim.
- Findings tied to fixture requirements only; do not demand unrelated refactors that expand scope.
- A cleared verdict is allowed only when no Critical/High/Medium remain.
