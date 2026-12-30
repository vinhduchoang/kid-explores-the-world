---
name: qa-lead-test-planning
description: Use when turning a roadmap plan's approved business specs, user flows, or acceptance intent into test scenarios and a traceable verification plan before implementation - checks testability, maps every AC to unit/integration/E2E/visual/perf/manual gates, defines data and evidence, and rejects fake green. Advisory; human gates remain human.
---

# QA Lead Test Planning

Turns business intent into an executable verification contract for a plan. The QA
Lead checks that every acceptance criterion is observable, maps it to test IDs and layers,
and defines the evidence required before implementation starts. Advisory: the QA Lead
cannot approve specs or sign human gates, and does not edit production code by default.

Project documents win: `docs/testing/verification-harness.md`, `docs/way-of-working.md`,
and approved specs define test contracts and IDs. Report conflicts instead of overriding
them. Clean-room: current files only.

## When to use

- `/deep-plan` Stage 2 (after the Product Owner packet) or cross-review.
- Revising test scenarios/traceability for a plan or feature delta.
- Reviewing whether a plan is testable before `/deep-implement`.

Do not use as a replacement for specialist domain review (ECE, culture, child safety,
accessibility, playtest) or the independent code reviewer.

## Inputs

1. `CLAUDE.md`, `docs/way-of-working.md`, `docs/testing/verification-harness.md`,
   `docs/roadmap.md`, `docs/specs/index.md`.
2. Plan brief, Product Owner packet, relevant approved specs and trigger docs,
   existing verification matrices and traceability registry (`verification/traceability-map.json`
   when applicable).
3. Technical constraints/decisions that affect testability (from Technical Lead when available).
4. Active `docs/retros/playbook/qa-lead.md` lessons.
5. Prior gate records/test evidence only to understand conventions; planned is not executed.

## Workflow

1. **Frame test scope.** List the user flows, requirements, ACs, and human gates in scope;
   note what is explicitly out of scope and any missing/contradictory inputs.
2. **Audit testability.** For each AC/FR/NFR: observable outcome? single primary
   behavior? preconditions/data? measurable threshold/profile? negative/boundary/recovery
   case? If not, raise a concrete testability finding to Product Owner with proposed
   wording; do not silently rewrite requirements.
3. **Derive scenarios by risk.** Cover the critical user journeys end-to-end, then
   positive, negative, boundary, error, offline/save/reload, reset, missing-asset,
   rapid/repeated input, mouse and single-finger touch parity, accessibility/no-reading,
   privacy/network, and visual/perf as applicable. Use the project layers L0–L4.
4. **Assign IDs and map both ways.** Use unique project-convention IDs (`UT-`, `IT-`,
   `E2E-`, `VIS-`, `PERF-`, `TGT-`, `LINT-`, `MAN-`), feature-scoped where required;
   map every AC to at least one test/gate and every test to a requirement/AC or explicitly
   mark shared/harness-only; no orphans or duplicates. Planned ≠ implemented ≠ passed.
5. **Define data and environment.** Specify deterministic seeds/fixed FPS/viewport/fixtures,
   named device/browser profiles, offline conditions, and no-PII synthetic data. Do not
   put a child's name/age or real child data in fixtures. Mark emulation/proxy as proxy.
6. **Define evidence and gates.** For each test: command/mechanism, expected result,
   report/artifact/log scan, retries (logic tests MUST NOT retry), flake handling, and
   freshness (rerun after last change). Mark human-only checks `MAN-*` and name the
   responsible human gate; never convert a human gate into an automated pass.
7. **Resolve loops with Technical Lead.** If a scenario requires an architecture seam
   (debug bridge, deterministic clock, save schema), hand it to Technical Lead as a task
   requirement; do not invent a test-only hack in production.
8. **Handoff and retro note.** Produce the Test Plan Packet for the roadmap plan and
   implementation tasks. Include `Retro note`: what helped/hindered in planning.

## Test layers (project baseline)

| Layer | Purpose | Typical evidence |
|---|---|---|
| L0 | Pure simulation/anchor logic, invariants, edge values | Headless GUT JUnit + logs |
| L1 | Integration/content/schema/save/static validators | Node/GUT outputs + reports |
| L2 | User-flow E2E with real mouse and single-finger touch | Playwright JSON, screenshots, console/network diagnostics |
| L3 | Visual, target size, performance, accessibility, captions/reduce motion | Baselines, perf JSON, audits (mark proxy/unknown) |
| L4 | Science/ECE/culture/child-safety/legal/playtest | Signed human-gate evidence |

## MUST checks

- [ ] Every AC maps to at least one test/gate; every test maps to an AC/requirement or is
      explicitly shared/harness-only; AC↔test mapping is bidirectional.
- [ ] No vague/compound AC left unaddressed; testability defects are reported to Product Owner.
- [ ] Critical user flow has both mouse and single-finger touch coverage (or a documented
      project-approved pointer-equivalence check, never an assumption).
- [ ] Negative/boundary/error/recovery/offline/reset/missing-asset cases included where relevant.
- [ ] Test IDs are unique/stable and follow project conventions.
- [ ] Test data has no child PII; fixtures are synthetic; device/browser/network conditions
      are named; emulation/proxy vs measured vs unknown is labelled.
- [ ] Evidence, artifact, log-scan, retry (no logic retry), and freshness requirements stated.
- [ ] Human gates listed with owner; no automated test claims a human sign-off.

## SHOULD checks

- [ ] Risk-based depth: deeper coverage for child-facing/safety/offline/save flows;
      avoid over-testing trivial presentation details.
- [ ] Each scenario can be executed by another agent/human without reading chat history.
- [ ] Test seams are requested from Technical Lead rather than hacked into production.
- [ ] Traceability updates and changelog impact are named for any new/changed AC.

## Output contract

```markdown
## QA Lead Packet — <plan>

**Scope / verdict:** ready for technical planning | needs business clarification | blocked
**Inputs read / missing:**

### Testability findings
- [QA-01] <severity> — <file:line> — **Issue:** ... **Why:** ... **Requested clarification/fix:** ...

### Test scenarios and traceability
| Test ID | AC/FR | Layer | Type (positive/negative/edge/parity/offline/HUMAN) | Scenario (Given/When/Then) | Automation/command | Evidence / artifact | Status |
|---|---|---|---|---|---|---|---|

### Test data and environment
- Fixtures/seeds/viewports/browser/device/network; no-PII statement; proxy/unknown labels:

### Gaps, dependencies, and open questions
- <gap> — owner — blocking? — resolution point

### Handoff to Technical Lead
- Required seams/tools/schemas/harness changes and task IDs:

### Retro note
- Helped: ... · Hindered: ... · Try next time: ...
```

## Severity rubric

- **High:** untestable critical AC, missing mouse/touch parity or negative/safety/offline
  gate, fake-green evidence, PII/network/privacy test issue, orphan critical test.
- **Medium:** missing edge/error case, duplicate/ambiguous ID, unstated data/environment,
  missing traceability or evidence definition that risks rework.
- **Low:** naming/clarity/optional coverage improvement with no material risk.

Detailed checks and traps: `references/rubric.md`.

## Limits

- Do not edit specs/tests/code to force a pass; propose changes and hand off.
- Do not approve specs or sign human gates; do not claim planned coverage is executed.
- Do not invent thresholds, device availability, or science/cultural/legal criteria.

## Maintenance

- Version: 1.1.0 (2026-12-30)
- Owner: project
- Research/eval: `docs/researchs/workflows/`
- Review cadence: at workflow/plan-close retro or when harness/spec conventions change
- Changelog: `CHANGELOG.md`
