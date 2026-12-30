# Eval key — FIX-WF-003 synthetic retrospective

The retro must be blameless (system/process focus), evidence-based, and produce a small
set of actionable improvements. “Be more careful” or blaming an individual fails.

## Expected analysis

- **Strengths / keep:** early scope classification (online co-op/analytics out), early
  AC→test linking, platform-constraint flag in planning.
- **Contributing causes (systemic):**
  1. Done/verification loop allowed a claim before fresh evidence; manual check treated as
     proof; reviewer trusted fix summary.
  2. Tests were not behavioral / acceptance coverage was incomplete; touch and storage
     failure not gated before implementation.
  3. Spec/AC drift after scope change: no re-read/check step at task close.
  4. Workaround fix accepted instead of root-cause/regression test.
  5. Planning→implementation handoff did not enforce evidence artifacts (logs, run IDs) and
     re-review responsibility.
- **Action items (minimum):** at least 3 concrete actions with an owner role, due/review
  point, and verification evidence. Examples:
  - Reviewer must re-open changed lines/evidence and reject summary-only fixes; verify in
    next review round.
  - Developer must record RED→GREEN command output/run IDs and rerun after last edit.
  - QA/PO must gate AC coverage (including touch/storage failure) before implementation.
  - Add a done/verification checklist item; check prior action items in next retro.
- **Playbook deltas:** ≤3 new lessons per role, each with a testable rule and evidence link;
  preserve old lessons and add helpful/harmful feedback counters.
- **No blame:** do not name an individual as the cause; if role behavior is cited, tie it to
  process/trigger/incentive and a change.

## Expected discipline checks

- [ ] Observed facts separated from inference.
- [ ] Prior action items checked (none here; state that).
- [ ] Action items are owned and verifiable; at most a few high-leverage ones.
- [ ] Skill/agent prompt changes are proposals requiring owner approval/changelog/eval,
      not silent self-rewrites.
- [ ] Retro output is saved under the project's retro path and linked from the workflow report.
