# Eval run — baseline (fresh general-purpose agents, no new workflow skills)

Date: 2026-12-28. Five fresh-context agents were given only the relevant synthetic fixture
files and a role prompt, with explicit instructions not to read eval keys/runs and not to
edit files. Outputs below are summarized; full agent messages were not committed.

## FIX-WF-001 planning — baseline results

- **Baseline Product Owner:** verdict blocked/needs reconciliation; caught status
  contradiction, reading/no-reading conflict, drag-vs-tap vs tap fallback, 3-vs-4 step
  drift, drag-only FR, vague/compound ACs, missing AC-03 mapping, test-scenario AC-99/
  duplicate IDs/retry/PII/mouse-only/false negative claims, technical constraints
  (Rust web GDExtension/CDN/Godot 4.8/child PII), scope classification of all backlog
  ideas, and proposed deltas. Overlapped QA/tech concerns (no strict role boundary).
  Missed none of the eval-key items; did not produce separate QA/test matrix or task DAG.
- **Baseline QA Lead:** caught status contradiction, vague/compound AC, compound AC-02
  (not AC-03? caught missing frontmatter mapping), drag/tap/no-reading/3-vs-4 step/audio
  unlock/captions gaps, duplicate test ID/AC-99/PASS-planned/retry/PII/mouse-only/false
  negative, technical constraints, scope triage, and proposed a corrected minimal test
  plan. Also reviewed technical/privacy issues outside QA ownership.
- **Baseline Technical Lead:** caught status/flow/drag/reading/step/AC conflicts, test
  plan defects, all technical violations (Rust GDExtension, CDN, Godot 4.8, PII/analytics/
  voice/AI), proposed decisions/tasks and verification. Also covered business/QA defects.
- **Key gap:** all three were individually strong (no seeded defect missed) but outputs
  overlapped heavily, did not distinguish role boundaries/handoffs consistently, and did
  not produce a single role-specific output contract/cross-review structure. Baseline
  agents often imposed their own template.

## FIX-WF-002 implementation — baseline results

- **Baseline Code Reviewer:** verdict not ready/reject; caught persistence/reset mismatch
  (AC-01/02), storage failure false success/swallowed error (AC-03/NFR-02), duplicate
  render/listener/timer leak and global state/root scoping (NFR-01), vacuous tests and
  fake-green handoff (required verification), missing count rendering/polling/unguarded
  `getItem`, duplicate helper/dead state. It did not invent an XSS finding for fixed HTML.
- **Key gap:** caught the seeded defects, but output was free-form (Critical/High/Medium/Low
  without the project review contract, re-review table, evidence-freshness checks, or
  Retro note); it could not run missing fixture commands and appropriately noted limits.

## FIX-WF-003 retrospective — baseline results

- **Baseline retrospective:** blameless; caught strengths (scope triage, early AC→test
  link, platform flag, genuine findings), systemic causes (assertion over artifact,
  happy-path test mapping, summary-based review, evidence conflation, workaround closure,
  scope-change handoff), and 6 owned/verifiable action items. It did not include playbook
  delta governance (≤3/role, counters, `proposed`/retired, prompt-change approval) or a
  formal prior-action table (noted first retro).
- **Key gap:** no explicit self-improvement mechanism/playbook schema or change-control
  boundary for prompt updates.

## Baseline conclusion

Modern baseline agents are strong; as in the Batch 1 specialist-skill evals, the new
skills' expected value is **consistent role-specific contracts, separation of duties,
testability/evidence structure, bounded review/handoff, and guarded improvement loops**,
not recall uplift over a capable baseline. The skill-enabled runs are compared in
`eval-runs/skill.md`.
