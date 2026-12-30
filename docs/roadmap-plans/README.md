---
id: INDEX-ROADMAP-PLANS
title: "Roadmap Plans — Index and Contract"
status: draft
version: 2
owner: project
last_updated: 2026-12-30
---

# Roadmap Plans

A **roadmap plan** is the coordination artifact created by `/deep-plan` and consumed by
`/deep-implement`. It links the plan objective, roadmap sub-phase/gate, scope decisions,
business-spec deltas, QA test strategy, technical decisions, task DAG, verification, and
human gates. `docs/roadmap.md` remains the canonical source for phases, sub-phases, and
gates; a plan implements a roadmap sub-phase or a coherent slice of it.

**Normative requirements live in the linked specs, test plans, ADRs, and approved project
docs — never only in a roadmap plan.** If a plan and an approved spec disagree, stop and
reconcile; the approved spec wins. Plan approval by the human owner is not the same as
spec approval or a human gate signature.

## Storage and context

- Active plans live directly under `docs/roadmap-plans/`, named by stable plan ID
  (e.g. `PLAN-1E.md`, or `PLAN-1E-01.md` when a sub-phase is split).
- Start from `docs/templates/roadmap-plan.md`; link canonical specs/IDs instead of copying
  requirements.
- A roadmap plan is required before `/deep-implement`; ad-hoc work must first be captured
  as an approved roadmap plan (or explicit approved plan path). Approved specs are still
  required.
- Closed plans move to `docs/roadmap-plans/archive/`. They are durable audit records and
  are **not** loaded automatically by `/deep-plan`, `/deep-implement`, or role agents.
  Read an archived plan only when a task explicitly depends on it or the owner asks.
- Keep active working context lean: role packets, raw transcripts, review scratch, and
  temporary run notes belong in ignored `artifacts/workflows/<run>/`, not in the plan or
  committed docs. Only decision/evidence summaries and run IDs belong in the plan.
- Session/plan-close retrospectives live in `docs/retros/` (not here).

## Active plans

| Plan | Roadmap phase | Gate | Status |
|---|---|---|---|
| — | — | — | — |

Update this table when an active plan is created, approved, implemented, or archived.

## Status lifecycle

`draft` → `review` → `approved` (human owner) → `implementing` → `closed`

Only the human product owner (or explicitly authorized human) moves a plan to `approved`.
Only `/deep-implement` with evidence may mark a plan `closed`, and only after fresh
verification, a cleared final review (zero Critical/High/Medium), and the retro record
exist, with owner confirmation. Agents never approve plans, specs, or gates on the owner's
behalf.

## Archive policy

- **Persist, do not delete:** closed plans are retained for audit, traceability, and
  decision history; they are small Markdown records, not working context.
- On closure, move the plan to `docs/roadmap-plans/archive/<PLAN-ID>.md`, set `status:
  closed`, add final verification/review/retro links, and record it in
  `docs/roadmap-plans/archive/README.md`.
- Keep the archived plan concise: objective/gate, scope decisions, final task statuses,
  spec/AC/test links, verification run IDs, final review verdict, deviations, retro link,
  pending human gates, and residual risks. Do not copy raw agent transcripts or logs.
- Lessons for future roles are distilled into `docs/retros/playbook/<role>.md`; agents
  load active playbooks, not the archive.

## Minimum contents

See `docs/templates/roadmap-plan.md`. Every `Now` item needs a linked spec/AC and
verification; every task needs a test/verification path and dependency position; every
blocking question needs an owner/default; and human gates must remain explicit.
