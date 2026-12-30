---
name: deep-plan
description: Use when starting or refreshing a roadmap plan, aligning business specs, test scenarios, technical design, and task breakdown before implementation - orchestrates product-owner, qa-lead, and technical-lead agents through evidence-based discovery, cross-review, and owner approval. No implementation.
---

# Deep Plan — Roadmap Plan Workflow

Orchestrates a roadmap planning cycle for Kid Explores the World: a Product Owner
packet, a QA Lead test strategy, a Technical Lead design/task plan, cross-review, and an
owner decision. It produces a lean roadmap plan that links canonical specs — it does
not replace them and does not implement code.

**Invocation:** `/deep-plan [plan-id, roadmap sub-phase, or goal] [constraints/notes]`
Use any text supplied after the command as the plan/roadmap-phase argument. A roadmap
sub-phase ID such as `1E` maps to plan ID `PLAN-1E` unless an existing plan or owner
specifies another stable ID. If no plan or goal argument is supplied, infer the next
roadmap sub-phase from `docs/roadmap.md` and state the assumption before proceeding. If
the plan/objective is ambiguous enough to change which docs/roles are in scope, ask 1–3
concise questions with recommended defaults.
(Tool-substitution syntax varies across Claude Code/Pi; keep this plain-language rule.)

## Critical rules

1. **Specs are source of truth.** Read `CLAUDE.md`, `docs/way-of-working.md`,
   `docs/roadmap.md`, `docs/specs/index.md`, and relevant specs before planning. No
   implementation, no code/test changes, no production edits in this workflow.
2. **No self-approval.** Agents produce evidence and recommendations; the human owner
   approves plans, spec revisions, scope, and gates. Never mark a feature spec `approved`
   or a gate passed unless the human owner explicitly does so.
3. **No invented facts/commands/thresholds.** Use current files and project scripts; cite
   `file:line`; mark UNKNOWN/proxy/assumption honestly. Route domain risks to existing
   specialist agents/human gates.
4. **Lean artifacts.** Roadmap plan links IDs/specs/tests/ADRs; canonical requirements
   remain in specs. Do not copy/duplicate spec text or create a second authoritative plan.
5. **Role separation.** Product Owner decides business/scope recommendations; QA Lead owns
   testability/coverage/traceability; Technical Lead owns feasibility/architecture/task
   DAG. Each challenges the others with evidence; the orchestrator mediates and records
   resolutions. Do not let one role silently override another.
6. **Bounded loops.** Cross-review at most 2 rounds; unresolved conflicts become owner
   decisions, not endless agent debate.
7. **Retro lessons.** Read active `docs/retros/playbook/<role>.md` lessons and pass them
   to the relevant role briefs.
8. **Clean-room.** Current files/docs only; do not inspect old history/branches/legacy assets.
9. **Active context only.** Read active roadmap plans, linked specs, and active playbooks
   needed for this plan; do not preload `docs/roadmap-plans/archive/` or old retros. Read
   an archived plan only when a dependency or the owner explicitly requires it. Raw
   packets/scratch go in ignored `artifacts/workflows/<run>/`; keep the plan lean.

## Inputs and context

Read before dispatching agents:

- `CLAUDE.md`, `docs/way-of-working.md`, `docs/roadmap.md`, `docs/specs/index.md`
- Plan brief/objective; existing `docs/roadmap-plans/PLAN-<phase>.md` if refreshing a plan
- `docs/roadmap-plans/README.md` (active plans/archive policy); do not preload archive
- Relevant approved/draft specs + trigger docs, design/ADRs, verification matrices
- `docs/testing/verification-harness.md`, `docs/development-environment.md`, project scripts
- `docs/product-brief.md`, `docs/game-design.md`, `docs/compliance-baseline.md`,
  `docs/design/interaction-design-rules.md`, content/culture/safety docs as applicable
- Prior gate records and active `docs/retros/playbook/*.md` / recent retro actions

If an input is missing/unreadable, state it and limit the plan; do not invent it.

## Workflow

### Stage 0 — Intake and Plan Frame (main orchestrator)

1. Resolve the plan ID/objective, gate/exit criteria, target scope boundary, and
   planning depth. For a trivial/no-behavior change, keep packets compact; do not add
   strict ceremony the project does not need. Behavior/scope changes need the full flow.
