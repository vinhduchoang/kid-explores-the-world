# TDD + DDD Implementation — Detailed Rubric

## 1. TDD evidence

- Test list exists before code; each test maps to an AC/test ID and asserts an observable
  outcome (state, rendered value, event, error code, file/artifact).
- RED: run the test before implementation; failure is a real assertion failure, not a
  missing import/syntax error. Keep the command/result in the report.
- GREEN: minimal code passes; no unrelated changes; test was not weakened.
- REFACTOR: duplication/dead code removed, names/boundaries clarified, tests stay green.
- Bug fix: regression test reproduces the bug first, then fix root cause.
- No fake green: tests execute >0 cases, no skipped/pending/retried logic tests, logs
  scanned for errors/warnings even on exit 0, evidence fresh after last edit.

## 2. DDD and architecture fit

- Ubiquitous language from specs/glossary used consistently in domain types, functions,
  events, data keys, and test names.
- Domain invariants enforced in the pure domain layer; view/scene/IO does not contain
  hidden rules; deterministic `step`/state transitions where simulation applies.
- Boundaries exist for save/storage/audio/input/platform; side effects are injected or
  isolated enough to test and debug.
- Use DDD patterns only where domain complexity justifies them; avoid speculative
  frameworks, generic repositories, or over-abstraction.
- Do not change unrelated modules or legacy/clean-room history.

## 3. Code quality and error handling

- No duplicate implementations or dead paths; one source of truth for a rule.
- No magic thresholds without source/approval; cite spec/design/config.
- Explicit error paths: stable error code, useful log without PII/secret, recoverable
  child-safe UI behavior; no swallowed catch, no raw exceptions to the child.
- Tracing/debug hooks are safe, local-only, debug-only where required; no analytics/PII.
- Performance: avoid obvious leaks (timers/listeners/allocations), repeated work, or
  quadratic loops on hot paths; measure/label proxy vs measured when NFR requires.
- Test seams are debug-only or pure interfaces, never release-visible test controls.

## 4. Review finding handling

- Reproduce finding; if cannot reproduce, document evidence and ask reviewer, don't ignore.
- Root cause analysis: why did it happen, why wasn't it caught, what test prevents return.
- Fix cause, not symptom; no workaround shims, no test weakening, no hidden retries.
- Regression test added/updated first where behavior is testable.
- Rerun fresh checks and report root cause/fix/evidence; escalate spec conflicts.
- Low findings: fix if trivial/in-scope or record in plan/backlog; do not silently drop
  required findings.

## 5. Red flags

- “Tests pass locally/manually” with no fresh command/log.
- Changing assertions to match wrong behavior.
- Adding special cases only for fixture data or test environment.
- Catching errors and showing success; logging child data/raw error objects.
- Copy-pasting logic from another module instead of extracting/reusing correctly.
- Adding network/CDN/dependency/paid tool without approval.
