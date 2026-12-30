---
name: deep-implement
description: Use when executing an approved roadmap plan with TDD/DDD, independent code review, root-cause fix loops, fresh verification, and a closing retrospective - invokes developer and code-reviewer agents until no Critical/High/Medium findings remain, then facilitates role retrospection and guarded playbook updates.
---

# Deep Implement — Roadmap Plan Execution Workflow

Executes an owner-approved roadmap plan through the Developer and independent Code
Reviewer loop, verifies with fresh evidence, and closes with a blameless retrospective.
No implementation before approved specs and an approved plan; no review finding silently
ignored; no human gate automated.

**Invocation:** `/deep-implement [plan-id or plan-path] [--plan-close] [--max-review-rounds N]`
Default plan: latest `docs/roadmap-plans/*.md` (active root only, never `archive/`) in
`implementing`/`approved` state if unambiguous; otherwise ask. A roadmap sub-phase ID
such as `1E` maps to plan ID `PLAN-1E` when that active plan exists. `--plan-close` runs
the full cross-role retrospective.

## Critical rules

1. **Gate before code.** Require an owner-approved roadmap plan under `docs/roadmap-plans/`
   (or an explicit approved plan-path argument) and **approved** specs for every behavior
   change. If specs/plan are draft/review/stale or missing, stop and list exact blockers;
   do not implement.
2. **TDD/ATDD + lightweight DDD.** Test (RED) first for each task/bug; minimal code;
   refactor; pure domain boundaries; no stale/duplicate code; explicit error handling/
   tracing; fresh verification. Follow `tdd-ddd-implementation`.
3. **Independent review.** The Code Reviewer is a separate agent/context from the
   Developer and does not author the change. Use fresh reviewer per task and a fresh final
   plan reviewer.
4. **Fix gate.** Critical, High, and Medium findings MUST be fixed at root cause with a
   regression test where testable; no workarounds/test weakening/hidden retries. Loop
   until no Critical/High/Medium remain. Low findings may be fixed only if trivial/in-scope
   or recorded in the plan/backlog.
5. **Bounded loop.** Default max 4 review rounds per task (and for final plan review).
   If the cap is reached with required findings unresolved, STOP and report blocked with
   exact findings/evidence — never declare done or relax severity.
6. **Fresh evidence.** Commands/logs/artifacts must be produced after the last change;
   scan logs for errors/warnings even on exit 0; zero tests/skips/retries/failed checks
   block. Never fabricate or reuse stale evidence.
7. **Scope and clean-room.** Implement only approved plan/task scope. New scope/spec
   conflict → stop, update plan/spec through owner approval first. Current files only; no
   old history/legacy assets. No commit/push unless the user explicitly asks.
8. **Human gates remain human.** Do not approve specs/plans/gates or verify ACs with
   pending human gates. Do not claim a feature is verified/done; report evidence status.
9. **Retro is required.** End every session with a retro; run the full role retro at
   plan close. Playbook lessons are itemized deltas; prompt/skill edits require owner
   approval/changelog/eval.
10. **Active context only.** Load the named/selected active plan (never preload
    `docs/roadmap-plans/archive/`), linked specs/tests, and active playbooks. Archived
    plans are cold audit records; read one only when a task depends on it or the owner
    asks. Keep scratch/review artifacts in ignored `artifacts/workflows/<run>/`; do not
    copy transcripts/logs into the plan.

## Preflight (before any edit)

1. Resolve and read the active roadmap plan (`docs/roadmap-plans/PLAN-<phase>.md`; ignore
   `archive/`), linked approved specs/
   ACs, QA test scenarios/traceability, design/ADRs, verification harness, project rules,
   active `docs/retros/playbook/*.md`, and recent retro action items.
2. Verify plan status is `approved`/`implementing` (not draft/review) and referenced specs
   are `approved`; record spec versions/statuses. Check open blocking questions/human gates.
   If the plan is `approved`, transition it to `implementing` (date/changelog) when the
   plan file is writable; otherwise note the pending transition in the working summary.
3. Inspect repo/working tree state (without old history); note unrelated changes and do
   not overwrite them. Confirm required scripts/commands exist; never invent a command.
4. Run a minimal baseline of the plan's verification commands or targeted tests to know
   the starting state. If baseline is red/blocked, report it before adding work.
5. Create a working coordinator summary (in `artifacts/workflows/<run>/` if useful, ignored)
   tracking task order, review rounds, findings, evidence run IDs, and retro notes.
   Do not modify production files in this stage.

If any check fails: stop and return a preflight-blocked report with exact missing
approvals/inputs; do not start coding.

## Execution loop (task order from plan DAG)

1. **Select next ready task** whose dependencies are complete. Restate scope, linked
   spec/AC/test IDs, files/areas, and verification commands.
2. **Dispatch Developer** (fresh `developer` agent) with plan/task/context/commands and
   relevant playbook lessons. Require the `Developer Report` including RED evidence, GREEN/
   verification commands/counts/logs/artifacts, changed files, and Retro note.
3. **Completeness check (orchestrator).** Confirm RED→GREEN evidence, scope match, fresh
   commands, no missing required tests/artifacts. If incomplete, send back to Developer
   before review; do not ask reviewer to fill gaps.
4. **Dispatch independent Code Reviewer** (`code-reviewer`, fresh context) with task/spec/
   test IDs, changed files, developer report, and raw evidence. Require findings with
   severity/evidence/fix and verdict. Reviewer is read-only.
5. **Triage findings.**
   - Critical/High/Medium = fix required; record each finding ID/severity.
   - Low = fix if trivial/in-scope or record in plan/backlog; do not silently drop.
   - `cleared for next step` only acceptable if zero Critical/High/Medium and evidence is
     fresh/adequate.
