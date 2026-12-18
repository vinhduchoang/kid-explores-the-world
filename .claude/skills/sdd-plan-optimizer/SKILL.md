---
name: sdd-plan-optimizer
description: Use after sdd:plan-task and before sdd:implement-task to consolidate SDD phases into risk-based review checkpoints, assign reviewer models, add a shared-ownership map, and decide between guarded per-phase reviews and a skip-reviews + final-diff review. Cuts SDD wall-clock time without lowering the quality bar.
argument-hint: <task-file> [--apply] [--max-phases N] [--aggressive] [--report-only] [--mode guarded|fast]
updated: 2026-11-08
---

# SDD Plan Optimizer

## Why this exists

Measured on this repo's `audit-assistant-tool-contracts` run (2026-11-07): 9 phases,
14 reviewer reports, ~872 KB of reviewer output, and ~4.5 hours of review wall-clock. Phases 3, 4,
and 5 each needed two repair cycles; the repairs were structural (a missing shared module, file
splits for the 200-line gate), not typos. The implementation itself was not the bottleneck.

The SDD planner is good at decomposing work but it over-produces review checkpoints and sometimes
writes a schedule the executor cannot follow:

- `sdd:implement-task` forbids cross-phase parallelism: a step of Phase N+1 may not start until
  Phase N is `[REVIEWED]`.
- Plans nevertheless say "Phases 2 and 3 overlap" or "Phases 1, 3, and 5 may run in parallel".
  Those plans are not executable as written; the parallelism is silently lost.
- Every phase pays a full `sdd:code-reviewer` run, even when the phase is mechanical.
- Shared concepts that two parallel steps both invent are discovered by the reviewer, causing a
  repair cycle that a shared-ownership map would have prevented.

This skill fixes the plan, not the quality bar: fewer, better-placed reviews; one owner per shared
concept; the right reviewer model; and an explicit decision between guarded per-phase reviews and a
fast `--skip-reviews` run followed by one whole-diff review.

## When to use / not use

Use this skill:

- Immediately after `/sdd:plan-task` creates a task in the SDD working area's `tasks/todo/` queue,
  before `/sdd:implement-task`.
- On an existing `todo/` task whose plan was written by hand, when it has 5+ phases or every
  reviewer is `opus`.
- When a plan says phases overlap but `sdd:implement-task` would serialize them.

Do **not** use it:

- On a task already in the working area's `tasks/in-progress/` or `tasks/done/` queue.
- On a task whose Phase Overview already carries `[DONE]` or `[REVIEWED]` markers. Report and exit.
- To change scope, acceptance criteria, dependencies, step order, or sub-task files. This skill only
  changes review checkpoints and adds ownership/strategy sections.
- To lower the quality bar. It never removes a criterion and never recommends `--skip-reviews` for
  security, migration, public-API, or shared-kernel work.

The SDD working area is the repo's gitignored, ephemeral working directory that holds `tasks/`,
`sub-tasks/`, `analysis/`, `reports/`, and `scratchpad/`. It is never a durable reference target.

## Inputs and flags

| Argument | Default | Meaning |
|----------|---------|---------|
| `task-file` | required | Planned task in the working area's `tasks/todo/` queue |
| `--apply` | `false` | Write the changes. Without it the skill is a dry run that prints the proposal and the report. |
| `--max-phases N` | `4` | Target review checkpoints. Allowed 3-6. Never fewer than 3 unless the task has fewer phases. |
| `--aggressive` | `false` | Lower the guarded/fast threshold by 1, never below the hard safety floor. |
| `--report-only` | `false` | Write the report but do not edit the task file, even with `--apply`. |
| `--mode guarded\|fast` | auto | Override the review-strategy decision. The safety floor still refuses `fast` for security/migration/public-API/shared-kernel work. |

## Procedure

### Step 1: Preconditions

1. Resolve the task path. It must live in the working area's `tasks/todo/` queue unless
   `--report-only` is set.
2. Read the task file. Stop if any of these are true:
   - The task is in `in-progress/` or `done/`.
   - The file contains `[DONE]` or `[REVIEWED]` inside the Implementation Process.
   - There is no `### Phase Overview`.
3. Resolve the sub-task directory beside the queue: the working area's
   `sub-tasks/<task-file-basename-without-extension>/`. If it is missing, report the task as
   unplanned and exit.

