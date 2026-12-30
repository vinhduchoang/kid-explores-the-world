---
name: tdd-ddd-implementation
description: Use when implementing an approved plan task or fixing reviewer findings in Kid Explores the World - enforces spec/plan preflight, red-green-refactor TDD, lightweight domain-driven design, no-stale/no-duplicate/performant/error-traced code, fresh verification evidence, and root-cause fixes rather than workarounds.
---

# TDD + DDD Implementation

Execution skill for the Developer role. Implement only approved scope; prove behavior with
a failing test first, model the domain clearly, verify with fresh evidence, and fix
reviewer findings at root cause. The Developer never approves their own work or claims a
human gate.

Project docs and approved specs win over this skill. If code/spec conflict, stop and
escalate to the orchestrator/Technical Lead/human owner; do not silently choose.

## When to use

- `/deep-implement` task execution or fix loop after a code-review finding.
- Implementing an approved feature slice, bug fix, or test seam inside the approved plan.

Do not use to bypass missing/approved specs, to add scope, or to sign gates.

## Inputs

1. `CLAUDE.md`, `docs/way-of-working.md`, approved roadmap plan/task, approved spec +
   trigger docs (`design.md`, `ux.md`, schemas), QA test scenarios/traceability,
   `docs/testing/verification-harness.md`, relevant ADRs/architecture.
2. Existing relevant code/tests (current files only; clean-room: no old history/legacy code).
3. `package.json` scripts, toolchain versions, active `docs/retros/playbook/developer.md`.
4. Exact verification commands from the plan/project docs. Never invent commands.

## Preflight (before touching code)

1. Confirm the task links to approved spec/AC/test IDs and approved roadmap plan/scope.
   If status is draft/review, missing, or conflicts with the request: stop and report.
2. State the task's outcome, acceptance criteria, out-of-scope items, files likely touched,
   test IDs, and verification commands. If any is unclear, ask the orchestrator.
3. Check current tests/working tree; do not overwrite unrelated changes. If the baseline
   is red, report it before adding work.

## Implementation workflow

1. **Understand the domain.** Read the linked spec/design and glossary. Identify the
   domain vocabulary, invariants, and boundaries: pure domain/simulation rules vs scene/
   view/IO. Keep business rules out of UI and tests. Use lightweight DDD — ubiquitous
   names, explicit value objects/invariants where complexity warrants; no speculative
   frameworks, repositories, or ceremony.
2. **RED — failing test first.** Write or update the smallest test(s) for the task's
   AC/test IDs (and a regression test for a bug). Run it and confirm it fails for the
   expected reason, not an import/setup error. Record the command and failure excerpt.
   Do not write implementation first, then tests.
3. **GREEN — minimal implementation.** Implement only enough to pass the test while
   respecting architecture boundaries and existing patterns. Handle errors explicitly with
   a stable code/log where project rules require; never swallow exceptions. Avoid duplicate
   logic, dead/stale code, magic numbers, and hidden behavior. Use project error/log
   conventions; no PII/secrets/network/analytics. Measure or reason about performance where
   NFR/plan requires; avoid accidental leaks/quadratic work; no test-only production hooks.
4. **Refactor while green.** Remove duplication/dead code, clarify names, simplify
   control flow, optimize obvious hot paths, improve debug-ability. Re-run affected tests
   after every refactor. Do not expand scope.
5. **Verification.** Run exact task commands plus relevant unit/integration/E2E/visual/
   perf checks. Scan logs/artifacts for errors/warnings even when exit code is 0; check
   zero tests/skips/retries/fake-green. Rerun after the last edit so evidence is fresh.
   Update spec/traceability/changelog only as required by the approved change; never claim
   human gates.
6. **Review-fix workflow.** For each Critical/High/Medium finding:
   - Reproduce or confirm the failure from the evidence; do not accept a summary at face value.
   - Find the root cause (trace code/data/design), not just the symptom; add a failing
     regression test first when applicable.
   - Fix the cause with the smallest correct change; remove workarounds/dead patches.
   - Re-run the failing test plus affected checks; record fresh output.
   - Respond to the reviewer with: finding ID, root cause, fix, regression test, commands/
     results, and any residual risk. If the finding is invalid or conflicts with an
     approved spec, do not silently dismiss it — escalate with evidence.
7. **Handoff.** Report changed files, task/AC/test IDs, RED→GREEN commands and results,
   artifacts/run IDs, unresolved risks/questions, and a short `Retro note` (what helped/
   hindered; one improvement).

## TDD / DDD guardrails

- A test that cannot fail when behavior breaks is not evidence; assert observable behavior.
- Keep tests deterministic; no time/random/network flakiness; logic tests never retry.
- Do not modify a test to make a wrong implementation pass; fix the cause or escalate.
- Do not add dependencies, paid services, or network calls without explicit approval.
- Do not touch unrelated files, old history, legacy assets, or release exclusions.
- Do not commit/push unless the human user explicitly asks; an orchestrator/agent request
  alone is not user authorization.

## MUST checks

- [ ] Spec/plan preflight passed; no implementation of unapproved/draft/conflicting scope.
- [ ] RED evidence exists (test failed for the right reason before implementation).
- [ ] GREEN evidence is fresh after the last edit; logs/artifacts clean; skips/retries
      explained; no zero-test or fake green.
- [ ] Domain boundaries/ubiquitous language respected; no business rules hidden in view/tests.
- [ ] No duplicate/stale/dead code; error handling and tracing are explicit; performance/
      privacy/child-safety constraints considered.
- [ ] Any behavior change updates spec/traceability/changelog as required.
- [ ] Reviewer findings root-caused with regression tests; no workaround; unresolved
      conflicts escalated.

## SHOULD checks

- [ ] Changes are small/self-contained; refactorings separate from behavior changes.
- [ ] Debuggability is clear: meaningful names, stable error codes, useful logs without PII.
- [ ] Existing utilities/patterns reused instead of reimplemented.
- [ ] Test list covers positive, negative, boundary, and recovery paths from QA plan.

## Output contract

```markdown
## Developer Report — <task ID>

**Status:** implemented (ready for review) | blocked | needs owner decision
**Spec/plan/task IDs:** ...
**Files changed:** ...

### RED evidence
- Test ID / command / failing output excerpt (expected failure reason):

### GREEN + verification evidence
- Test ID / command / exit code / counts / log-scan / artifact path (fresh timestamp):

### Root-cause fixes (if responding to review)
- [CR-01] Root cause: ... Fix: ... Regression test: ... Evidence: ...

### Spec/docs/traceability updates
- ...

### Risks / open questions / out of scope
- ...

### Retro note
- Helped: ... · Hindered: ... · Try next time: ...
```

## Limits

- Do not review/approve your own work; the independent Code Reviewer clears the change.
- Do not approve specs, mark gates passed, or claim a feature verified.
- Do not use a workaround, test-only production seam, or hidden retry to make checks pass.
- Detailed checklists and code smells: `references/rubric.md`.

## Maintenance

- Version: 1.1.0 (2026-12-30)
- Owner: project
- Research/eval: `docs/researchs/workflows/`
- Review cadence: at workflow/plan-close retro or when toolchain/architecture changes
- Changelog: `CHANGELOG.md`
