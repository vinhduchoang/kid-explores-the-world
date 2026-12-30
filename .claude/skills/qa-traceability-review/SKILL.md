---
name: qa-traceability-review
description: Use when reviewing acceptance criteria, test plans, traceability matrices, test IDs, verification-harness plans, or evidence claims for any feature/spec in Kid Explores the World. Checks AC testability, AC↔test/gate traceability, L0–L4 coverage (unit/integration/E2E mouse+touch/visual/perf/a11y/manual), TDD/ATDD evidence, flake policy, test data, and no-fake-green harness integrity; advisory, not test execution or sign-off.
---

# QA & Traceability Review

Advisory QA/SDET lens for whether a spec is testable, whether every acceptance criterion maps to concrete verification evidence, and whether the verification plan/harness can be trusted. It does **not** run tests, fabricate results/coverage, approve specs, or sign human gates.

Project documents are the source of truth. If this skill conflicts with `CLAUDE.md`, `docs/way-of-working.md`, `docs/testing/verification-harness.md`, `docs/specs/index.md`, `docs/design/interaction-design-rules.md`, an approved spec, or another current project document, **the project document wins**; report the conflict.

## When to use

Use for:

- Reviewing a feature `spec.md` verification matrix, AC wording, test plan, or test IDs before approval/implementation.
- Checking AC ↔ test/gate traceability and stable-ID/index consistency.
- Reviewing harness plans/changes: `verify`, artifacts, log scan, deterministic mode, test bridge, modules, `testCases`, flake policy, test data, seed.
- Checking claims that tests/verification are done or green (must be backed by real commands/artifacts).
- TDD/ATDD pre-review: failing test first, regression test for bugs, behavior-change synchronization.

Do not use as:

- A test executor, coverage tool, code review, or substitute for running `verify` and independent review.
- A human gate for science/ECE/culture/child-safety/legal/playtest/fun/art.
- A general spec-structure review or a specific domain review (use `feature-spec-review` or the relevant specialist skill).

## Inputs to read

**Required**

1. Target `spec.md` (FR/NFR/AC, verification matrix), linked `content.md`/trigger docs, test files/IDs, traceability matrix, `docs/specs/index.md`, test plan/harness docs.
2. `docs/way-of-working.md` (§6 TDD/change rules, §8 harness automation, §9 DoD, §10 gates, stable-ID rules).
3. `docs/testing/verification-harness.md` (layers L0–L4, S0b harness contract and implemented components, flake policy, spec linter; S0b implemented and G3 approved 2026-12-28; L3/human and feature coverage remain planned).
4. `docs/design/interaction-design-rules.md` §9 (mouse + touch E2E, target/hit audit, human 4yo checks).
5. `CLAUDE.md` (hard rules, DoD, current phase).

**Optional / on demand**

- `references/rubric.md`, `references/output-contract.md`, `references/source-map.md`.
- Research dossier: `docs/researchs/skills/qa-traceability-review/research.md` + `sources.md`.

If required inputs are missing, state the limit and review what exists; do not assume tests/harness exist.

## Review workflow