2. Read context. Note current spec statuses/versions and whether relevant specs are
   approved, draft, or stale. Check prior retro lessons/action items.
3. Write/keep a short **Plan Frame**: objective, gate, in/out constraints, relevant
   feature IDs, known open questions, and required human gates. Do not pre-solve the
   Product Owner's questions; provide the frame as input.
4. If not in plan mode, create an ignored working run folder under
   `artifacts/workflows/<UTC-timestamp>-<4hex>/` for agent packets/notes (with
   `.gdignore` at `artifacts/` if needed). If plan mode is active, do not edit repo files
   except the native plan file; keep packets inline and write the final plan there.

### Stage 1 — Product Owner packet (business sync + scope)

Dispatch a fresh `product-owner` agent with the Plan Frame and paths to context, using
`references/orchestration.md` brief template. Ask for the `Product Owner Packet` from
`product-owner-planning`: source-of-truth sync findings, gaps/testability issues, idea
portfolio (Now/Next/Later/Rejected), proposed business spec deltas, open questions with
defaults, QA/Tech handoff, specialist gates, retro note.

- Do not pass your own conclusions; let the agent inspect the docs.
- If the plan is high-risk (child development, safety/privacy, culture, accessibility,
  science), also request risk-based advisory review from the existing specialist agents
  (`kids-game-designer`, `early-childhood-educator`, `child-safety-privacy-reviewer`,
  `culture-festival-reviewer`, `interaction-accessibility-reviewer`, `qa-test-designer`)
  using their skills; include findings as advisory input, never as gate sign-off.
- If the Product Owner reports a blocking scope/decision question that changes the
  plan boundary, present it to the owner with a recommended default before QA/Tech
  proceed (or proceed on the documented default if the owner delegates only if non-blocking).

### Stage 2 — QA Lead then Technical Lead packets

1. Dispatch `qa-lead` with the Frame + Product Owner Packet (path or inline) → `QA Lead
   Packet` (testability findings, scenarios, AC↔test mapping, data/environment/evidence,
   technical seam requests, retro note).
2. After the QA Lead Packet exists, dispatch `technical-lead` with Frame + Product Owner
   Packet + **QA Lead Packet** + current architecture/toolchain → `Technical Lead Packet`
   (design decisions/ADR impact, feasibility findings, task DAG linked to QA test IDs,
   verification/risks, retro note). QA packet is a required input; do not freeze the task
   DAG without its test IDs/seam requests. For independent architecture discovery, a
   read-only Tech draft may run in parallel, but the Technical Lead must reconcile the QA
   packet before Stage 4/plan quality gate.
3. Do not let QA/Tech silently modify business requirements; route conflicts back through
   the orchestrator.

### Stage 3 — Cross-review and reconciliation (bounded, 1–2 rounds)

1. Share a compact combined packet (or paths) with each role and ask each to review the
   other packets for:
   - Product Owner: scope drift, missing user value/AC coverage, business-spec contradictions.
   - QA Lead: untestable ACs, missing/incorrect coverage, unverified evidence assumptions.
   - Technical Lead: infeasible design/tool assumptions, architecture/security/privacy
     conflicts, missing tasks/seams, verification commands that do not exist.
2. Collect numbered issues (`owner`, `issue`, `evidence`, `proposed resolution`). The
   orchestrator resolves using source hierarchy: project hard rules/approved specs >
   business user value/constraints > technical convenience. Do not let a role approve its
   own draft; the human owner decides unresolved product/safety/architecture trade-offs.
3. If material conflicts remain after round 1 and the fixes are clear, run one more round
   with the changed sections only. After round 2, log unresolved items as owner decisions
   with recommendation and blocking status.

### Stage 4 — Assemble the roadmap plan

Fill `docs/templates/roadmap-plan.md` (keep it lean; link canonical specs/IDs/ADRs):

- Objective/gate/boundary/preconditions.
- Scope table with Now/Next/Later/Rejected and linked spec/AC/owner; quick wins and
  explicit non-goals.
- Business spec sync findings + proposed deltas (exact files/sections/IDs/version/changelog).
- QA test strategy: scenarios, AC→test/gate matrix links, data/environment, evidence,
  human gates, open gaps.