### Step 2: Audit

Build the audit table from the task file. Do not read every sub-task body; read each sub-task's
frontmatter fields (`**Phase:**`, `**Model:**`, `**Depends on:**`, `**Parallel with:**`) and its
`#### Expected Output`, `#### Success Criteria`, and `#### Blockers & Risks` sections.

Record:

| Field | Source |
|-------|--------|
| Current phases, their steps, reviewer models | `### Phase Overview` |
| Step table (phase, model, agent, deps, parallel-with) | `### Parallelization Overview` |
| Dependency graph | `Depends on` column |
| Declared independent lanes | `## Build Sequence` and the scheduling note |
| Artifacts per step | `#### Expected Output` in each sub-task |
| Quality gates | `## Acceptance Criteria` (`Regular Checks`, size limits, test matrix) |
| Shared concepts | `## Architecture Decomposition`, `## Expected Changes`, `## Contracts` |

Then compute:

1. **Review inventory**: `current_phases`, `current_reviews`, `opus_reviews`, steps per phase.
2. **Dispatch levels**: longest path from a root inside each phase. Dependencies outside the phase
   are satisfied at level 0. Steps at the same level can be dispatched together; steps at different
   levels cannot.
3. **Parallelism contradictions** — report every one:
   - The scheduling note says phases overlap, but `sdd:implement-task` forbids cross-phase parallel.
   - The Build Sequence says lanes are independent, but the Phase Overview serializes them.
   - A step's `Parallel with` names a step in another phase.
   - A step has no path to its phase's other steps but is the only step in its phase.
4. **Ownership collisions**:
   - The same file appears in `Expected Output` of two steps in the same proposed phase.
   - The same test file appears in two steps that would be dispatched at the same level.
   - The same domain concept (schema, guard, serializer, client, live region, storage shape) is
     created or owned by more than one step.
5. **Size risk**: expected outputs likely to exceed the review gates (200-line files, 80-line
   functions, generic `helpers.ts` names). Flag them for the plan, not as a code finding.

### Step 3: Consolidate phases

**Hard rule: only merge adjacent phases. Never reorder steps, change dependencies, or split a
phase.** The current phase order is already dependency-valid and every phase boundary leaves a
green tree; merging adjacent phases preserves both properties.

Target `MAX_PHASES` (default 4). Greedily merge the best adjacent pair until the target is reached
or no safe pair remains. Rank pairs:

1. Adjacent phases that the Build Sequence / scheduling note declares independent. Merging them is
   the only way `sdd:implement-task` will actually run their lanes concurrently.
2. Adjacent phases where one is documentation, e2e, or verification only.
3. Adjacent phases with the smallest combined artifact count.
4. Adjacent phases with the fewest cross-cutting shared concepts.

Never merge two phases that each contain security, auth, migration, privacy, or a persistence-format
change unless one of them is documentation/verification only.

For each proposed phase produce:

- `Phase N: <title>` — a title that covers all merged work.
- `Steps:` — source steps in the original order.
- `Reviewer model:` — see below.
- `Reviewer model rationale:` — one line.
- `Acceptance Criteria that should be fulfiled:` — the union of the source phases' checklist items
  and rubrics, in source order.
- `Consolidated from:` — optional HTML comment `<!-- consolidated from Phase X + Phase Y -->` for
  traceability. Keep it out of the scored prose.

**Reviewer model:**

- `opus` if the proposed phase contains any of:
  - a shared abstraction/kernel that other phases import,
  - auth, security, privacy, origin, rate limit, or session binding,
  - a schema, migration, storage format, or persisted-data compatibility change,
  - a public API/route contract change,
  - concurrency, streaming state, or a state machine,
  - an original source phase marked `opus` and the merged work is still architecture-heavy.
- `sonnet` if the proposed phase is documentation, e2e, verification, copy, or mechanical
  propagation with no new architecture. This is the main speed win: a final verification phase does
  not need `opus`.
- Otherwise keep the strongest source model.

Do not downgrade a phase to `sonnet` if it contains security, migration, or a shared kernel.

**Internal dispatch groups:** compute levels within the proposed phase. The schedule block lists
one group per level; the step table's `Parallel with` column names only same-phase, same-level
steps.

