# Changelog — deep-plan

## 1.1.0 — 2026-12-30

- Renamed milestone plan to **roadmap plan**: plan IDs `PLAN-<phase>` under `docs/roadmap-plans/` (e.g. `1E` → `PLAN-1E`); added active-context/archive policy and clarified `docs/roadmap-plans/archive/` is not preloaded.

## 1.0.1 — 2026-12-29

- Sequenced QA Lead before Technical Lead so QA test IDs/seam requests are required input to the task DAG.
- Made the planning retrospective an explicit closing stage with facilitator handoff.
- Replaced tool-specific argument-substitution wording with a plain-language plan argument rule.

## 1.0.0 — 2026-12-28

- Initial `/deep-plan` workflow skill: plan intake/frame, Product Owner → QA Lead +
  Technical Lead packets, bounded cross-review/reconciliation, lean roadmap plan,
  quality gate, owner decision/application, and planning retro notes.
- Added orchestration reference: brief templates, stage sequencing, specialist fan-out,
  fallback handling, quality gate, and plan-mode/owner-approval rules.
