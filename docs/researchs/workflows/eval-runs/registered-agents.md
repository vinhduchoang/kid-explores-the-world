# Eval / verification run — registered project agents

Date: 2026-12-28/29 (UTC+7). These runs used the actual registered `.claude/agents/` agent
types after the running session refreshed its agent registry; they are separate from the
general-purpose skill-loading evals in `skill.md`.

## 1. `product-owner` agent on FIX-WF-001 (registered type)

- Fresh registered `product-owner` agent read only the synthetic fixture after the skill
  eval; no eval keys/runs read; no files edited.
- Verdict: needs reconciliation; advisory/no-approval stated; inputs read/missing listed.
- Findings PO-01..PO-07 covered the seeded eval-key items: draft/approved status conflict,
  no-reading vs reads conflict, child PII in fixture/technical note, Rust web GDExtension/
  CDN/Godot 4.8 vs pinned constraints, vague/compound/unmapped ACs, 3-vs-4 steps + drag vs
  tap + parent co-play ambiguity, test-scenario AC-99/duplicate ID/PASS-planned/retry/
  mouse-only/touch-assumed/false-negative, missing harness changes.
- Scope table B-01..B-07: caption/volume quick win Now; colour sort Next; online co-op/
  analytics/voice chat/AI story from name/Rust web Rejected; each with owner/rationale.
- Proposed business deltas, 5 owner questions with defaults/blocking gates, QA/Tech/gate
  handoffs, Retro note. This confirms the registered agent type works; granularity differs
  slightly from the general-purpose skill-enabled PO run (PO-01..PO-10 / S-01..S-08) but
  both hit the eval key.
- Files touched: none.

## 2. `code-reviewer` agent — independent post-implementation review

- Fresh registered `code-reviewer` agent reviewed the uncommitted workflow/agent/skill
  additions read-only using `evidence-based-code-review`.
- Verdict at first review: **changes requested**.
- Findings:
  - **CR-001 (High):** workflow records (plan/retro/playbook) were not compatible
    with the existing S0b spec linter; generated retro/playbook or closed plan could fail
    `verify`. Fix applied: `docs/roadmap-plans/` and `docs/retros/` excluded from spec-lint
    with a spec-linter test; verification-harness doc updated; template path fixed.
  - **CR-002 (Medium):** `/deep-implement` default status used invalid `in-progress`,
    lacked plan `implementing`/`closed` lifecycle transitions. Fix applied: status
    selection/transition/closure rules added.
  - **CR-003 (Medium):** planning retro was not authorized in facilitator/retro docs or
    mappings. Fix applied: `/deep-plan` added to retrospective skill/agent/docs/mapping.
  - **CR-004 (Medium):** Technical Lead was dispatched in parallel without the QA packet
    its skill requires. Fix applied: QA Lead → Technical Lead sequencing; Tech task DAG
    reconciles QA test IDs.
  - **CR-005 (Medium):** developer-facing commit/push wording allowed "orchestrator"
    authorization. Fix applied: only explicit human user authorization.
  - **CR-006 (Medium):** eval report cited unrecorded registered-agent runs/"final
    verification notes". Fix applied: this file records them; eval report links here.
- Low notes addressed: G3 status in `qa-traceability-review` skill; Pi/`$ARGUMENTS`
  wording; workflow validator scan/skill-mapping coverage; removed ad-hoc task-contract
  exception; owner-waiver line aligned with zero Critical/High/Medium gate; playbook README
  wording; eval decision phrased as recommendation pending owner approval.
- Evidence run by reviewer: `workflow:check` PASS, spec linter 0 issues, `test:harness`
  49/49, developer TDD eval 12/12; it did not run `check`/`verify` because those write
  artifacts.
- Fix verification/re-review result: second independent re-review confirmed CR-001..CR-006
  resolved (workflow:check PASS, spec linter 0 issues, test:harness 50/50, TDD eval 12/12)
  and raised one Medium freshness finding, CR-007: the recorded verify artifacts predated
  the last documentation edits. Low consistency notes (stale G3 status/version references
  and planning-retro flow wording) were fixed in the same pass. Final post-edit
  verification then ran with no subsequent edits: `npm run check` PASS, `npm test`
  2/2, `npm run test:web` 2/2, `npm run verify` 12/12 checks and 61 tests,
  `npm run test:harness` 50/50, `npm run workflow:check` PASS, and
  `npm run spike:1d:test` 16/16. The first final PASS verify run was
  `20261228T170848242Z-bd8f` (12/12 checks, 61/61 tests); an earlier attempt
  `20261228T170800600Z-7574` failed with `TOOLCHAIN_MISSING` before the correct Godot path
  was set and is not relied on. Fresh run IDs are in `artifacts/verify/` and `artifacts/s0a/`;
  closure review confirmed the artifacts and then requested this record cite the run ID and
  fix CR-008 (CRLF-tolerant workflow frontmatter parsing); those fixes were followed by the
  final post-edit verification run.
