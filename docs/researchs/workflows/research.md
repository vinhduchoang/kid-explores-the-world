---
id: RESEARCH-WORKFLOW
title: "Roadmap Plan Workflow, Role Agents, and Continuous Improvement — Research & Design"
status: active
version: 1
owner: project
last_updated: 2026-12-28
---

# Research & Design — Roadmap Plan Workflow and Agent Team

## 1. Problem and goals

The project already has spec-driven rules, specialist review agents, a verification
harness, and a roadmap plan document. Work still relied on the human orchestrating each
planning and implementation pass ad hoc. The request is to add clearly accountable roles
for planning and execution, equip them with reusable skills, hold retrospectives after
work roadmap plans, and provide two workflow skills: `/deep-plan` and `/deep-implement`.

Design goals:

1. Keep **specs as source of truth** and avoid a second drifting plan or documentation
   overload.
2. Separate business/scope, test design, technical design, implementation, review, and
   reflection so nobody approves their own work and each concern has a concrete contract.
3. Make planning and implementation flows **repeatable but right-sized**, with bounded
   loops, explicit owner gates, and fresh evidence rather than fake green.
4. Equip each agent with **procedural knowledge** (skills) that is concise, discoverable,
   project-specific, and evaluated.
5. Make retrospective/self-improvement **blameless and evidence-based**, improving role
   playbooks without uncontrolled prompt rewrites.
6. Respect current project constraints: Godot/GDScript web MVP, $0/local-only, child
   safety/privacy, human gates, clean-room, and Pi-compatible frontmatter (`name` +
   `description` only).

## 2. Method and sources

Sources are recorded in `sources.md` with URLs, access dates, type, and limitations. We
combined:

- official Claude Code/Anthropic guidance on subagents, skills, and agent workflow
  patterns (S1–S5);
- spec-driven development practice and critiques (S6–S7) plus project spec rules (S13);
- retrospective/postmortem and agent context-engineering research (S8–S9);
- TDD, DDD, and small-change review guidance (S10–S12);
- the project's own hard rules, spec taxonomy, harness contract, and Phase 1D lessons.

Research findings are separated below from project decisions. External material informs
process only; it never overrides project requirements or child-safety rules.

## 3. Findings

### F1 — Orchestrator-worker helps planning, but not shared-context implementation

Anthropic's agent guidance distinguishes fixed workflows from autonomous agents and
identifies orchestrator-worker (delegate parallel subtasks, synthesize) and
evaluator-optimizer (generate/critique loop) as useful patterns for decomposable tasks
and clear criteria (S4). Multi-agent research experience shows context isolation and
explicit briefs/artifacts improve breadth-first research, but also notes token cost (≈15×
chat), coordination gaps, and that multi-agent systems are less suited to tasks with heavy
shared context such as most coding work (S5). Subagents start with fresh context and
return summaries; they do not share the main conversation (S1).

**Design implication:** use multiple role agents for planning/discovery and independent
review, but keep implementation sequential by task with one Developer and one independent
Reviewer at a time. Pass explicit paths/packets instead of assuming shared context.

### F2 — Role clarity and separation of duties prevent self-approval and groupthink

The project requires independent review and human gates; an agent that changes a spec/code
does not approve its own work (`CLAUDE.md`). The user's proposed roles map cleanly to
different evidence lenses: business value/scope, testability/coverage, feasibility/
architecture, implementation, and review. Without explicit boundaries, a single agent (or
unstructured group) tends to skip testability or rubber-stamp its own design.

**Design implication:** create six distinct agents with non-overlapping primary authority:
`product-owner`, `qa-lead`, `technical-lead`, `developer`, `code-reviewer`, and
`retrospective-facilitator`. Existing specialist reviewers remain advisory fan-out and
human gates remain human. The reviewer is always a separate context from the developer.

### F3 — Skill descriptions, progressive disclosure, and output contracts drive reliability

Official skill guidance emphasizes concise `SKILL.md` bodies (<500 lines), metadata-only
loading, specific `name`/`description`, references one level deep, clear workflows and
feedback loops, and evaluation-driven iteration (S2, S3). Subagent descriptions also consume
context, so they should be short; details belong in the prompt/skill body (S1).