- Technical plan: design decisions/ADRs, verified assumptions, interfaces/error/perf/
  privacy/offline/release notes, task DAG with IDs/files/spec/AC/tests/dependencies/
  verification commands, risks/open questions.
- Verification commands/artifacts/log scans/freshness/human gates.
- Retro carry-in/planning notes and approval/changelog.

### Stage 5 — Plan quality gate (before presenting)

Walk `references/orchestration.md` §Quality gate. At minimum:

- [ ] Every Now item has linked spec/AC/verification intent and owner; Next/Later/Rejected
      items have rationale/trigger.
- [ ] Every AC has at least one test/gate; every test maps to an AC/requirement or is
      explicitly shared/harness-only; no vague/compound AC left unresolved.
- [ ] Every task maps to spec/AC/test IDs, dependencies, files/areas, and an existing
      verification command/evidence; no placeholder task.
- [ ] Every finding/decision cites current `file:line` or verified local evidence; no
      invented commands/versions/thresholds.
- [ ] Spec approval status and required human gates are explicit; no agent approval claim.
- [ ] Cross-review conflicts recorded/resolved or escalated with owner/default.
- [ ] Plan has no duplicate requirements; canonical specs remain source of truth.

### Stage 6 — Owner decision and doc application

1. If plan mode is active: write the plan to the native plan file only; do not edit repo
   files. The plan must include proposed canonical doc changes and the next step.
2. If not in plan mode: present the roadmap plan summary and ask the human owner to
   approve/reject/change it. Do not implement code/tests.
3. Only after explicit owner approval: write `docs/roadmap-plans/PLAN-<phase>.md` (or update existing
   plan) with `status: approved` and owner/date; apply the approved spec/test/design/ADR
   edits to canonical docs using their lifecycle/status rules (draft/review unless the
   owner explicitly approves that spec revision), update traceability/changelog, and record
   any owner decisions. If the owner does not explicitly approve a spec revision, leave it
   `draft`/`review` and list the approval as a blocker for `/deep-implement`.
4. Do not mark a feature spec `approved`, acceptance verified, or a human gate signed on
   the owner's behalf.

### Stage 7 — Planning retrospective and handoff

- Append each role's `Retro note` (or orchestrator summary) to the roadmap plan §10.
- Run a short **planning retrospective** with `retrospective-facilitator` using the role
  Retro notes and planning evidence (conflicts found, cross-review rounds, open questions,
  owner feedback if any). Save it under `docs/retros/` as
  `<YYYY-MM-DD>-<PLAN-ID>-planning.md` (after approval/when repo writes are allowed; in
  plan mode include it as an appendix and apply after approval). Record action items and
  only append playbook deltas per `docs/retros/playbook/README.md` (guarded, ≤3/role,
  evidence-linked, `proposed` unless validated/approved).
- Report: plan path, owner decisions pending, spec/approval blockers, verification plan
  summary, retro path, and next action (`/deep-implement <PLAN-ID>` only after
  approved specs).

## Output contract

Report at the end:

```markdown
## Deep Plan Summary — <plan>

**Status:** awaiting owner approval | plan approved; specs pending | blocked
**Plan file:** docs/roadmap-plans/<PLAN-ID>.md (or native plan file when in plan mode)
**Scope Now:** ... · **Next/Later/Rejected:** ...
**Blocking owner decisions:** ...
**Spec status/approvals needed:** ...
**Verification strategy (summary):** ...
**Cross-review resolutions:** ...
**Planning retro:** docs/retros/... (actions/playbook deltas)
**Next action:** ...
```

## References

- `references/orchestration.md` — brief templates, cross-review prompts, persistence,
  failure/fallback handling, quality gate, plan-mode/owner-approval details.
- `docs/templates/roadmap-plan.md` — plan template.
- `docs/templates/retrospective.md`, `docs/retros/playbook/README.md` — retro/playbook contract.

## Maintenance

- Version: 1.1.0 (2026-12-30)
- Owner: project
- Research/eval: `docs/researchs/workflows/`
- Review cadence: after each plan-close retro or when roadmap/spec taxonomy changes
- Changelog: `CHANGELOG.md`
