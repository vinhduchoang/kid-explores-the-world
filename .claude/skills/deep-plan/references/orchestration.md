# Deep Plan — Orchestration Reference

## 1. Run state and persistence

- Working packets/notes: `artifacts/workflows/<UTC>-<4hex>/` (ignored; write `.gdignore` if
  needed). Never commit raw agent transcripts or host-specific paths.
- Final durable plan: `docs/roadmap-plans/<PLAN-ID>.md`, linked from the final report.
- If plan mode is active, edit only the native plan file; keep packets inline in the plan
  or working context, then apply approved repo edits after leaving plan mode.
- Do not create a second copy of the plan in `docs/plans/` or `PLAN.md`.

## 2. Agent dispatch brief template

Each subagent starts with a fresh context; include objective, inputs/paths, boundaries,
output contract, and no pre-baked conclusions. Do not paste your proposed answer.

```text
You are the <role> agent for /deep-plan on plan <ID/objective>.
Read and follow your role skill (<path>) and active playbook (<path if exists>).
Read the current project docs and files listed below; do not rely on chat history or old
git history. This is synthetic/real project context as stated.

Inputs:
- Plan Frame: <inline or path>
- <prior packet paths / relevant specs / docs>
- Expert/domain advisory inputs (if any): <paths>

Task:
<stage-specific ask: synchronize/scope, test plan, technical design, cross-review>
Constraints:
- Planning only; no code/test/spec edits; no approval claims.
- Cite file:line or exact quotes; mark UNKNOWN/proxy/assumptions; no invented thresholds/commands.
- Output contract: <role packet sections>; include a short Retro note.

Return your packet in the requested format and note missing/unreadable inputs or blockers.
```

## 3. Stage sequencing

- **PO first** because scope/business conflicts change the QA and technical questions.
- **QA then Tech** after a PO packet exists: QA test IDs/scenarios/seam requests are
  required input for the Technical Lead's task DAG. Both read the PO packet and project
  docs. A read-only Tech architecture draft may run in parallel only if the Technical Lead
  reconciles the QA packet before the task DAG freeze/plan quality gate. If the plan
  is tiny, ask for compact packets rather than skipping checks; if a required role/packet
  is unavailable, mark the gap explicitly.
- **Cross-review** after the three packets; send each role the other packets (paths or
  compact inline). Ask only for blocking/material conflicts + evidence, not a rewrite.
- Max 2 cross-review rounds; after that, record unresolved items as owner decisions.
- **Specialist fan-out** (existing advisory agents) only for domain risk triggers:
  child development/ECE → `early-childhood-educator`; child safety/privacy → 
  `child-safety-privacy-reviewer`; culture → `culture-festival-reviewer`; interaction/
  accessibility → `interaction-accessibility-reviewer`; game design/fun/scope →
  `kids-game-designer`; test-plan review → `qa-test-designer`. Use their skills. These
  are advisory, not human gates, and do not replace PO/QA/Tech accountability.

## 4. Cross-review prompt

```text
Review the other role packets for plan <ID> as <role>.
Read: <packet paths>, relevant specs/plan.
Find only material issues: contradictions, scope drift, untestable requirements, missing
coverage, infeasible assumptions/commands, privacy/architecture violations, or unowned
dependencies. For each: ID, severity, evidence path/line, proposed resolution, owner.
Also state which parts you agree with. Do not edit files or approve gates.
Return <= <N> bullets; include a Retro note.
```

Resolution hierarchy: project hard rules/human gates/approved specs > business constraints/
user safety > QA testability/coverage > technical convenience. Record each resolution in
the roadmap plan or working notes; unresolved means owner decision with recommendation.

## 5. Failure / fallback handling

- Missing/unreadable required input: limit scope, list it as an open question; do not
  fabricate. Blocking missing docs → ask owner before proceeding.
- Agent unavailable/failed: retry once with a clarified brief; if still unavailable, run
  the role's skill in the main context and **label it as non-independent / not a separate
  role review** in the plan. Never fake a cross-review or independence.
- Conflicting agents: do not average; choose by source hierarchy, record dissent, escalate
  product/safety/architecture trade-offs.
- Out-of-scope idea: park with trigger; do not let it enter the task DAG.

## 6. Plan quality gate (all must be yes before presenting)

- [ ] Objective/gate/boundary and spec statuses are current and cited.
- [ ] Every Now item has spec/AC/verification/owner; ideas are classified; no hidden scope.
- [ ] Every AC maps to at least one test/gate; every test maps to AC/requirement or is
      explicitly shared/harness-only; no vague/compound AC unresolved.
- [ ] Every task has linked spec/AC/test IDs, files/areas, dependencies, exact existing
      verification command/evidence, and reviewable scope.
- [ ] Every technical assumption is verified locally or marked open/spike; no invented API/
      version/command/threshold.
- [ ] Human gates and spec-approval blockers are explicit; no agent approval/verification.
- [ ] Cross-review conflicts resolved or logged as owner decisions; all role retro notes
      captured; missing inputs disclosed.
- [ ] No duplicate normative requirements; plan links canonical specs and does not override
      them.

## 7. Plan-mode and owner-approval behavior

- In plan mode: produce the plan in the native plan file; include proposed canonical file
  edits separately; do not apply until approval and exit from plan mode.
- Outside plan mode: present a compact summary + plan path/proposal; wait for explicit
  owner approval before writing `docs/roadmap-plans/<PLAN-ID>.md` and canonical edits.
- Plan approval ≠ spec approval ≠ human gate sign-off. Apply canonical edits as drafts/
  review per lifecycle unless the owner explicitly approves a specific spec revision; list
  every remaining approval blocker for `/deep-implement`.
- When applying edits: update version/changelog/frontmatter statuses correctly, preserve
  IDs, update traceability/index only as needed, and re-run `npm run check` or the project's
  spec linter if a canonical doc changed.

## 8. Planning retrospective handoff

After the plan is approved/applied (or as an appendix in plan mode), dispatch
`retrospective-facilitator` with: plan ID, role Retro notes, cross-review conflict
count/rounds, open owner decisions, and any planning failures/rework. Ask for a short
planning retro under `docs/retros/` (`<date>-<plan>-planning.md`) following
`docs/templates/retrospective.md`; action items owned/verifiable; ≤3 playbook deltas per
role with evidence and counters (start `proposed` for single-incident lessons); prompt/skill
changes as unapproved proposals. Record the retro path in the summary.
