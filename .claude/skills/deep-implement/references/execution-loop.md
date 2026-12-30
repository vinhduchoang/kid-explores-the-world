# Deep Implement — Execution Loop Reference

## 1. Dispatch briefs

**Developer brief:**

```text
You are the developer agent for task <T-ID> in plan <ID>.
Read and follow tdd-ddd-implementation + deep-implement context; read approved plan/
task/spec/AC/design/QA scenarios/harness and active developer playbook lessons at <paths>.
Scope: <task outcome, files/areas, linked spec/AC/test IDs>.
Out of scope: <...>.
Required verification commands: <exact commands from plan/project>.
Return Developer Report: status, files, RED evidence, GREEN+verification evidence (fresh
commands/counts/logs/artifacts/run IDs), spec/docs/traceability updates, risks, Retro note.
No commits/pushes. Stop and report if spec/plan is draft/conflicting/missing.
```

**Code reviewer brief:**

```text
You are the independent code-reviewer for <task/change set> in plan <ID>.
Read/follow evidence-based-code-review; read approved plan/task/spec/AC/design/test IDs,
changed files, developer report + raw evidence at <paths>, previous findings <if re-review>.
Read-only: do not edit/commit/approve gates. Re-open changed lines and raw evidence; check
spec compliance, correctness, test quality/no-fake-green, freshness, privacy/release rules.
Return findings with IDs/severity/file:line/evidence/impact/fix/confidence, prior-finding
resolution table, verdict (cleared for next step | changes requested | blocked), residual
risks, Retro note.
```

**Fix brief:** give the Developer the reviewer finding IDs/evidence, ask for reproduction,
root-cause statement, failing regression test, minimal cause fix, fresh full checks, and
finding-by-finding response; forbid workarounds/test weakening. On re-review, give the
reviewer each finding + fix evidence; ask to re-open changed lines/logs and mark resolved/
unresolved/disputed.

## 2. Finding triage and loop state

- Critical/High/Medium: mandatory fix; no waiver and no "cleared" verdict while any remain.
  If the human owner decides to stop/reject/close as blocked, record that exact blocked
  status and unresolved findings — never rewrite it as cleared.
- Low: fix if trivial/in-scope; otherwise record in plan/backlog with ID.
- Keep a loop ledger per task:

| Round | Reviewer verdict | Findings (C/H/M/L) | Developer fix summary | Re-review resolution | Fresh run ID |
|---|---|---|---|---|---|
| 1 | | | | | |

- A review submission counts as one round. Default max 4 rounds per task and 4 for final
  plan review; `--max-review-rounds N` may change it, record the value. If cap is
  reached with C/H/M unresolved, stop and report `blocked` with exact findings; do not
  clear or downgrade.
- Do not route around a reviewer by spawning a different reviewer to get a pass; the same
  reviewer re-checks its findings unless unavailable (then fresh reviewer receives the
  finding list and evidence).

## 3. Evidence freshness rules

- Run verification AFTER the last code/test/doc edit; record timestamp/run ID and exact
  commands/counts. If docs/spec/tests changed after a run, rerun affected checks.
- Scan Godot/browser logs for errors/warnings even when exit 0; verify zero executed tests/
  skips/retries; verify artifact/report belongs to the current build/tree.
- Negative controls for tests where behavior is testable: a test must fail when the
  behavior breaks; do not accept vacuous assertions (e.g., `assert.ok(true)`), import/type
  checks, or “manually checked”.
- If raw evidence is missing/inaccessible, report it; never assume pass.

## 4. Scope, docs, and human gates

- Do not change approved specs/ACs/design without owner-approved plan/spec update first.
- Behavior/edge changes update canonical docs + traceability + changelog in the same change
  set; no hidden requirements only in code/tests.
- Do not mark AC verified if a human gate is pending; list `MAN-*`/human gates separately.
- No commits/pushes unless user explicitly asks. Keep unrelated dirty changes untouched.
- Never add paid services, runtime network, analytics/PII, or production test bridges.

## 5. Final verification and closure checklist

- [ ] Plan transitioned to `implementing` at start (or pending transition noted).
- [ ] All plan tasks accounted for; deferred items explicitly approved/logged.
- [ ] Full commands rerun fresh; exit codes/counts/logs/artifacts match current tree.
- [ ] Fresh final code review cleared (zero Critical/High/Medium); Low/residual risks listed.
- [ ] Diff limited to approved scope; no dead/duplicate/stale code; docs/spec/traceability/
      changelog synced; release isolation intact where applicable.
- [ ] Human gates still listed as pending/unverified where not signed.
- [ ] Working files/artifacts are ignored; no secrets/PII/host paths in committed files.
- [ ] After the retro record exists, plan status set to `closed` (or pending manual closure
      reported) with closure evidence links and changelog; never closed before verification,
      cleared final review, and retro.

## 6. Retro handoff

- Collect role `Retro note`s from Developer, Code Reviewer, and planning roles when
  available; add plan-vs-actual, review-round/finding stats, root causes, verification
  failures/rework, and prior action/playbook status.
- Session retro: facilitator synthesizes with role notes (<= short record).
- Plan-close (`--plan-close` or final task complete): ask all five roles for
  reflections with the evidence packet; facilitator drafts, one factual-correction round,
  finalizes `docs/retros/<date>-<scope>.md`; append playbook deltas per schema; proposals
  for skill/agent prompt changes remain unapproved.
- Retro is blameless: system/process causes and owned, verifiable actions. No fabricated
  metrics. Link evidence paths/run IDs/finding IDs.
