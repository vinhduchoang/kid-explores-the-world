# Changelog — interaction-accessibility-review

## 1.1.0 — 2026-12-19

- Eval verification follow-up (`eval.md`): added `IA-G1` and workflow step-1 check to flag unresolved decisions hidden as "Open questions: None" (the v1.0 eval missed the fixture's line 75 sub-item). No re-run was performed for this small rubric addition; residual verification gap noted in `eval.md`.

## 1.0.0 — 2026-12-19

- Created skill from research dossier `docs/researchs/skills/interaction-accessibility-review/`.
- Added review workflow, MUST/SHOULD/MAY checks, High/Medium/Low severity rubric, advisory output contract, required tests/WCAG relevance sections, human-escalation limits, conflict rule (project docs win), and maintenance metadata.
- Added references: detailed rubric, output contract/calibration examples, source map with citation-conflict notes.
- Wired into `.claude/agents/interaction-accessibility-reviewer.md`, `.claude/agents/early-childhood-educator.md`, `.claude/agents/README.md`, and the docs map after eval (see `eval.md`).