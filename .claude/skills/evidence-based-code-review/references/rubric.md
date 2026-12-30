# Evidence-Based Code Review — Detailed Rubric

## 1. Evidence integrity checks

- Freshness: last source/test/doc edit timestamp vs evidence run/build timestamp; run ID
  matches report and artifacts. If an export is stale or docs changed after run, flag it.
- Completeness: executed test count, expected test IDs, failures/skips/pending, retries;
  zero executed = fail; logs scanned for errors/warnings even when exit code is 0.
- Truthfulness: claims in handoff vs raw artifacts; unexplained gaps; manual check claimed
  as automated; “verify green” without report/command.
- Independence: reviewer did not author/change the code; human gates not claimed.
- Release isolation: debug/test bridge/globals/resources absent from release artifacts;
  external requests/console errors/page errors checked.

## 2. Code quality and correctness prompts

- Does the implementation satisfy each linked AC/FR/NFR and QA scenario?
- Are state transitions/invariants correct at boundaries, repeated actions, reset,
  reload, failure, and recovery? Any hidden global/module state?
- Are all errors handled explicitly with safe user behavior and traceable code/log?
  Any swallowed catch, false success status, unhandled rejection, or raw error exposure?
- Are timers/listeners/subscriptions/tasks cleaned up? Any duplicate mount/render path,
  race, or leak?
- Is logic duplicated/stale/dead? Is there one source of truth for rules and constants?
- Are domain rules in the domain layer (not hidden in UI/tests)? Is DDD ceremony
  proportionate?
- Are storage/network/PII/release constraints respected? Any secret/child data/analytics?
- Is performance reasonable for hot paths/NFRs (no accidental O(n²), polling loops, leaks)?
- Is the change reviewable and self-contained? Refactors separated from behavior?

## 3. Test quality prompts

- Assertions observe behavior, not just type/truthiness/implementation details.
- Tests fail when the behavior is broken (mentally mutate or run a negative check).
- Positive, negative, boundary, recovery, offline/storage/touch paths from QA present.
- Deterministic; no real network/timers/randomness; no logic retries/skips.
- Tests don't encode PII/real child data or weaken spec to match code.
- Bug fixes include a regression test that would fail before the fix.

## 4. Spec/docs/traceability checks

- Behavior/edge change updates spec/AC/verification matrix/traceability/changelog in same
  change set; no hidden requirements only in code/tests.
- IDs unique, AC→test mapping both ways; planned vs implemented vs evidence distinct.
- Human gates remain pending unless actual human sign-off; agent cannot sign.
- Unapproved scope/behavior is a finding (usually High).

## 5. Re-review rules

- A fix summary is not evidence; re-open changed lines and fresh logs/artifacts.
- Check the original failure mode is fixed (root cause), not just symptom hidden.
- Check regression test fails without the fix (or inspect assertion/behavior carefully).
- Check no new duplication/dead code/stale docs introduced.
- If a finding is disputed, compare evidence against the approved spec; unresolved
  conflict is escalated, not silently dropped.

## 6. False-positive traps

- **Treating fixed markup as XSS.** Only flag injection if untrusted data reaches the
  sink; otherwise at most Low open note.
- **Demanding unrelated refactors.** Keep findings tied to changed scope/approved
  requirements; record unrelated ideas as Low/out-of-scope notes.
- **Style as High.** Formatting/naming preferences are Low unless they cause a material
  defect or violate a documented standard.
- **Testing everything visibly.** Risk-based coverage; do not require a unit test for
  static copy unless a rule/AC demands it.
- **Assuming emulation equals real device.** Label proxy/unknown accurately.
