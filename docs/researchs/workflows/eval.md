---
id: EVAL-WORKFLOW
title: "Roadmap Plan Workflow & Agent Team — Evaluation Report"
status: active
version: 1
owner: project
last_updated: 2026-12-28
---

# Evaluation — Workflow Agents and Skills

## 1. Method

Fixtures are synthetic and clearly labeled **not project specs**:

| Fixture | Purpose | Eval key |
|---|---|---|
| `FIX-WF-001-planning/` | Business spec sync, gaps, scope triage, test plan, technical plan | `eval-keys/FIX-WF-001.md` |
| `FIX-WF-002-implementation/` | Code/test/evidence review defects | `eval-keys/FIX-WF-002.md` |
| `FIX-WF-003-retro/` | Session record and role notes for retrospective | `eval-keys/FIX-WF-003.md` |
| `FIX-WF-004-tdd/` | Pure JS TDD/DDD implementation task | `eval-keys/FIX-WF-004.md` |

- **Baseline runs:** fresh general-purpose agents given only the fixture files and a role
  prompt, with no new workflow skill, instructed not to read eval keys/runs and not to edit
  files. Summary: `eval-runs/baseline.md`.
- **Skill-enabled runs:** fresh general-purpose agents instructed to read the new
  `code-reviewer`/`product-owner`/... agent file + primary skill (and reference when
  needed), then the same fixture, with the same no-edit/no-key isolation. Summary:
  `eval-runs/skill.md`.
- **Developer TDD eval:** ran in an isolated ignored working copy under
  `artifacts/workflows/eval-dev/`; no production files were touched.
- **Environment note:** the running Claude Code session did not list the six newly created
  project agents at first (they were added mid-session; existing project agents were
  listed); they appeared later after runtime refresh. Skill-enabled runs therefore used
  `general-purpose` agents instructed to load the new agent file + skill. Auto-discovery by
  name is now visible in this session; a fresh-session smoke test is still recommended.
- Scoring is outcomes-based against the eval keys, not exact wording. Evals are one
  baseline or skill sample per role where run (Developer TDD is skill-only; the registered
  `product-owner` and `code-reviewer` post-implementation runs are recorded separately in
  `eval-runs/registered-agents.md`), synthetic, non-statistical. They check instruction
  following and structured coverage, not child/safety/cultural correctness.

## 2. Results summary

| Fixture / role | Baseline coverage (eval key) | Skill-enabled coverage | Observed difference |
|---|---|---|---|
| FIX-WF-001 — Product Owner | P1–P10 caught; overstepped into QA/tech; classification mostly fine | PO-01..PO-10 caught P1–P10; explicit S-01..S-08 scope table (quick win caption/volume Now; co-op/analytics/voice/Rust rejected; colour Next; AI story Research; co-play deferred); proposed deltas, 5 owner questions with defaults/blocking, QA/Tech/gate handoffs, Retro note | Consistent scope/delta/decision contract; baseline already strong |
| FIX-WF-001 — QA Lead | P1–P10 strong; overstepped into tech/privacy | P1–P10 strong in handoff, explicit test matrix/commands/evidence, role boundaries labelled | Structure/traceability/handoff; baseline already strong |
| FIX-WF-001 — Technical Lead | P1–P10 strong; also covered business/QA defects; task list less formal | P1–P10 strong; decisions TD-01..06, findings TL-01..06, dependency-ordered DAG T0–T6 with verification/risks, explicit unverified-toolchain assumptions and handoffs | Consistency/feasibility/task structure; baseline already strong |
| FIX-WF-002 — Code Reviewer | R1–R8 caught; free-form severity, no contract/re-review table | R1–R8 caught + count rendering/root scoping/unguarded getItem; full contract/severity/re-review table/Retro note | Consistency/evidence structure; baseline already strong |
| FIX-WF-003 — Retrospective | Strengths/causes/6 owned actions; no playbook/schema/governance | Strengths/causes/5 actions; playbook deltas ≤3/role, proposed/status, prior-check, prompt-change approval gate, one correction round | Governance/self-improvement mechanism added |
| FIX-WF-004 — Developer TDD | Not run (baseline general-purpose would be asked to implement without TDD skill; see note) | RED 0/12 on stub → GREEN 12/12; pure module, 92 lines/199 test lines; AC-01–04 + NFR-01 mapped; ambiguity decisions listed | Demonstrates TDD-first/evidence report; no baseline comparison needed for a single task |

