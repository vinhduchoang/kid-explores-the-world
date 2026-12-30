---
id: PLAN-XXX
title: "<Plan title>"
status: draft            # draft | review | approved | implementing | closed
roadmap_phase: "X"      # roadmap sub-phase ID, e.g. 1E, 2A
gate: Gx
version: 1
owner: product
specs: []
related_adrs: []
last_updated: YYYY-MM-DD
---

# PLAN-XXX — <Title>

> Coordination artifact only. Normative behavior lives in the linked approved specs,
> verification specs, design docs, and ADRs. Do not copy requirements here; link IDs.
> Plan approval does not approve specs or human gates. Closed plans move to
> `docs/roadmap-plans/archive/` and are not auto-loaded.

## 1. Objective and gate

- Outcome:
- Roadmap sub-phase / gate (link `docs/roadmap.md`):
- Plan boundary / timebox:
- Preconditions (spec status, dependencies, toolchain):

## 2. Scope classification

| ID | Idea / outcome | Value and evidence | Risk / effort | Decision (Now/Next/Later/Rejected) | Linked spec / AC | Owner |
|---|---|---|---|---|---|---|
| S-01 | | | | | | |

**Quick wins accepted:** <list or none>
**Explicit non-goals / parked ideas:** <list with trigger for revisit>

## 3. Business spec synchronization

- Authoritative source map:
- Conflicts / stale / duplicate / orphan findings (with evidence and resolution):
- Proposed business spec deltas (file, section/IDs, change, reason, version/changelog):
- Open questions handed to QA/Tech:

## 4. QA test strategy and traceability

- User-flow/E2E scenarios:
- AC → test/gate matrix (link canonical verification docs):
- Test data, fixtures, no-PII rules:
- Environments/viewports/device matrix:
- Automation vs manual/human gates:
- Coverage gaps / testability questions:

## 5. Technical plan and decisions

- Architecture fit and ADR references:
- Design decisions (decision, alternatives, rationale, consequences):
- Assumptions verified against installed versions/code:
- Interfaces/data/error/tracing/performance/security notes:
- New/updated ADR needed?

## 6. Task DAG

| Task ID | Outcome | Files / areas | Spec / AC / test IDs | Depends on | Verification command | Status |
|---|---|---|---|---|---|---|
| T-01 | | | | — | | pending |

## 7. Verification and evidence

- Exact commands and expected artifacts:
- Log/error scan and negative controls:
- Human gates and sign-off owners:
- Freshness requirement (rerun after last change):

## 8. Risks, assumptions, and open questions

| ID | Risk / question | Assumption or recommendation | Blocking? | Owner | Resolution point |
|---|---|---|---|---|---|
| R-01 | | | | | |

## 9. Specialist and human gates

| Gate | Status | Required evidence / owner |
|---|---|---|
| Science | | |
| ECE | | |
| Culture / folklorist | | |
| Child safety / privacy | | |
| Legal | | |
| Playtest / fun | | |

Mark N/A with a reason; never claim a human gate is signed by an agent.

## 10. Retrospective carry-in and notes

- Active playbook lessons applied:
- Prior retro action items checked:
- Planning role retro notes (what helped / what hurt):

## 11. Approval, closure, and changelog

- **Owner approval:** pending / approved by <human> on <date> (not spec approval)
- **Spec approval status:** <feature spec versions/statuses; blocking if not approved>
- **Closure:** only after fresh verification, cleared final review, and retro record, with
  owner confirmation; move to `docs/roadmap-plans/archive/` and update its index.

| Date | Version | Change |
|---|---|---|
| YYYY-MM-DD | 1 | Draft created by `/deep-plan` |
