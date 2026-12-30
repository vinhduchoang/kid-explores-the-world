# Changelog — deep-implement

## 1.1.0 — 2026-12-30

- Renamed milestone to **roadmap plan**; `--plan-close` replaces `--milestone-close`; closure archives closed plans under `docs/roadmap-plans/archive/`, updates archive index, and keeps scratch/transcripts in ignored artifacts.

## 1.0.1 — 2026-12-29

- Fixed default plan status selection (`implementing`/`approved`) and added explicit plan lifecycle transitions (`approved` → `implementing` → `closed`).
- Aligned review-loop rules with the zero Critical/High/Medium gate: no waiver; blocked human decision is recorded separately.
- Requires a roadmap plan/approved plan path; ad-hoc task-contract exception removed.
- Clarified commit/push requires explicit human user authorization.

## 1.0.0 — 2026-12-28

- Initial `/deep-implement` workflow skill: preflight approval/toolchain checks, task-DAG
  execution with fresh Developer/Code Reviewer dispatch, severity-gated root-cause fix
  loops with bounded rounds, fresh verification, final plan review, and closing
  retrospective/playbook handoff.
- Added execution-loop reference: briefs, triage/loop ledger, freshness rules, scope/
  human-gate rules, final verification checklist, and retro handoff.
