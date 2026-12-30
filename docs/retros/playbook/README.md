---
id: INDEX-RETRO-PLAYBOOK
title: "Role Playbooks — Itemized Lessons and Counters"
status: draft
version: 1
owner: project
last_updated: 2026-12-28
---

# Role Playbooks

`docs/retros/playbook/` holds one `<role>.md` file for each workflow role
(`product-owner`, `qa-lead`, `technical-lead`, `developer`, `code-reviewer`,
`retrospective-facilitator`) with itemized, evidence-linked lessons. Role agents read
their playbook before work and report whether an existing lesson helped or hurt.

This adapts the ACE paper's delta/grow-and-refine idea to prompt/skill maintenance:
append small lessons instead of rewriting a monolithic prompt, keep evidence links and
helpful/harmful counters, and retire harmful lessons explicitly.

## File format

```markdown
---
role: developer
version: 1
last_updated: YYYY-MM-DD
---

# Playbook — developer

| ID | Date | Lesson (testable rule) | Evidence | Helped | Harmed | Status | Review by |
|---|---|---|---|---|---|---|---|
| L-DEV-001 | YYYY-MM-DD | <rule> | <retro/run/finding link> | 0 | 0 | active | YYYY-MM-DD |
```

## Rules

- Append a delta entry; do not rewrite or delete old entries. Mark a harmful lesson
  `retired` and explain why in the retro record.
- At most 3 new lessons per role per retrospective; only include a lesson with evidence
  and a testable rule (“when X, do Y; verify by Z”), never vague advice like “be careful”.
- Status is `active`, `proposed`, or `retired`. A lesson from an unverified single
  incident may start as `proposed` until a second occurrence or human approval.
- Prompt/skill edits are not made here; they remain owner-approved proposals with
  changelog/eval in the retro record.
- Playbooks contain process lessons only — no child PII, secrets, or personal paths.
- Review cadence: check active lessons at each plan-close retro; retire stale/harmful ones.