## 3. Notes and adjustments

- Baseline agents were already strong on these synthetic fixtures. This mirrors the
  Batch 1 specialist-skill eval: measurable value is mostly consistent role contracts,
  scope/testability structure, evidence rules, and guarded retro/playbook mechanics rather
  than raw defect recall.
- The QA skill run used the QA output contract and produced traceability scenarios/evidence
  columns, explicit proxy/UNKNOWN labels, no-PII data rules, and technical seam handoff. It
  still mentioned technical/business conflicts in findings (flagged as PO/TL handoffs); in
  real `/deep-plan` the orchestrator feeds the PO packet first and cross-reviews.
- The Code Reviewer skill run produced a strict `changes requested` verdict with structured
  severity, file:line evidence, re-review table, and a concrete Retro note; no unsupported
  XSS claim.
- The Retrospective skill run produced itemized per-role playbook deltas with evidence and
  `proposed` status and correctly treated role notes as systemic signals, not blame.
- Developer TDD skill run: wrote 12 behavioral tests first, reported genuine RED 0/12 from
  the stub, then implemented and refactored to GREEN 12/12; an independent rerun of
  `node --test test/counter.test.mjs` in `artifacts/workflows/eval-dev/` confirmed 12/12
  with no skipped/todo tests. It handled unspecified reset/read-failure transitions with
  explicit documented decisions and no DOM/timers/dependencies/PII.
- New agent types became visible in the running session after the refresh; the six agent
  descriptions are registered. All five role skill evals (Product Owner, QA Lead,
  Technical Lead, Code Reviewer, Retrospective Facilitator) completed via fresh agents
  loading the new agent file + skill; the six agent names are now available in the
  session's Agent tool. The skill-enabled PO run proposed a coherent scope table,
  quick-win selection, owner questions with defaults, and gate/handoff list while staying
  advisory (no approval claim).
- Across skill runs, outputs were longer than baselines (richer contracts); this is a
  token-cost trade-off noted in `research.md`, not a correctness failure. For routine
  small changes, `/deep-plan` allows compact packets rather than full ceremony.
- After runtime refresh, the actual `product-owner` agent type was also run on the same
  fixture; it covered the eval key (PO-01..PO-07, scope table B-01..B-07, owner
  questions/handoffs, no approval claim), confirming the registered agent works. The
  registered `code-reviewer` agent type was used for the independent post-implementation
  review; its initial `changes requested` findings CR-001..CR-006 and the fix/re-review
  record are in `eval-runs/registered-agents.md`.

## 4. Limitations and decision

- Small sample, single run per role, synthetic fixtures; no statistical generalization.
- Skill-enabled runs were not executed through the full `/deep-plan`/`/deep-implement`
  orchestrator (cross-review/fix loop/shared artifacts) because those workflows require
  owner approval and approved specs; only role packets/one developer TDD task were
  evaluated. Orchestration is validated by static contract/validator and will be validated
  on the next real plan. The registered-agent post-implementation review is recorded
  in `eval-runs/registered-agents.md`; the TDD working copy is ignored (`artifacts/`) and
  not reproducible from a clean clone without re-running the fixture.
- New agent auto-discovery by name was not initially observable in this running session
  (the six names appeared after runtime refresh); a fresh-session smoke test is still
  recommended before relying on @agent-name triggering. The later registered agent types
  were used for a post-implementation independent review (see `eval-runs/registered-agents.md`).
- Recommendation (pending human owner approval): **adopt the workflow/skills as
  experimental v1.1.0 (workflow/role skills; specialist skills per their changelogs)**, run them on the next real plan, and refine via retro
  playbook/evals. No production feature implementation or gate approval occurred; this
  eval report is not an owner approval record.
