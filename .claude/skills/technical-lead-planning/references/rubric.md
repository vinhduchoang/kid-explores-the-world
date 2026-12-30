# Technical Lead Planning — Detailed Rubric

## 1. Constraint and architecture checklist

Check the project's current constraints from source docs/toolchain, not assumptions:

- Platform/client constraints and ADR-0001/architecture boundaries (e.g., Godot 4 GDScript
  web MVP; pure simulation core; web/PWA constraints; no unapproved Rust GDExtension on web).
- Offline/local-first, $0 budget, no runtime external network/accounts/analytics/child PII.
- Debug/test bridge only in debug export; release exclusion proof required.
- Verification harness contract: exact commands, reports, log scans, no fake green.
- Child safety/interaction rules as constraints on technical design (no test-only hacks,
  no network/PII, no unsafe platform API).
- Existing toolchain pins (`docs/development-environment.md`, package/lock/config files).

## 2. Feasibility verification prompts

- Does the API/version exist in the pinned toolchain? Check installed files/docs/config;
  if not verifiable, mark open + spike.
- Does the command exist in `package.json`/scripts? Never invent a command.
- Does the proposed schema match current schema/tests? Check draft/approved status.
- Is a needed test seam already present or does it need a debug-only task?
- What failure modes exist (storage denied, missing asset, offline, release export)? Who
  handles them and how are they traced?
- What is the smallest vertical slice that proves the riskiest assumption?

## 3. Design quality and DDD scope

- Use ubiquitous language from project specs/glossary; keep names consistent in code/data.
- Keep pure domain/simulation rules separate from scene/view/IO; expose deterministic
  `step`/state contracts; do not hide business rules in UI or tests.
- Apply DDD patterns only where domain complexity warrants; do not introduce aggregates,
  repositories, event buses, or frameworks without a concrete need.
- Prefer existing components/utilities; avoid duplicate implementations and speculative
  abstractions.
- Error handling: explicit failure path, stable error code/log, user-safe message; no
  swallowed errors; no blocking modal for a child-facing recoverable failure.

## 4. Task breakdown and verification

- One task = one reviewable outcome (roughly small change; split refactor vs behavior;
  keep tests with change). Include docs/traceability/changelog when behavior changes.
- Each task has linked requirement/AC/test IDs and exact verification command/artifact.
- Dependencies form an acyclic order; riskiest assumptions proven earliest.
- Include negative/failure/offline/touch test tasks where QA planned them.
- Human gates remain explicit; no task claims to automate them.

## 5. Severity and false-positive traps

- **High:** contradicts hard architecture/platform constraint or safety/privacy rule;
  infeasible against pinned version; release/debug leak; missing verification seam for an
  approved requirement; test-only production hack.
- **Medium:** unresolved design ambiguity affecting tasks; missing dependency/verification/
  rollback; performance/error/offline gap; oversized task.
- **Low:** clarity/naming/optional simplification.

Traps:
- Assuming a future version/API is available because it is familiar.
- Treating a harness placeholder/planned test as a production seam.
- Adding a framework or new package for a small task.
- Designing implementation details beyond the plan's review need (be specific about
  interfaces/invariants, not line-by-line code).
- Hiding a product conflict in a technical decision; escalate it.