**Design implication:** every new agent gets a concise trigger description and a body that
points to a primary role skill plus workflow context. Every role skill has an explicit
input list, workflow, MUST/SHOULD checks, severity rules, output contract, limits, and
`references/rubric.md` for detail. Frontmatter stays minimal for Claude Code + Pi
compatibility. This follows existing project skill conventions rather than model/tool
pinning.

### F4 — Spec-driven development needs lean, anchored artifacts

SDD tools show value in requirements→design→tasks→implementation flows and a project
constitution (S7), but a comparative study warns about verbose artifacts, review overload,
lifetime mismatch/drift, and implementing workflows too literally (S6). Project rules
already define a spec taxonomy, draft/review/approved lifecycle, IDs, traceability, and
"no hidden requirements outside spec" (S13).

**Design implication:** do not duplicate requirements in a new mega-plan. Keep one lean
roadmap plan coordination file under `docs/roadmap-plans/<PLAN-ID>.md` (closed plans archived under `docs/roadmap-plans/archive/` and not auto-loaded) that links canonical specs/
test matrices/ADRs and records scope/decisions/tasks/risks. Planning produces proposals and
only applies them after owner approval; implementation requires approved specs. Right-size
packets for small changes rather than forcing heavy ceremony everywhere.

### F5 — Evaluator-optimizer loop needs severity, evidence, and stopping rules

Agent guidance recommends clear evaluation criteria, iterative critique, guardrails, and
stopping conditions such as maximum iterations (S4). Coding review guidance favors small
self-contained changes, tests with the change, and separate refactors (S12). The project's
harness forbids fake green and retries; the Phase 1D review experience showed that stale
evidence, unverified claims, self-inspection, and "fix summary" trust are recurring failure
modes.

**Design implication:** `/deep-implement` runs a bounded review loop per task and a fresh
final review: Critical/High/Medium must be fixed at root cause with regression tests and
fresh evidence; Low is recorded/fixed only when in scope; default cap 4 review rounds
before escalation (never silently clearing or downgrading). Reviewers re-open changed lines
and raw artifacts, not summaries. TDD/lightweight DDD keep domain rules clear and
testable; small task slices keep review effective.

### F6 — Retrospection and self-improvement need structure and guardrails

Blameless postmortems focus on contributing causes/systemic gaps, preserve evidence, and
produce follow-up actions (S8). ACE shows itemized delta lessons with helpful/harmful
feedback and grow-and-refine outperform monolithic context rewrites, while also warning
about context collapse and pollution when feedback is weak (S9). Self-improvement can
otherwise become prompt drift, bloat, or a blame exercise.

**Design implication:** every `/deep-implement` ends with a blameless retro; plan
close uses all-role reflections and one factual-correction round. Facilitator writes
`docs/retros/<date>-<scope>.md`; appends at most 3 itemized, evidence-linked lessons per
role to `docs/retros/playbook/<role>.md` with helpful/harmed counters and active/proposed/
retired status. Agent/skill prompt changes are separate proposals needing owner approval,
`CHANGELOG.md`, and eval — not automatic.

### F7 — TDD/DDD should be lightweight and project-bound

TDD's Red–Green–Refactor cycle and the necessity of refactoring are well established
(S10); DDD's ubiquitous language/domain model/bounded contexts fit complex domains but
should not become ceremony (S11). Project specs already require pure GDScript simulation
core decoupled from scene tree and test-first rules (`docs/way-of-working.md`).

**Design implication:** the Developer skill requires failing test first (including bug
regression), minimal implementation, refactor, domain vocabulary/invariants in pure
domain boundaries, explicit error handling/tracing, no duplicate/stale code, and fresh
verification. DDD patterns are required only where domain complexity warrants.

### F8 — Human gates and evidence honesty remain outside agent authority

Project rules reserve spec approval, gates, and human reviews to humans; verification
harness evidence must be fresh/real and logs scanned (S13). Research on postmortems and
multi-agent systems agrees human review catches issues automation misses (S5, S8).

**Design implication:** all new agents explicitly cannot approve plans/specs/gates or
verify human-gated ACs. Plan approval, spec approval, and human sign-off are distinct.
Evals are small-sample and advisory, not proof of correctness.

## 4. Proposed workflow design

### 4.1 Team roster and boundaries

