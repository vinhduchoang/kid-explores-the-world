---
id: INDEX-WORKFLOW
title: "Roadmap Plan Workflow & Agent Team — Research, Design, and Evaluation"
status: active
version: 1
owner: project
last_updated: 2026-12-28
---

# Roadmap Plan Workflow & Agent Team

Research-backed workflow for planning, implementing, reviewing, and improving roadmap plans
in Kid Explores the World.

## Deliverables

| Area | Path |
|---|---|
| Research & design | `research.md` |
| Sources | `sources.md` |
| Evaluation (fixtures, keys, runs, results) | `eval.md`, `fixtures/`, `eval-keys/`, `eval-runs/` |
| Workflow slash skills | `.claude/skills/deep-plan/`, `.claude/skills/deep-implement/` |
| Role agents | `.claude/agents/` (`product-owner`, `qa-lead`, `technical-lead`, `developer`, `code-reviewer`, `retrospective-facilitator`) |
| Role skills | `product-owner-planning`, `qa-lead-test-planning`, `technical-lead-planning`, `tdd-ddd-implementation`, `evidence-based-code-review`, `agent-retrospective` |
| Roadmap plan coordination artifact | `docs/roadmap-plans/<PLAN-ID>.md` (archive under `archive/`), `docs/templates/roadmap-plan.md` |
| Retrospectives & playbooks | `docs/retros/<date>-<scope>.md`, `docs/retros/playbook/<role>.md`, `docs/templates/retrospective.md` |
| Structural validator | `npm run workflow:check` (`scripts/check-workflows.mjs`) |

## Workflow at a glance

```text
/deep-plan [plan]
  Main orchestrator (reads roadmap/specs/retros)
    → product-owner: business sync, gaps, Now/Next/Later/Rejected, deltas
    → qa-lead: test plan/traceability → technical-lead: technical design/task DAG (uses QA test IDs)
    → cross-review (≤2 rounds), resolve or escalate to owner
    → lean docs/roadmap-plans/<PLAN-ID>.md + quality gate
    → owner approval (plan ≠ spec approval ≠ human gate)
    → retrospective-facilitator: short planning retro (actions/playbook deltas)

/deep-implement [plan]
  Preflight approved plan/specs + baseline
    → per task: developer (TDD/DDD, fresh evidence)
    → independent code-reviewer (Critical/High/Medium gate)
    → root-cause fix + regression test + re-review (≤4 rounds/task)
    → full verification + fresh final plan review
    → retrospective-facilitator: blameless retro, owned actions,
      ≤3 role playbook deltas, prompt/skill change proposals (owner approval)
```

## Key design choices

- **Specs remain source of truth.** Roadmap plans link canonical specs/IDs; they do not
  duplicate or override them. No implementation without approved specs and an approved
  roadmap plan (or explicit approved plan path).
- **Role separation:** Product Owner owns business/scope; QA Lead owns testability/
  coverage/traceability; Technical Lead owns architecture/feasibility/task DAG; Developer
  implements; Code Reviewer is independent/read-only; Retrospective Facilitator is
  blameless and does not edit code/specs/prompts.
- **Planning uses orchestrator-worker; implementation is sequential per task** with an
  independent reviewer loop. This follows Anthropic findings that multi-agent systems
  help decomposable research/planning but fit shared-context coding less well.
- **Bounded, evidence-gated review:** zero Critical/High/Medium required; default 4-round
  cap escalates instead of silently clearing; evidence must be fresh; no fake green or
  logic retries.
- **Self-improvement is guarded:** itemized evidence-linked playbook deltas with
  helpful/harmed counters and retirement; prompt/skill changes need owner approval,
  `CHANGELOG.md`, and eval/re-run.
- **Existing specialist agents remain advisory** for ECE/safety/culture/accessibility/game
  design/QA fan-out; human gates remain human.
- **Pi compatibility:** agent/skill frontmatter only `name`/`description`, no model/tool
  pinning; behavior limits live in the prompt/skill body.

## Evaluation summary

Synthetic fixtures and blind baseline vs skill-enabled runs are in `eval.md`. Four
planning/implementation/retro fixtures cover:
`FIX-WF-001-planning`, `FIX-WF-002-implementation`, `FIX-WF-003-retro`, `FIX-WF-004-tdd`.
Fixtures are clearly synthetic and not project specs; no production feature code was
implemented. Evals are small-sample and non-statistical; see limitations in `research.md`
and `eval.md`.

## Using the workflows

1. Run `/deep-plan <plan or goal>` in plan mode or normal mode. Review the plan and
   owner decisions; apply only after explicit approval. Approve any spec revisions through
   the project lifecycle (plan approval alone does not mark specs approved).
2. Run `/deep-implement <plan-id>` once the plan and required specs are approved.
   Add `--plan-close` for the full cross-role retrospective at plan end.
3. Review the closing retro/action items; owner approves any prompt/skill change proposals
   separately with changelog/eval.

## Maintenance

Run `npm run workflow:check` after changing agents/skills/workflow docs. Update
`CHANGELOG.md` files and `eval.md` when behavior/contracts change. Review at each plan
retro or when project rules/harness/architecture change.