6. **Fix loop.** Dispatch Developer with the required findings, raw evidence, and prior
   context; require reproduction, root-cause analysis, failing regression test, minimal
   cause fix (no workaround), fresh verification, and finding-by-finding response.
   - If finding is invalid/spec-conflicting: double-check against approved spec and
     escalate via `product-owner`/`technical-lead`/human owner; do not silently dismiss.
   - If a fix changes approved behavior/scope: stop; require plan/spec change approval first.
7. **Re-review** with the same reviewer (resume/SendMessage if possible; otherwise fresh
   reviewer given findings + resolution evidence). Re-open changed lines/fresh evidence;
   record resolved/unresolved/disputed per finding. Repeat until cleared or cap reached.
8. **Task completion.** Mark task complete only when reviewer is cleared, checks are fresh/
   green, docs/traceability/changelog updates (if behavior changed) are verified, and no
   open required finding. Update plan/working summary status; preserve evidence links/run
   IDs. Do not mark AC verified if a human gate is pending.

## Final verification and plan review

After all tasks (or the agreed plan slice):

1. Run every verification command named in the plan (plus relevant project regression
   commands), fresh after the last edit; scan logs/artifacts for errors/warnings, zero-test,
   skips, retries, stubs; record exact commands/exit codes/counts/run IDs.
2. Check full diff/scope: only approved files/areas; no dead/stale/duplicate code; no
   unapproved dependencies/network/PII/secrets; spec/traceability/changelog/index sync;
   release isolation if applicable; human gates still pending/listed.
3. Dispatch a fresh **final Code Reviewer** for the whole plan change set. Triage/
   fix/re-review per the loop above, with the same 4-round cap for final clearance.
4. Only report "implementation complete, review cleared" when final reviewer has zero
   Critical/High/Medium and verification is fresh; separately list pending human gates,
   Low findings/residual risks, and unverified acceptance criteria. Never mark a gate passed.

## Retrospective phase (required)

At the end of every session:

1. Build the evidence packet: plan vs actual, tasks completed/deferred, review rounds and
   finding counts/severities/reopens, fixes/root causes, verification failures/rework,
   docs/spec drift, role reports/Retro notes, prior action items/playbook lessons.
2. Dispatch `retrospective-facilitator` with the evidence packet and `agent-retrospective`
   skill. A session retro uses role `Retro note`s; a plan-close/full retro asks
   product-owner, qa-lead, technical-lead, developer, and code-reviewer for reflections,
   gives them one factual correction round, and checks prior action items.
3. Facilitator saves the retro to `docs/retros/<YYYY-MM-DD>-<scope>.md`, appends ≤3
   itemized playbook deltas per role to `docs/retros/playbook/<role>.md` with evidence/
   counters/status (no rewriting old entries), and records skill/agent/prompt change
   proposals as unapproved (owner approval + `CHANGELOG.md` + eval required).
4. Orchestrator reports the retro path and action items. No prompt/skill/agent edits are
   applied by the retro; no code/spec edits from the retro without an approved change set.
5. **Plan closure and archive.** Only if the user requested/confirmed plan close, final
   verification is fresh, final review is cleared (zero Critical/High/Medium), and the
   retro file exists: set status to `closed`, update task statuses, append concise closure
   evidence (verification run IDs, review verdict, retro link, deviations/decisions, human
   gates still pending, residual risks), and a changelog entry; move the plan to
   `docs/roadmap-plans/archive/<PLAN-ID>.md`, remove it from the active table, and record
   it in `docs/roadmap-plans/archive/README.md`. Keep the archived plan concise — do not
   copy raw transcripts or scratch logs. Persist (never delete) the archive; it is not
   auto-loaded. If the plan file is not writable, report the pending closure explicitly;
   never mark closed without all conditions.

## Failure handling

- Preflight blocked (unapproved specs/plan, missing toolchain/commands, red baseline):
  stop; report blockers; do nothing else.
- Developer cannot reproduce/implement: report root cause/unknowns to orchestrator;
  escalate spec conflict/architecture to Technical Lead/owner; do not invent scope.
- Review cap reached: stop; report exact unresolved findings/rounds/evidence; status
  `blocked — owner/reviewer decision required`; do not hide or downgrade findings.
- Verification/tooling failure: capture stderr/logs; diagnose toolchain vs code; never
  fabricate a report/exit code or retry logic tests to hide flake.
- Reviewer/developer unavailable: retry/clarify once; if still unavailable, stop rather
  than self-reviewing.

## Output contract

```markdown
## Deep Implement Summary — <plan>

**Status:** implementation complete, review cleared | blocked | needs owner decision
**Plan/spec versions:** ... · plan lifecycle status: implementing/closed (or pending manual)
**Tasks:** completed/deferred + plan links
**Review rounds/findings:** per task + final review; unresolved = ...
**Verification (fresh):** commands, exit codes, test counts, log scans, run IDs
**Docs/traceability/changelog:** ...
**Human gates pending / unverified ACs:** ...
**Residual Low risks:** ...
**Retro:** docs/retros/...; action items/playbook deltas/proposed prompt changes
**Next action:** ...
```

## References

- `references/execution-loop.md` — dispatch briefs, triage/loop/cap rules, evidence
  freshness, review resolution table, retro handoff.
- `tdd-ddd-implementation`, `evidence-based-code-review`, `agent-retrospective` skills.
- `docs/templates/roadmap-plan.md`, `docs/templates/retrospective.md`.

## Maintenance

- Version: 1.1.0 (2026-12-30)
- Owner: project
- Research/eval: `docs/researchs/workflows/`
- Review cadence: after each plan-close retro or when harness/workflow changes
- Changelog: `CHANGELOG.md`
