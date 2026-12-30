# Changelog — interaction-accessibility-review

## 1.1.2 — 2026-12-29

- Docs-only status sync: reference source map now records G3 approved (2026-12-28).

## 1.1.1 — 2026-12-21

- Verified Yadav, Chakraborty, Meena, Yadav & Mittal (2021) conclusion from published page 1139 screenshot + OpenAlex abstract/metadata: 4–10-year-olds' smartphone interaction does not obey Fitts' law (ID–MT correlation −.142 ≤ r ≤ .292); 4–6-year-olds take almost twice as long for drag-and-drop vs tap. Updated `references/source-map.md` S-16/conflict rule 2 and research dossier accordingly; project `docs/design/interaction-design-rules.md` §7 corrected to v2 (no rule changes). Wiley epdf/abs remains 403; full methods/tables not reviewed.

## 1.1.0 — 2026-12-19

- Eval verification follow-up (`eval.md`): added `IA-G1` and workflow step-1 check to flag unresolved decisions hidden as "Open questions: None" (the v1.0 eval missed the fixture's line 75 sub-item). No re-run was performed for this small rubric addition; residual verification gap noted in `eval.md`.

## 1.0.0 — 2026-12-19

- Created skill from research dossier `docs/researchs/skills/interaction-accessibility-review/`.
- Added review workflow, MUST/SHOULD/MAY checks, High/Medium/Low severity rubric, advisory output contract, required tests/WCAG relevance sections, human-escalation limits, conflict rule (project docs win), and maintenance metadata.
- Added references: detailed rubric, output contract/calibration examples, source map with citation-conflict notes.
- Wired into `.claude/agents/interaction-accessibility-reviewer.md`, `.claude/agents/early-childhood-educator.md`, `.claude/agents/README.md`, and the docs map after eval (see `eval.md`).