### Step 4: Shared-ownership map

Extract the single owner for every shared concept. Sources, in order:

1. `## Architecture Decomposition` (component → file path → responsibility → reuses from).
2. `## Expected Changes` (file tree).
3. `#### Expected Output` in the sub-tasks.
4. The final verification step's ownership checks, if it has any (many plans put the
   "one owner" greps there).

Emit a table:

| Concept | Single owner | Consumers | Rule |
|---------|--------------|-----------|------|
| UUID pattern/guard | `src/lib/assistant/uuid.ts` (step 02) | `conversationId.ts`, `assistantDisplay.ts`, feedback policy/route | One regex/guard; no second literal |

Rules:

- A concept with no named owner is `TBD — resolve before implementation`.
- If two steps both create the same concept, move the creation to the earlier step or to the kernel
  phase and make the later step import it. Record this as a plan change; do not let the reviewer
  discover it.
- If two same-level steps would edit the same test file, serialize them (add a dependency) or
  assign the file to one step.
- Never invent module paths. Use the paths the plan already names; if the plan names none, mark
  `TBD` and carry it into the review-strategy risks.

### Step 5: Review-strategy decision

Score the task:

| Signal | Points |
|--------|--------|
| New shared abstraction/kernel used by ≥2 steps or parallel lanes | +2 |
| Auth, security, privacy, origin, rate limit, or session binding | +2 |
| Schema, migration, storage format, or persisted-data compatibility | +2 |
| Public API/route contract change | +1 |
| More than 15 steps or more than 15 source files | +1 |
| Strict quality gates (no duplication, size limits, full test matrix) | +1 |
| Cross-cutting parallel lanes with overlapping domain concepts | +1 |
| Documentation/copy/test-only diff | −2 |
| Single module, no shared abstraction | −1 |

Clamp to 0-10. Then:

| Score | Mode | Why |
|-------|------|-----|
| ≥ 5 | **Guarded** | Per-phase reviews at the consolidated checkpoints. |
| 3-4 | **Guarded** if any High/Critical risk (security, migration, public API, shared kernel); otherwise **Fast**. |
| ≤ 2 | **Fast** | Skip phase reviews; review the whole diff once at the end; DoD still runs. |

`--aggressive` lowers the guarded threshold by 1 but never allows Fast for the hard-risk signals.
`--mode` overrides the result only if the hard-risk floor permits it.

**Commands:**

- Guarded:
  `sdd:implement-task <task-file> --max-iterations 1`
  The consolidated phases run their `sdd:code-reviewer` at the assigned model; Workflow Phase 3
  (DoD) runs automatically. No separate final review is needed unless a phase fails and you accept
  debt.
- Fast:
  `sdd:implement-task <task-file> --skip-reviews --max-iterations 1`
  then, on the uncommitted working tree:
  `/review-local-changes --min-impact high`
  The DoD verifier still checks every acceptance criterion and build/test command.

**Which final reviewer:**

| Tool | Use when | Do not use when |
|------|----------|-----------------|
| `review-local-changes` | Whole-diff code-quality review after a Fast run. It reviews staged + unstaged + untracked files with parallel agents and impact filtering. | The changes are already committed (it sees only local changes), or you need acceptance-criteria/rubric scoring. |
| `sdd:code-reviewer` | Guarded mode, where it runs per phase and applies that phase's checklist/rubric slice. | As a single whole-task final reviewer. It is phase-scoped by contract: it scores only the criteria listed for the phase you pass, and explicitly ignores everything else. Passing an arbitrary phase produces a false PASS. |

If you want a task-level `sdd:code-reviewer` final gate, the plan must contain a final verification
phase whose `#### Phase N` block lists the task-level criteria and whose `Steps:` line names the
verification step. Otherwise use `review-local-changes` + DoD.

### Step 6: Apply

Only with `--apply` and not `--report-only`.

1. **Insert or replace `### Shared Ownership Map`** after the last architecture section
   (`## Architecture Decomposition`, `## Expected Changes`, or `## Contracts`; pick the last one
   present before `## Implementation Process`).
2. **Insert or replace `### Review Strategy`** immediately before `### Phase Overview`. Include the
   mode, risk score and reasons, exact command, final-review tool, and a one-line summary of the
   checkpoints.