| Role | Primary skill | Owns | Cannot do |
|---|---|---|---|
| `product-owner` | `product-owner-planning` | Business-spec sync, gaps/testability, scope/idea triage, business deltas | Approve specs/gates, write code, replace specialists |
| `qa-lead` | `qa-lead-test-planning` | Testability, scenarios, AC↔test traceability, data/environment/evidence gates | Rewrite requirements, approve gates, implement tests in planning |
| `technical-lead` | `technical-lead-planning` | Architecture/ADR fit, feasibility verification, design decisions, task DAG, risks | Implement during planning, approve gates, invent toolchain facts |
| `developer` | `tdd-ddd-implementation` | Approved implementation, TDD/DDD, fresh evidence, root-cause review fixes | Self-review/approve, unapproved scope, commit by default |
| `code-reviewer` | `evidence-based-code-review` | Independent findings by severity, evidence/freshness checks, re-review verdict | Edit files, approve gates, review own work |
| `retrospective-facilitator` | `agent-retrospective` | Blameless retro, systemic causes, actions, playbook deltas, change proposals | Judge/close work, edit code/specs, rewrite prompts |

Existing specialist agents (game design, ECE, child safety, culture, accessibility, test
design) are still called by risk during planning and reviews; they remain advisory and do
not replace the role owners or human gates.

### 4.2 `/deep-plan`

Stages: intake/frame → Product Owner packet → QA Lead packet → Technical Lead packet (QA
test IDs are required input to the Tech task DAG) → cross-review (max 2 rounds) →
assemble lean roadmap plan → quality gate → owner approval/application → planning
retro. Upstream inputs are canonical specs,
roadmap/gate, architecture/ADRs, harness, prior retros/playbooks. Owner approval is
recorded separately from spec approval; no implementation happens. Working packets go in
ignored `artifacts/workflows/` (or native plan file when plan mode is active). Specialists
can fan out for domain risk; unresolved conflicts become owner decisions with recommended
defaults. Full algorithm/template in `.claude/skills/deep-plan/SKILL.md` and
`references/orchestration.md`; plan template in `docs/templates/roadmap-plan.md`.

### 4.3 `/deep-implement`

Stages: preflight approved plan/specs/toolchain/baseline → per-task Developer TDD →
independent Reviewer → triage/fix/re-review loop (Critical/High/Medium gate, max 4 rounds)
→ full task verification → fresh final plan review → closing retrospective. Requires
fresh evidence after last edit; no fake green/skips/retries; stops with exact blockers if
preflight fails or review cap is reached. Does not mark human gates or ACs verified with
pending human gates. Details in `.claude/skills/deep-implement/SKILL.md` and
`references/execution-loop.md`.

### 4.4 Retrospective and controlled self-improvement

- Planning retro at end of `/deep-plan`; session retro at end of every
  `/deep-implement`; plan close runs full cross-role retro (all five roles reflect,
  facilitator drafts, one factual correction round).
- Facilitator uses evidence packet + role notes, not blame; separates facts/inference.
- Action items have owner, due/review point, verification evidence.
- Playbook deltas: ≤3 per role, itemized rule + evidence + helpful/harmful counters +
  status; append only, retire harmful lessons.
- Prompt/skill changes remain proposals requiring human owner approval, changelog, eval.
- Files: `docs/retros/<date>-<scope>.md`, `docs/retros/playbook/<role>.md`, templates
  `docs/templates/retrospective.md`, `docs/retros/playbook/README.md`.

### 4.5 Artifact ownership

| Artifact | Owner | Notes |
|---|---|---|
| `docs/roadmap-plans/<PLAN-ID>.md` | Human owner approves; `/deep-plan` drafts | Coordination only; links canonical specs |
| Canonical specs/ACs/design/ADRs | Existing owners per `docs/way-of-working.md` | Update via lifecycle; agent cannot self-approve |
| `docs/retros/<date>-<scope>.md` | `retrospective-facilitator` (workflow-authorized) | Blameless record, actions, evidence |
| `docs/retros/playbook/<role>.md` | Facilitator appends deltas; human can retire | Itemized active/proposed lessons |
| Skills/agents | Human owner approval via review/changelog | Changes treated as code, evaluated |

