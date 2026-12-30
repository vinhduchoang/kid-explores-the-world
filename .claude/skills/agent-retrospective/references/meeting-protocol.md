# Retrospective Meeting Protocol

Use for a session retro (short/async) or plan-close retro (full roundtable).

## 1. Evidence packet

Collect and link:

- Approved plan/task list vs completed/deferred/added tasks; any scope/spec deltas.
- Review rounds: findings per round by severity, reopened findings, root causes, fix
  attempts, final clearance state.
- Verification: commands, run IDs, exit codes, test counts/failures/skips/retries, log
  scans, stale/missing evidence incidents, release checks.
- Role reports including `Retro note`; owner feedback; prior action items/playbook status.
- Measurements that exist (time/tokens/steps if available). Mark estimates/unavailable;
  never fabricate.

## 2. Role reflection prompt (plan/full retro)

Ask each role separately (fresh context with evidence links; do not bias with blame):

```text
You are the <role> reflecting on <plan/session>.
Evidence: <packet paths/run IDs/findings>.
Answer in <=350 words:
1. What was supposed to happen? What happened from your role's view?
2. Which strengths should be kept or strengthened (with evidence)?
3. What went wrong or nearly went wrong? What system conditions made it likely?
4. Which active playbook lesson helped or hurt? Any lesson to propose (testable rule + evidence)?
5. One change that would most improve your role next time.
Do not blame individuals; separate facts from inference; no PII/secrets.
```

## 3. Facilitated synthesis

1. Merge reflections; deduplicate; preserve disagreements as open items.
2. Separate observed facts vs inference; list contributing causes (not people).
3. Identify strengths to keep/strengthen with evidence.
4. Create 3–6 high-leverage action items (owner, due/review point, verification evidence).
5. Curate playbook deltas: at most 3 per role, testable rule + evidence; mark `proposed`
   if only one unverified incident supports it.
6. Propose skill/agent/prompt changes separately, with files + eval/approval path.
7. For full retro, send the draft to each role for factual corrections/disagreement;
   record unresolved items; then mark final.

## 4. Action item quality

- Specific: names the trigger, behavior, and artifact/command to verify.
- Owned: a role (and human owner if needed), not “everyone”.
- Timed: due/review point (next task, next roadmap phase or plan, date).
- Small: do not bundle multiple changes into one action.
- Not a duplicate of an existing hard rule already enforced by the harness.

Bad: “Be more careful with tests.”
Good: “Developer records RED command + failing assertion and fresh final verify output
(run ID) in every handoff; reviewer checks it (A-01, owner developer, verify next task).”

## 5. Playbook schema reminder

See `docs/retros/playbook/README.md`. Append a row with ID, date, testable lesson,
evidence link, helped/harmed counters, status, review date. Never rewrite/delete prior
rows; retire a harmful lesson with reason.

## 6. Limitations

- Agent reflections are self-reported and may be incomplete; evidence artifacts and the
  independent reviewer take precedence.
- Small-sample/noisy metrics are directional, not proof; do not overfit a process change
  to one session.
- Human owner approves prompt/skill changes and gates; facilitator is advisory.