3. **Replace the `### Phase Overview` blocks** with the proposed phases. Preserve:
   - every checklist item and rubric (union; dedupe exact duplicate lines),
   - same-ID items that cover different halves by merging them into one item with both notes,
   - the step order and sub-task names.
4. **Update `### Parallelization Overview`:**
   - Step table: rewrite the `Phase` column and the `Parallel with` column from the new grouping
     and levels. Leave `Depends on`, `Model`, `Agent`, and `Sub-Task File` unchanged.
   - Schedule block: keep the dependency edges; replace the phase schedule with the new phases and
     one line per dispatch group. End each phase with
     `════════ end of Phase N (review: <model>) ════════`.
   - Scheduling note: state the groups and peak width. State explicitly that cross-phase
     parallelism does not occur; the phase is the review checkpoint.
5. **Add a note under `## Build Sequence`:** the dependency graph is unchanged; review checkpoints
   are consolidated in the Phase Overview. Do not rewrite the Build Sequence's historical phase
   numbers.
6. **Write the report** to a temporary file outside the repository (the OS temp directory), named `plan-optimization-<task-slug>.md`, with:
   - audit table and risk score,
   - old → new phase map,
   - reviewer-model decisions,
   - internal dispatch groups,
   - shared-ownership map,
   - collisions/risks,
   - review strategy and commands,
   - files changed and rollback command.

Never edit sub-task files. Never add, remove, or reorder steps. Never drop a criterion. Never change
a dependency. If the task file uses a format this skill cannot parse cleanly, stop and report; do
not half-edit it.

### Step 7: Self-check

Before reporting:

- [ ] Every step appears exactly once in the new Phase Overview.
- [ ] Every new phase's steps are a contiguous group of the old phases.
- [ ] Every dependency is still satisfied by the new order.
- [ ] Every old checklist item and rubric appears in at least one new phase.
- [ ] Same-ID different-scope items are merged, not duplicated.
- [ ] No same-level steps write the same file or test file.
- [ ] The step table `Phase` and `Parallel with` columns match the new groups.
- [ ] The schedule block and scheduling note match the step table.
- [ ] The Build Sequence note was added.
- [ ] The report exists and includes the exact command.
- [ ] No `[DONE]`/`[REVIEWED]` marker was touched.

## Output format

Print a compact report:

```
SDD plan optimizer — <task>

Current: 7 phases, 7 opus reviews, 19 steps
Proposed: 4 phases, 3 opus + 1 sonnet reviews, 19 steps
Risk: 8/10 → Guarded
Phase map:
  1 → 1  (01-04)                    opus
  2+3 → 2 (05-10)                   opus
  4+5 → 3 (11-15)                   opus
  6+7 → 4 (16-19)                   sonnet
Parallelism fixed: former Phase 2/3 overlap and Phase 4/5 overlap are now inside one phase.
Ownership risks: 0 collisions; 1 TBD (name it)
Command: sdd:implement-task <task> --max-iterations 1
Final review: not needed (guarded) | /review-local-changes --min-impact high (fast)
Applied: <task>, <report>
```

## Anti-patterns

- **Merging to hit a number.** If no safe adjacent merge exists, stop at the current count and say
  why. A 6-phase plan with a real security boundary is better than a 4-phase plan that mixes
  security and UI.
- **Downgrading security/migration/privacy to `sonnet`.** Keep `opus` where the risk is structural.
- **Recommending Fast for a shared-kernel or security task.** The saved review time is repaid with
  interest in the DoD/repair phase.
- **Using `sdd:code-reviewer` as a whole-task reviewer.** It only scores the phase slice. Use
  `review-local-changes` for the whole-diff fast path.
- **Using `--max-iterations 0` as a speed lever.** The phase review still runs in full; `0` only
  skips the fixes, deferring them to DoD/end-of-task where they are most expensive. The executor's
  config also resolves `--max-iterations || 3`, so `0` may be coerced to the default 3. Use `1` for
  guarded mode, or Fast mode with a whole-diff review.
- **Editing sub-task files.** The optimizer changes checkpoints, not implementation instructions.
- **Applying to an in-progress task.** A plan with `[DONE]`/`[REVIEWED]` markers has already run;
  rewriting its phases corrupts the resume contract.