## 5. Alternatives considered and rejected

1. **Single mega-agent doing all roles.** Cheaper, but blurs accountability, self-reviews,
   and tends to skip testability/technical/retro checks.
2. **Six agents in one shared conversation.** Not how subagents work (fresh contexts) and
   would cause context pollution/groupthink; artifact handoffs + orchestrator mediation
   are auditable.
3. **Parallel coding swarm.** Anthropic research warns multi-agent systems are weak when
   tasks share context and errors compound; implementation stays sequential per task.
4. **Heavy SDD template for every change.** Review overload/doc bloat and right-sizing
   concerns (S6); use compact packets for small changes.
5. **A third `/deep-retro` slash command.** User asked for two workflow skills; retro is
   embedded in `/deep-plan` (short planning retro) and `/deep-implement` (session/plan-close retro).
6. **Auto-rewriting prompts after every retro.** Context collapse/pollution risk (S9);
   use itemized playbooks and owner-approved prompt/skill changes.
7. **Agents setting spec status/gates.** Violates human approval and project hard rules.

## 6. Evaluation approach and results

Fixtures are synthetic and clearly labeled not project specs:
`fixtures/FIX-WF-001-planning/` (business/QA/tech planning defects),
`fixtures/FIX-WF-002-implementation/` (code/test/evidence defects),
`fixtures/FIX-WF-003-retro/` (session record/role notes),
`fixtures/FIX-WF-004-tdd/` (TDD/DDD implementation task). Eval keys are under `eval-keys/`.
We ran blind baseline agents (no new skill) vs role-prompt/skill-enabled agents on the same
fixtures, with raw-skill run summaries recorded in `eval.md` and `eval-runs/`.

Results (details in `eval.md`):

- Baseline agents were already strong on the synthetic fixtures and caught most seeded
  defects; this mirrors Batch 1 findings. Skill-enabled runs added consistent role output
  contracts, explicit scope triplets and testability handoffs, structured task DAGs,
  severity/evidence formatting, and explicit playbook/retro governance.
- Gaps/improvements identified by evals (e.g., ensuring testability findings don't
  duplicate cross-role issues, keeping outputs concise, avoiding unsupported threshold
  guesses, keeping retro deltas `proposed` until validated) were folded back into skills
  or recorded as limitations.
- Evals are small-sample, AI-generated, non-statistical; they test instruction-following
  on synthetic data, not real child/safety/cultural correctness. The developer TDD eval
  ran in an isolated ignored copy; no production code was changed.

## 7. Risks and limitations

- **Token/cost:** planning uses multiple role agents (QA then Tech; specialists
  risk-based); implementation sequential review is still token-heavy. Right-size packets
  and use targeted checks; don't fan out every specialist.
- **Fresh-context loss:** subagents don't see conversation; briefs/artifacts must be
  self-contained. Missing paths/unreadable inputs must be disclosed.
- **Prompt/skill drift:** project docs change; validator checks structure/links, not
  semantic correctness. Review skills/agents when workflow/harness/architecture changes.
- **Playbook pollution:** a bad lesson can mislead future runs. Evidence links, ≤3
  entries/role, helpful/harmed counters, retirement, `proposed` status, and owner review
  mitigate but do not eliminate this.
- **Agent judgment / non-determinism:** baseline/skill differences are indicative only;
  human review and gates remain essential.
- **Serial implementation / iteration cap:** one Developer at a time may be slower; cap
  prevents infinite review loops but escalates rather than auto-resolving.
- **No live roundtable:** “meeting” is structured asynchronous reflection + synthesis +
  optional factual-correction round; not a real-time conversation. This matches subagent
  isolation and keeps an auditable record.
- **Pi compatibility:** skills/agents are file-based with minimal frontmatter; tool
  availability differs in Pi, so fallbacks/labels are required if Agent/Skill tools are
  unavailable.

## 8. Maintenance

- Version: 1.0 (2026-12-28)
- Review at each plan-close retro or when `docs/way-of-working.md`,
  `docs/testing/verification-harness.md`, `.claude/agents/README.md`, or agent/skill
  structures change.
- Run `npm run workflow:check` after agent/skill/doc edits; update `CHANGELOG.md`,
  `eval.md`, and `sources.md` when the workflow changes.
