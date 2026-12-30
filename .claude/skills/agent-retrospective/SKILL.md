---
name: agent-retrospective
description: Use after a /deep-plan planning session, a /deep-implement session, or plan close - runs a blameless, evidence-based retrospective across product-owner, qa-lead, technical-lead, developer, and code-reviewer roles; produces role strengths/gaps, systemic contributing causes, owned action items, and guarded playbook lesson deltas.
---

# Agent Retrospective

Facilitates the post-session / plan-close learning loop for the agent team. It is
**blameless**: analyzes process, spec, test, tooling, skill, and handoff causes rather
than blaming a person or agent. It produces a written retro, owned action items, and
itemized playbook deltas that improve future work without silently rewriting prompts.

Project docs win. Clean-room: use current evidence only; no child PII, secrets, or
host-specific absolute paths in committed retro records. Human gates and owner decisions
remain human.

## When to use

- Planning retro at the end of `/deep-plan` (short session retro for role notes/conflicts).
- End of every `/deep-implement` session (session retro).
- Plan close or after a substantial planning/implementation cycle (full retro).
- After a repeated failure/rework pattern worth learning from.

Do not use to approve/reject work, change production code/specs, or rewrite an agent
prompt directly.

## Inputs

1. Evidence packet: approved plan vs actual tasks, review findings by severity/round,
   re-review outcomes, verification commands/run IDs/failures/skips/retries, spec/doc
   changes/drift, scope changes, owner feedback, timeline/token/tool issues if measured.
2. Role reflections from Product Owner, QA Lead, Technical Lead, Developer, Code Reviewer
   (structured `Retro note` or full reflection in plan-close retro).
3. Prior retro action items and active `docs/retros/playbook/<role>.md` lessons.
4. `docs/way-of-working.md`, `docs/testing/verification-harness.md`, `.claude/skills/**`
   and `.claude/agents/**` only as needed to propose improvements.

## Workflow

1. **Prepare the evidence packet.** Assemble facts with links: plan vs delivered,
   metrics, review rounds/findings, failures/rework, evidence gaps, role notes. Mark what
   is unavailable or estimated; do not fabricate metrics.
2. **Collect role reflections.** For a session retro, collect each role's structured
   `Retro note` from its report. For a plan/full retro, ask each role (fresh or
   resumed) to answer:
   - What was supposed to happen? What happened from your role's view?
   - What strengths should we keep/strengthen?
   - What went wrong, and what system/process condition made it likely?
   - Which prior playbook lesson helped or hurt?
   - What one change would most improve your role next time?
3. **Run the blameless analysis.** Separate observed facts from inference. Identify
   contributing causes and systemic root causes (spec ambiguity, unclear task/AC, missing
   test/evidence, weak handoff, tool/command mismatch, review loop issue, scope drift,
   playbook lesson gap). Record “what went well” with evidence, not generic praise.
4. **Check prior actions/lessons.** Verify each prior action item status with evidence;
   mark helped/harmed counts for active playbook lessons; retire harmful or stale lessons
   explicitly with reason.
5. **Produce action items.** Keep a small set of high-leverage actions; each has an owner
   role, due/review point, and verification evidence. Avoid “be more careful” or tasks
   already covered by an existing rule.
6. **Update playbook deltas.** At most 3 new lessons per role per retro, each with evidence
   and a testable rule (“when X, do Y; verify by Z”). Append delta entries to
   `docs/retros/playbook/<role>.md` using the schema in `docs/retros/playbook/README.md`;
   do not rewrite/delete old entries; use `active`/`proposed`/`retired` status and
   helpful/harmed counters. Keep the playbook concise.
7. **Propose prompt/skill changes separately.** If a skill/agent change is warranted,
   write it as a proposal with files affected, evidence, and eval/re-run plan. It requires
   human owner approval, `CHANGELOG.md`, and evaluation/re-run before activation; the
   facilitator does not edit agent/skill prompts during retro.
8. **Write and hand off the retro.** Use `docs/templates/retrospective.md`; save to
   `docs/retros/<YYYY-MM-DD>-<scope>.md`. For a full retro, ask each role to confirm facts
   or record disagreements before marking `final`. Report action items and any unresolved
   disagreements to the orchestrator/owner.

## Self-improvement guardrails

- **Delta, not rewrite.** Append itemized lessons; avoid monolithic prompt rewrites that
  can collapse context or drop accumulated knowledge.
- **Evidence required.** No lesson from an unverified hunch; a single-incident lesson may
  start `proposed`.
- **Counters and retirement.** Track helpful/harmful feedback; retire harmful/stale lessons.
- **No prompt self-modification.** Skills/agents are code: changes need owner approval,
  changelog, and eval.
- **Blameless.** Name system conditions, not individuals. No personal data/secrets.
- **Small and prioritized.** Fewer, testable actions beat a long wish list.

## MUST checks

- [ ] Evidence packet covers plan vs actual, verification, review findings/rounds, and gaps.
- [ ] All five role lenses are represented (session notes or full reflections).
- [ ] What went well is evidence-backed; what went wrong has systemic contributing causes.
- [ ] Prior action items/lessons checked; harmful ones retired with reason.
- [ ] Every action item has owner, due/review point, and verification evidence.
- [ ] Playbook deltas follow schema, ≤3 per role, evidence + testable rule + counters.
- [ ] Prompt/skill change proposals require owner approval/changelog/eval.
- [ ] Retro saved at the project path and linked; no PII/secrets/host paths.

## SHOULD checks

- [ ] Observed facts separated from inference; limitations stated.
- [ ] Session retro short and focused; plan-close retro reviews trends across sessions.
- [ ] No duplicate actions already enforced by project hard rules/harness.
- [ ] Action items are revisited at the next retro.

## Output contract

Use `docs/templates/retrospective.md`. Minimum summary for orchestrator:

```markdown
## Retro Summary — <scope>
**Retro file:** docs/retros/...
**Strengths kept:** ...
**Top systemic causes:** ...
**Action items:** A-01 <owner> — <verification>
**Playbook deltas:** role — <lesson> (≤3/role)
**Skill/agent change proposals:** <files + approval/eval needed>
**Open disagreements / limitations:** ...
```

Detailed meeting protocol, prompts, and evidence checklist: `references/meeting-protocol.md`.

## Limits

- Do not edit code/specs/tests, approve gates, or mark a plan closed.
- Do not blame individuals or fabricate metrics/evidence.
- Do not rewrite skill/agent prompts; propose changes for owner approval.
- Do not include child PII, secrets, or host-specific absolute paths.

## Maintenance

- Version: 1.1.0 (2026-12-30)
- Owner: project
- Research/eval: `docs/researchs/workflows/`
- Review cadence: at each plan-close retro
- Changelog: `CHANGELOG.md`