1. **Frame the review.** Name mode (spec testability / test-plan & harness / evidence-claim check), feature/phase, docs/tests reviewed with status, and whether harness/tests are implemented or planned. State limits.
2. **Check acceptance criteria testability.** Each FR/NFR → observable AC(s); each AC has precondition (Given), action (When), observable outcome (Then) or equivalent, and a named test/gate/method; split compound/vague ACs ("understand", "works well", "intuitive"); cover empty/error/edge states.
3. **Build/check traceability.** Map FR/NFR ↔ AC ↔ test/gate ↔ evidence bidirectionally. Flag orphan ACs, orphan tests, duplicate IDs, feature-scope ID issues, frontmatter/matrix mismatches, planned tests shown as evidence, missing changelog/index updates.
4. **Check test layers and coverage.** L0 anchor/edge/invariant simulation tests; L1 scene/save/offline/content validators (claim ledger, safety lexicon, l10n, schema, license); L2 mouse + touch E2E full core flow (or documented pointer-equivalence test), parent gate, reset/save; L3 visual baseline, perf, a11y (targets, captions, reduce-motion, flashing), log scan; L4 human gates/playtest (`MAN-*`). Include rapid taps, wrong drop, pause/resume, reload/offline, missing audio, locale switch, small viewport, low-end device, repeated completion.
5. **Check harness integrity ("no fake green").** `verify` exit codes + JSON report + artifacts for failures; log scan for Godot `SCRIPT ERROR`/unexpected warnings even when exit 0; deterministic mode (fixed FPS, seed, injectable clock, disabled random animations, viewport profiles); debug-only test bridge disabled/removed in production and no PII; content validators; visual baselines require approval (no auto-update); licensing/security checks; deliberate red→green demonstration where required. Planned harness ≠ implemented harness.
6. **Check flake/isolation policy.** No flaky logic tests; logic tests never retried; quarantine + investigate with artifacts and tracked flake rate; tests isolated/order-independent; no blind retries or retry-as-green; avoid hard-coded sleeps/shared mutable state/random seeds/wall-clock/locale dependence.
7. **Check test data/fixtures.** Deterministic, explicit, reproducible; anchor/claim fixtures sourced and traced to claim ledger/SME/reviewers; no placeholder promoted to approved test; no PII/child media in fixtures; no test-only production hacks; test bridge/commands documented.
8. **Check TDD/ATDD/change control.** Tests written/updated first and failing for the right reason; bug fix adds failing regression test first; behavior change updates spec + AC/tests + baselines/fixtures + traceability + changelog in same change set; no merge/done with failing checks, missing evidence, or unexplained flakes.
9. **Check human gates and claims.** Explicit `MAN-*`/playtest gates for science/ECE/culture/child-safety/legal/fun/art; automation not presented as sign-off; no "verified/approved/all tests pass" claim without real commands/artifacts; list what cannot be automated.
10. **Validate findings and write report** with output contract: exact `file:line`/test ID, issue, rule/source, concrete fix, confidence; compact proposed test matrix and traceability gaps; deduplicate; open questions + human gates + limits.

## MUST checks

- [ ] Every FR/NFR has observable AC(s); ACs have concrete preconditions/actions/observable outcomes and test method/gate; no vague/compound AC.
- [ ] Bidirectional traceability: every AC → ≥1 test/human gate; every test → AC/FR; no orphan/duplicate/renumbered IDs; frontmatter, spec, index, matrix consistent.
- [ ] Test layers: L0 anchor/edge/invariants; L1 integration/content validators; L2 mouse + touch full core flow (or documented pointer-equivalence), parent gate, reset/save; L3 visual/perf/a11y/log scan; L4 human gates/playtest.
- [ ] Edge cases covered: rapid taps, wrong drop, reset/pause/reload/offline, missing audio, locale switch, small viewport/low-end, repeated completion, empty/error states.
- [ ] Harness integrity: `verify` exit codes/JSON/artifacts; log scan for `SCRIPT ERROR`/unexpected warnings even if exit 0; deterministic seed/FPS/clock/viewport; debug-only test bridge off in prod; no auto-updated baselines; no fake green.
- [ ] Flake policy: logic tests never retried; quarantine + investigate; artifacts required; flake rate tracked; test isolation/order independence; retries not evidence.
- [ ] Test data/fixtures: deterministic, sourced, traced to claim ledger/reviewers; no PII/child media; no placeholders promoted; no test-only production hacks.
- [ ] TDD/ATDD/change control: failing test first; regression test first for bugs; behavior change updates spec + tests + baselines + traceability + changelog; no done with failing/missing evidence/unexplained flakes.
- [ ] Human gates explicit (`MAN-*`/playtest) and not replaced by automation; no invented test results/coverage/"verified" claims.
- [ ] Every finding cites exact `file:line`/test ID, rule/source, concrete fix, confidence; planned vs implemented clearly distinguished.

## SHOULD checks

- [ ] Proposed test matrix per AC: ID, layer, scenario/preconditions, data/seed, expected observable result, artifact, gate.
- [ ] Content validators cover claim ledger, safety lexicon, dialogue reachability/endings, l10n/VO/subtitle manifest, JSON schema, asset/license manifest.
- [ ] Visual regression masks/tolerance and explicit approval for baseline changes; screenshot/perf/a11y evidence on real browser/device (headless limitations noted).
- [ ] Status/changelog/version consistency across spec frontmatter, index, tests, traceability matrix.
- [ ] Test-data licensing/sources and anchor-case accuracy confirmed by SME/reviewer where required.

## MAY checks

- [ ] Suggest splitting a compound AC, adding Given/When/Then examples or Scenario Outline rows, or adding a lower-level regression test where an E2E test found a defect.
- [ ] Suggest a compact artifact list/command/report schema or a deterministic fixture strategy.

Detailed checks and examples: `references/rubric.md`.

## Severity rubric

