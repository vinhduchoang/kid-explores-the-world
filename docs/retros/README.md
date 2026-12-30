---
id: INDEX-RETROS
title: "Retrospectives — Index and Contract"
status: draft
version: 1
owner: project
last_updated: 2026-12-28
---

# Retrospectives and Continuous Improvement

Retrospectives are a required closing step of `/deep-plan` planning sessions,
`/deep-implement` implementation sessions, and plan closures. They are **blameless**:
focus on contributing causes in specs, tasks, tools, skills, verification, and handoffs —
not on blaming an individual or agent.

## Files

- One record per session/plan-close under `docs/retros/`, named `<YYYY-MM-DD>-<scope>.md`
  (start from `docs/templates/retrospective.md`). Closed plans live in
  `docs/roadmap-plans/archive/` as cold audit records and are not auto-loaded.
- Role playbooks: `docs/retros/playbook/` contains per-role files (`<role>.md`) — itemized, evidence-linked lessons
  loaded by role agents before work. See `docs/retros/playbook/README.md`.
- Skill/agent prompt changes are **proposals** in the retro. They require human owner
  approval, a `CHANGELOG.md` entry, and an eval/re-run before becoming active; never
  silently rewrite an agent prompt or skill from a single retrospective.
- A session retro is short; a plan-close retro gathers all role reflections, checks
  prior action items, and produces at most 3 new playbook lessons per role.

## Non-negotiables

- No fabricated metrics, no naming/blaming individuals, no “be more careful” actions.
- Separate observed facts from inference; cite file/run/finding evidence.
- Every action item has an owner, due/review point, and verification evidence.
- No child PII, secrets, or host-specific absolute paths in committed retro records.
- Human gates and owner approvals remain human decisions.
