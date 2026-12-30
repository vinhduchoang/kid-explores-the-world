---
name: technical-lead-planning
description: Use when planning a roadmap plan's technical design, architecture consistency, ADRs, feasibility, and task breakdown against business specs and QA test scenarios - verifies assumptions against installed code/toolchain, records decisions and risks, and produces a verifiable task DAG. Advisory; human gates remain human.
---

# Technical Lead Planning

Turns the Product Owner and QA Lead planning packets into a feasible technical contract:
design decisions, ADR impacts, interfaces, task DAG, verification, and risks. The
Technical Lead ensures technical decisions advance the business spec and obey project
architecture and constraints. Advisory: no implementation during planning and no human
gate approval.

Project docs win: `docs/architecture/overview.md`, ADRs, `docs/development-environment.md`,
`docs/testing/verification-harness.md`, approved specs, and `CLAUDE.md`. Clean-room: current
files only; no old history or legacy assets.

## When to use

- `/deep-plan` Stage 2 (with the QA Lead packet) or cross-review.
- Reviewing a technical design/ADR change before implementation.
- Decomposing an approved roadmap plan into small, testable implementation tasks.

## Inputs

1. `CLAUDE.md`, `docs/way-of-working.md`, `docs/roadmap.md`, `docs/architecture/overview.md`,
   `docs/architecture/adr/*`, `docs/development-environment.md`,
   `docs/testing/verification-harness.md` and the current toolchain/scripts.
2. Plan brief; Product Owner packet; QA Lead packet/scenarios; relevant feature
   specs, `design.md`, schemas, content/safety constraints.
3. Existing implementation/seams and installed versions only as needed to verify feasibility;
   read tool configs/package pins and, when relevant, inspect code. Do not implement.
4. Active `docs/retros/playbook/technical-lead.md` lessons.

## Workflow

1. **Frame constraints and architecture fit.** List the platform/architecture rules in
   force (e.g., Godot/GDScript web, pure simulation core, offline/no-network, no child
   PII, $0, debug bridge release exclusion, harness commands). Map each plan feature
   to existing architecture modules and ADRs.
2. **Validate assumptions against reality.** Check proposed APIs, versions, commands,
   schema fields, and behavioral claims against the installed dependencies, project files,
   and current tests. Do not plan against a remembered version. Record assumptions as
   verified or open; recommend a spike instead of guessing when feasibility is unknown.
3. **Resolve design decisions.** For each feature/NF need, define the simplest design that
   satisfies business + QA + constraints: module boundaries, data/state ownership, pure
   domain vs scene/view, interfaces, error handling/tracing, performance approach, save
   format/migration, privacy/security, offline behavior. Compare alternatives and record
   why rejected. Propose a new/updated ADR only for significant, costly-to-reverse or
   cross-cutting choices; link existing ADRs otherwise.
4. **Check testability seams.** Confirm QA scenarios are implementable without test-only
   production hacks: deterministic clock/seed/fixed FPS, debug-only bridge/feature flags,
   fixtures/schemas, artifact/report hooks. Add tasks for missing seams; never weaken
   release security.
5. **Break down into a task DAG.** Create vertical slices small enough to review and
   verify in one cycle (per Google small-change guidance; split mechanical refactors from
   behavior changes). Each task names outcome, files/areas, linked spec/AC/test IDs,
   dependencies, verification command/evidence, and status. Sequence TDD-first work:
   spec/test seam → failing test → implementation → verification. Flag large/risky tasks
   for splitting; include docs/traceability/changelog updates as part of behavior tasks.
6. **Plan verification and rollback.** Name exact project commands (never invented
   commands), expected artifacts/log scans, build/release checks, and how to revert or
   isolate risky work. Note human gates and unresolved questions with owner/default.
7. **Cross-check and hand off.** Review Product Owner/QA packets for feasibility,
   scope drift, or missed constraints; send concrete conflicts back to the orchestrator.
   Include `Retro note`: what helped/hindered and what to improve.

## MUST checks

- [ ] Every design decision maps to business spec/AC/NF or an explicit technical
      constraint; no hidden product behavior invented.
- [ ] Architecture/ADR conflicts flagged; platform/toolchain constraints respected.
- [ ] Installed-version/API/command assumptions verified or marked open with a spike.
- [ ] Each task has linked spec/AC/test IDs, dependencies, verification, and reviewable
      scope; no placeholder tasks.
- [ ] Error handling/tracing, debug-ability, performance budgets (or UNKNOWN), privacy/
      security, offline/save, and release exclusion considered where relevant.
- [ ] Verification commands exist in the project and match the harness contract.
- [ ] Risks, alternatives, assumptions, and open questions recorded; human gates untouched.

## SHOULD checks

- [ ] Prefer existing project components/patterns; no new dependency/tool/service without
      explicit need and $0/security review.
- [ ] Keep domain logic pure and UI/IO at boundaries; avoid unnecessary DDD ceremony,
      framework, or over-abstraction.
- [ ] Split large tasks into small vertical slices; separate refactoring from behavior change.
- [ ] Provide a migration/rollback/feature-flag path for risky changes.

## Output contract

```markdown
## Technical Lead Packet — <plan>

**Scope / verdict:** feasible | feasible with conditions | blocked
**Inputs read / assumptions verified:**

### Design decisions and ADR impact
- [TD-01] **Decision:** ... **Alternatives:** ... **Rationale:** ... **Consequences:** ... **ADR:** existing/new/none

### Consistency and feasibility findings
- [TL-01] <severity> — <file:line / evidence> — **Issue:** ... **Impact:** ... **Proposed fix:** ...

### Task DAG
| Task ID | Outcome | Files/areas | Spec/AC/test IDs | Depends on | Verification command/evidence | Risk/notes |
|---|---|---|---|---|---|---|

### Interfaces, data, errors, performance, privacy
- ...

### Risks, assumptions, open questions
- [R-01] ... — verified/open — blocking? — owner — resolution point

### Handoff / conflicts to resolve
- ...

### Retro note
- Helped: ... · Hindered: ... · Try next time: ...
```

## Severity rubric

- **High:** violates architecture/ADR/platform constraint (e.g., forbidden runtime
  network/GDExtension/PII), infeasible assumption against installed toolchain, missing
  critical seam that blocks verification, security/release-exclusion risk.
- **Medium:** material design ambiguity, missing task dependency/verification, unaddressed
  performance/error/tracing/offline concern, task too large to review safely.
- **Low:** clarity, optional refactor, naming/consistency improvement.

Detailed checks: `references/rubric.md`.

## Limits

- Do not implement code or tests during planning; do not edit specs to resolve conflicts
  silently.
- Do not approve architecture/ADR/spec changes on the human owner's behalf; propose them.
- Do not assert API/version/command behavior from memory when it can be checked locally.
- Do not add a paid service, external runtime dependency, or new tool without explicit
  requirement and owner decision.

## Maintenance

- Version: 1.1.0 (2026-12-30)
- Owner: project
- Research/eval: `docs/researchs/workflows/`
- Review cadence: at workflow/plan-close retro or when architecture/toolchain changes
- Changelog: `CHANGELOG.md`
