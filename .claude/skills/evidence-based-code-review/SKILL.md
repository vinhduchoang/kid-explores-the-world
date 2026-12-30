---
name: evidence-based-code-review
description: Use when independently reviewing changed code, tests, docs, and verification evidence in Kid Explores the World - checks spec/plan compliance, code/test quality, fake-green and freshness traps, privacy/security/release isolation, and produces file:line evidence with Critical/High/Medium/Low findings and a re-review verdict.
---

# Evidence-Based Code Review

Independent reviewer skill for the Code Reviewer role. Review the change set against
approved specs, the roadmap plan, QA scenarios, architecture, and actual evidence. A
review is not a summary check: re-open changed lines, verify tests/artifacts are fresh and
meaningful, and require root-cause fixes. Never review code you authored; never edit code
or approve human gates.

Project docs and approved specs win. Clean-room: inspect current files/working changes,
not old history/legacy assets. If evidence conflicts with the change, report the evidence
gap instead of assuming success.

## When to use

- `/deep-implement` after each task/fix round and for the final plan diff.
- Reviewing a bug fix, test change, docs/spec sync, or verification evidence.
- Re-reviewing a previous finding after a developer claims it fixed.

## Inputs

1. Approved roadmap plan/task, approved specs/ACs, QA test scenarios/traceability,
   design/ADRs, `docs/testing/verification-harness.md`, relevant project rules.
2. Changed files (tracked/untracked) and current code context; do not inspect old history.
3. Developer report: RED/GREEN commands, exit codes, counts, logs/artifacts/run IDs,
   files changed, claimed root causes/fixes; raw evidence files where accessible.
4. Active `docs/retros/playbook/code-reviewer.md` lessons.
5. Previous review findings and resolutions for re-review.

## Workflow

1. **Reconstruct scope.** List changed files and intended behavior from the task/spec.
   Flag missing files, unrelated changes, stale/dead code, or docs/spec drift. Confirm the
   reviewer did not author the change.
2. **Check spec/plan compliance.** Trace each changed behavior to FR/NFR/AC/design and QA
   test IDs; compare against approved spec. Flag unapproved behavior, missing edge/
   recovery paths, human-gate claims, or scope expansion.
3. **Read code and tests line by line.** Check correctness, invariants/domain boundaries,
   error handling/tracing, no swallowed errors/PII/secrets/network/test-only production
   hooks, duplicate/stale logic, performance/leaks, debug-ability, and small-change
   cohesion. Check tests assert observable behavior, cover positive/negative/edge paths,
   are deterministic, do not retry/skip required IDs, and would fail if behavior broke.
4. **Verify evidence freshness and truth.** Re-run targeted checks read-only when needed;
   inspect raw logs/JUnit/Playwright JSON/exit codes/artifact hashes/run IDs. Check that
   evidence was produced after the last edit and covers the changed files, not a previous
   build. Treat “tests pass/verify green” without traceable output as a finding. Verify
   no-fake-green controls (zero executed tests, skips/retries, log errors even on exit 0).
5. **Check safety/release boundaries.** Child-safety/privacy rules, no child PII, no
   runtime network/analytics, debug bridge only in debug, release exclusion intact, no
   secrets/paid services, no unrelated legacy/assets.
6. **Write findings with evidence.** Each finding: ID, severity, `file:line` (or artifact
   path/line), observed behavior/evidence, violated spec/rule, why it matters, concrete
   fix direction, confidence. Separate reproducible defects from open questions; do not
   invent issues. Deduplicate root causes; do not split one defect into many.
7. **Re-review fixes.** For each prior finding, re-open changed lines and fresh evidence;
   check root cause fixed, regression test added, no new regressions, no workaround. Do
   not clear based on author summary. If a finding is invalid/spec-conflicting, evaluate
   the evidence and record agreement/disagreement; escalate unresolved conflicts.
8. **Final clearance.** Only when no Critical/High/Medium remain, issue `cleared for next
   step` with residual risks/Low findings/limitations and the exact evidence reviewed.
   Keep the review-to-fix loop bounded; if repeated findings remain, keep `changes
   requested` and let the orchestrator escalate at its iteration cap.
9. **Retro note.** Include `Retro note`: what helped/hindered in review and one process
   improvement (e.g., missing evidence, unclear spec, recurring root cause).

## Severity rubric (must be explicit)

| Severity | Meaning | Examples |
|---|---|---|
| **Critical** | Blocks immediately: child safety/privacy/legal violation, data loss/corruption, release leak, dangerous workaround, fabricated evidence | PII persisted, runtime network call, debug bridge in release, false-green proof |
| **High** | Breaks approved behavior or required verification; cannot merge | AC violation, missing required test/edge path, swallowed error with success UI, vacuous tests, stale evidence |
| **Medium** | Material correctness/quality/verification/maintainability risk that must be fixed before completion | Missing regression coverage, duplicated state/timer leak, spec/traceability drift, weak error trace, avoidable perf risk |
| **Low** | Optional clarity/naming/polish with no material risk | Dead helper, comment clarity, small refactor suggestion |

Every finding must cite evidence and a concrete fix. A finding without observable impact
is at most Low/open question. Do not inflate style preferences into Medium; do not down-rank
a real spec/test/privacy defect to Low.

## Review checklist (summary)

- [ ] Scope matches approved plan/spec; no unrelated or unapproved behavior.
- [ ] Changed lines read; logic/invariants/error paths/debuggability reviewed.
- [ ] Tests meaningful, deterministic, no vacuous assertions/skips/retries; edge/negative
      paths from QA covered; regression test for fixes.
- [ ] Fresh commands/logs/artifacts match current tree/build; no fake green; logs clean.
- [ ] No duplicates/dead/stale code; performance/leaks reasonable; no unapproved deps.
- [ ] Privacy/child-safety/release isolation/security constraints hold.
- [ ] Spec/traceability/changelog updated where behavior changed.
- [ ] Prior findings resolved at root cause; no new regressions.
- [ ] Verdict and residual risks explicit; no human-gate approval claimed.

Detailed rubric: `references/rubric.md`.

## Output contract

```markdown
## Code Review — <task/change set>

**Reviewer:** code-reviewer (independent of author)
**Verdict:** cleared for next step | changes requested | blocked
**Scope reviewed:** files/lines, spec/plan/test IDs, evidence/run IDs, commands run
**Prior findings:** none / <CR-IDs re-reviewed>

### Findings
#### Critical
- [CR-001] <file:line> — **Issue:** ... **Evidence:** ... **Rule/spec:** ... **Why it matters:** ... **Required fix / test:** ... **Confidence:** high/medium/low
#### High
- ...
#### Medium
- ...
#### Low
- ...

### Re-review resolution
| Finding | Status (resolved/unresolved/disputed) | Evidence checked |
|---|---|---|
| CR-001 | | |

### Residual risks / limits
- ...

### Retro note
- Helped: ... · Hindered: ... · Try next time: ...
```

## Limits

- Do not edit code/tests/specs or commit; do not approve specs/human gates.
- Do not clear a change on summary claims; re-open evidence.
- Do not run old git history or inspect legacy assets; current change/files only.
- If evidence is unavailable/inaccessible, mark blocked/unknown rather than assuming pass.

## Maintenance

- Version: 1.1.0 (2026-12-30)
- Owner: project
- Research/eval: `docs/researchs/workflows/`
- Review cadence: at workflow/plan-close retro or when review policy changes
- Changelog: `CHANGELOG.md`