| Severity | Meaning | Examples |
|---|---|---|
| **High** | Blocks approval or risks unverifiable/false-green delivery. | Untestable/ambiguous MUST AC; AC with no test/gate; test with no AC/FR; duplicate/renumbered IDs; missing mouse or touch E2E path for core flow; missing log scan (SCRIPT ERROR ignored when exit 0); missing `verify` artifacts/exit semantics; retries used as green or flaky logic tests; missing human gates for required safety/culture/ECE checks; false "all tests pass/verified" claim; missing TDD/ATDD regression for bug or behavior-change sync. |
| **Medium** | Material verification/test-design/harness gap to fix before implementation/approval. | Edge cases incomplete; deterministic mode/test bridge isolation unclear; visual baseline/approval process incomplete; test data/fixture sourcing unclear; flake-rate tracking plan missing; coverage of perf/a11y/l10n checks thin; proposed matrix lacks artifacts/data. |
| **Low** | Clarity, naming, structure, optional improvement. | Test naming/ID cleanup, optional extra scenario, matrix formatting, documentation clarity. |

Rules: severity reflects risk to real verification and approval, not reviewer effort; merge duplicates; planned tests are not automatically High, but missing verification mapping for a MUST/AC is; do not penalize the absence of an unimplemented harness as a defect by itself — flag missing plan/evidence honestly.

## Output contract

```markdown
## QA & Traceability Review — <FEAT-ID / artifact>

**Verdict:** ready for review | needs changes | blocked
**Mode:** spec testability | test plan/harness | evidence-claim check
**Scope:** <feature/phase, files/tests reviewed, static/planned/implemented status>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- [QA-H-01] `file:line` / `TEST-ID` — **Issue:** ... **Rule/source:** ... **Impact:** ... **Suggested fix:** ... **Confidence:** high|medium|low

### Medium / Low
- ...

### Traceability gaps
- <FR/AC → missing test/gate; orphan test; ID/index mismatch; planned vs implemented>

### Proposed test matrix
| AC/FR | Test ID | Layer | Scenario / data | Expected observable result | Artifact | Gate |
|---|---|---|---|---|---|---|

### Harness / false-green risks
- <risk + evidence + fix>

### Human gates needed
- Science/ECE/culture/child-safety/legal/playtest/independent review — why; this review does not sign.

### Open questions / human decisions
- ...

### Limits of this review
- <not run/not read; tests planned not executed; no coverage/verification claim; advisory only>
```

Verdict: `ready for review` = no High/Medium findings in scope (not approved); `needs changes` = one or more High/Medium; `blocked` = required inputs missing, normative conflict needs owner decision, or verification claims cannot be assessed.

## Evidence and confidence

- Cite exact `file:line` or test/AC/FR IDs and rule/source from `references/source-map.md`.
- Never invent test results, pass/fail status, coverage, execution logs, or artifact paths. Say "planned/not implemented/not run" when true.
- Distinguish Fact / Inference / Recommendation; keep confidence honest; cite external methodology only with its limitation noted.

## Human escalation / cannot approve

Escalate when a finding needs SME/ECE/culture/child-safety/legal/playtest judgment, when real test execution/artifacts are claimed but absent, when harness/spec conflict needs owner decision, or when an evidence claim cannot be verified. This skill cannot run tests, certify coverage, sign `MAN-*` gates, approve specs/tests, or declare a feature verified.

## Conflict rule

1. Current project docs (especially `docs/way-of-working.md`, `docs/testing/verification-harness.md`, `docs/design/interaction-design-rules.md`, `docs/specs/index.md`, `CLAUDE.md`, approved specs) win over this skill and external methodology.
2. If external tool defaults conflict with project policy (e.g., Playwright retries vs project "logic tests never retried"; test pyramid minimal E2E vs project mouse+touch E2E requirement), project policy wins and is reported.
3. If project docs conflict (e.g., draft harness vs planned test IDs), flag for owner; do not silently choose; distinguish target contract from current state.

## Maintenance

- **Version:** 1.0.1
- **Owner:** project (QA/test-design review support)
- **Last reviewed:** 2026-12-28
- **Next review:** 2027-06-28
- **Cadence:** every 6 months, or when `docs/testing/verification-harness.md`, tooling/tool versions (Godot/Playwright/GUT/GdUnit4), or project testing rules change; also after a harness incident or eval failure.
- **Research dossier:** `docs/researchs/skills/qa-traceability-review/research.md` + `sources.md`
- **Eval:** `docs/researchs/skills/qa-traceability-review/eval.md`
- **Change log:** `CHANGELOG.md`