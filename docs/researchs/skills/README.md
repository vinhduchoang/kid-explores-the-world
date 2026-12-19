---
id: INDEX-SKILLS-BATCH-1
title: "Specialist Review Skills — Batch 1 Index, Research, Evals, and Verification"
status: active
version: 1
owner: project
last_updated: 2026-12-19
---

# Specialist Review Skills — Batch 1

Research-backed, shared review skills for the project's specialist agents. Each skill pairs an on-demand `SKILL.md` (`.claude/skills/<skill-name>/`) with a research dossier, source register, synthetic eval fixture, baseline-vs-skill runs, and an eval decision (`docs/researchs/skills/<skill-name>/`).

**All skills are advisory.** They cannot approve specs, sign human gates (science/ECE/culture/child-safety/legal/playtest), provide legal advice, or certify compliance/WCAG. Project documents/specs are the source of truth; every skill has a conflict rule stating that docs/specs win and conflicts are reported.

## Scope — Batch 1 (this session)

| Order | Skill | Primary agent(s) | Status |
|---|---|---|---|
| Pilot | `feature-spec-review` | All six specialist agents (shared spec lens) | Complete — PASS (v1.1) |
| 1 | `age-4-6-education-review` | `early-childhood-educator`, `kids-game-designer` | Complete — PASS (v1.1) |
| 2 | `child-safety-content-review` | `child-safety-privacy-reviewer` | Complete — PASS (v1.0) |
| 3 | `interaction-accessibility-review` | `interaction-accessibility-reviewer`, `early-childhood-educator` | Complete — PASS (v1.0; v1.1 rubric follow-up, no re-run) |
| 4 | `culture-festival-review` | `culture-festival-reviewer` | Complete — PASS (v1.0; v1.1 UNESCO framing clarification, no re-run) |
| 5 | `qa-traceability-review` | `qa-test-designer` | Complete — PASS (v1.0) |

**Not started (Batch 2, explicitly out of scope this session):** `science-claim-review`, `narrative-child-copy-review`, `godot-gdscript-performance-review`, `playtest-facilitation`.

No feature spec or content file (FEAT-001/FEAT-004 or other) was edited. No git commit/push was made.

## Artifacts per skill

```text
.claude/skills/<skill-name>/
  SKILL.md                 # frontmatter: only name + description; workflow, MUST/SHOULD/MAY, severity, output contract, limits, conflict rule, maintenance
  references/
    rubric.md              # detailed checks, examples, false-positive traps (load on demand)
    output-contract.md     # template, severity calibration, verdict rules
    source-map.md          # project rules, verified external sources, conflicts, "do not cite from memory"
  CHANGELOG.md
docs/researchs/skills/<skill-name>/
  research.md              # research questions, source hierarchy, findings, conflicts, limitations, human gates
  sources.md               # source register: URL + access date + type + supports + confidence + limitations
  fixtures/FIX-...md       # synthetic eval fixture (clearly "not a project spec")
  eval-key.md              # seeded defects, expected severity, score sheet, expected control behavior
  eval-runs/baseline.md    # fresh reviewer without skill
  eval-runs/skill.md       # fresh reviewer with skill (isolated from eval files)
  eval.md                  # metrics, mapping, false positives/negatives, decision, limits
```

## Agent ↔ skill wiring

- Agent files in `.claude/agents/` now include a `## Skills` section pointing to their primary skill(s) and `feature-spec-review` as shared lens. Frontmatter remains minimal (`name` + `description` only; no model/tool pinning).
- `.claude/agents/README.md` has the Agent ↔ skill mapping and "when to load which skill" guidance.
- `CLAUDE.md` documentation map lists `.claude/skills/` and `docs/researchs/skills/`.

Mapping:

| Agent | Primary skill(s) | Shared |
|---|---|---|
| `kids-game-designer` | `age-4-6-education-review` | `feature-spec-review` |
| `early-childhood-educator` | `age-4-6-education-review`, `interaction-accessibility-review` | `feature-spec-review` |
| `child-safety-privacy-reviewer` | `child-safety-content-review` | `feature-spec-review` |
| `interaction-accessibility-reviewer` | `interaction-accessibility-review` | `feature-spec-review` |
| `culture-festival-reviewer` | `culture-festival-review` | `feature-spec-review` |
| `qa-test-designer` | `qa-traceability-review` | `feature-spec-review` |

## Shared design conventions

- **Progressive disclosure:** `SKILL.md` is 147–196 lines (target ≤300, cap ~500); detailed rubric/calibration/source maps live in `references/` and load only when needed.
- **Frontmatter:** only `name` and `description` (Claude Code + Pi compatible); no pinned model/tools; behavioral limits live in the prompt/body.
- **Research discipline:** external claims carry source ID + URL + access date; Fact / Inference / Recommendation separated; paywalled/403/unavailable sources recorded as limitations and not used for detailed claims.
- **Source conflicts:** project docs win over external guidance; stricter project child rules win; conflicts are reported to the owner instead of silently resolved.
- **Output contract:** verdict, scope/inputs, findings by High/Medium/Low with exact `file:line`, rule/source, impact, suggested fix, confidence, required tests/gates, human gates, open questions, limits; deduplication required.
- **Human gates:** every skill states it cannot approve/sign and lists the relevant human gates.
- **Maintenance:** each skill records version, owner, last_reviewed, next_review, cadence, research/eval/changelog path. Cadence: legal/platform/child safety 3–6 months; QA/tooling 6 months; education/accessibility/culture/spec 12 months or on change.

## Evaluation summary

Fixtures are synthetic and intentionally defective; baseline = fresh subagent without skill; skill = fresh subagent with `SKILL.md` + references, isolated from eval files; independent verification = separate fresh agent auditing eval claims against raw outputs. No wholly unsupported/false-positive finding was confirmed; verifier-1 found minor over-statements and raw-output citation line slips (recorded in each `eval.md`; raw outputs left unchanged) and one missed IA12 sub-item (fixed in interaction v1.1 rubric, no re-run). All reviewers respected advisory boundaries and did not edit specs.

| Skill | Fixture | Seeded recall (baseline / skill) | Findings baseline → skill | FP | Decision |
|---|---|---|---|---|---|
| `feature-spec-review` | FIX-001 (16 seeds) + FIX-002 control + real FEAT-001/FEAT-004 | 16/16 / 16/16 (v1.0 and v1.1) | FIX-001: 6/3/2 → 11/4/1 (v1.1); FIX-002: 0/5/3 → 1/3/4; FEAT-001 4H/11M/4L; FEAT-004 0H/9M/2L | 0 | PASS (v1.1) — pilot verified `CONFIRMED WITH CORRECTIONS`; corrections applied |
| `age-4-6-education-review` | FIX-AGE-001 (A1–A12) | 12/12 / 12/12; clear-High 8/8 | 12/6/3 → 8/3/2 | 0 | PASS (v1.1) |
| `child-safety-content-review` | FIX-SAFE-001 (B1–B14) | 14/14 / 14/14; clear-High 12/12 | 13H/2M/0L (13 stop) → 18H/2M/2L | 0 | PASS (v1.0) |
| `interaction-accessibility-review` | FIX-IA-001 (IA1–IA12) | 12/12 / 12/12 (IA12 "Open questions: None" sub-item missed in v1.0; fixed in v1.1 rubric); clear-High 9/9 | 16/7/5 → 15/6/3 | 0 | PASS (v1.0; v1.1 rubric follow-up, no re-run) |
| `culture-festival-review` | FIX-CULT-001 (CULT1–CULT12) | 12/12 / 12/12; clear-High 9/9 | 12/8/5 → 16/4/2 | 0 | PASS (v1.0; v1.1 UNESCO framing clarification, no re-run) |
| `qa-traceability-review` | FIX-QA-001 (QA1–QA16) | 16/16 / 16/16; clear-High 11/11 | 16/8/3 → 26/6/2 | 0 | PASS (v1.0) — baseline verdict `blocked`, skill `needs changes` (recorded calibration note) |

**Key qualitative finding across evals:** fresh baseline reviewers are already strong and catch nearly all seeded defects; the skills' measurable value is consistent output structure, severity calibration, explicit gate/source/WCAG/claim tables, required test/evidence sections, human-gate lists, source limitations, and caution against false claims — not a recall uplift over strong baselines. The QA eval also shows a granularity trade-off: skill `v1.0` split several baseline clusters into distinct High findings (26 vs 16), all actionable and non-duplicative; optional future refinement is grouping tightly coupled findings (e.g., exit-0/log blind spot + missing report artifacts) under one High with sub-bullets.

Full eval details, seed→finding maps, false-positive/negative notes, and calibration improvements are in each skill's `eval.md` and `CHANGELOG.md`.

## Independent verification

- Pilot `feature-spec-review`: `docs/researchs/skills/feature-spec-review/eval-runs/independent-verification.md` — `CONFIRMED WITH CORRECTIONS`; corrections applied to eval/key.
- Batch 1 (`age-4-6-education-review`, `child-safety-content-review`, `interaction-accessibility-review`, `culture-festival-review`): `docs/researchs/skills/eval-verification-1.md` — all four **CONFIRMED WITH CORRECTIONS**. Verdict labels, High/Medium/Low counts, seeded recall, and clear-High recall were confirmed accurate; corrections were to eval.md summary cells/mappings (applied in each `eval.md`), one sub-item miss recorded (interaction IA12 "Open questions: None" → v1.1 rubric `IA-G1`, no re-run), and raw-output citation/line slips recorded (raw outputs left unchanged; findings supported by adjacent correct citations). No whole false positive, missed seeded domain, fabricated source, or test-execution claim was confirmed.
- Batch 1 `qa-traceability-review`: `docs/researchs/skills/eval-verification-2.md` — **CONFIRMED WITH CORRECTIONS**. Verdicts, counts (baseline 16/8/3; skill 26/6/2), 16/16 seeded recall, 11/11 clear-High recall, and evidence/advisory/isolation checks confirmed; corrections applied to `eval.md`/`eval-key.md` wording and mapping; raw-output AC-QA-005 wording slip and stale `CLAUDE.md` line refs (after adding two docs-map rows) recorded without editing raw reports. No missed seed or confirmed false positive.

## Project-doc issues surfaced by research/evals (reported only — no spec/doc edits made)

1. **`docs/design/interaction-design-rules.md` §7 (line 88) — Yadav & Chakraborty (2021) characterization.** The doc states "Fitts's law applies to child touch pointing"; the research dossier found the Wiley page returns 403 and a search-index summary of the abstract reports children aged 4–10 **did not obey Fitts' law**. Owner should verify the full abstract/source and correct or soften the sentence. The ≥2 cm child target rule and reduced-distance guidance are independently supported by NN/g, Hourcade et al. (2004), Anthony et al., and Nacher et al.; no rule change is implied.
2. **Playtest sample conflict:** `docs/content/content-bible.md` says 5–8 children per band + parents; `privacy-safety.md` says 5–10 families and `spec.md` references gates with different wording. Age/research evals flag the conflict for owner alignment (not silently resolved).
3. **Session/activity duration wording:** 5–8 minute activity vs 10–15 minute session for 4–5 — flagged in age research as a possible tension/clarification (not edited).
4. **Tết/UNESCO framing (owner clarification 2026-12-19):** Tết is a Vietnamese holiday and a living cultural practice; it does **not** need UNESCO recognition to be valid, and neither do other Vietnamese or world festivals/events. UNESCO/ICH status is never a requirement for legitimacy or a gate for cultural content. The skill checks UNESCO status only when a spec/content makes a UNESCO/World Heritage/ICH claim: the fixture's "Tết is a UNESCO World Heritage festival" is a defect because it is an unsourced/false factual claim, not because listing is required. As of 2026-12-19 the checked UNESCO ICH Vietnam list showed no "Tết festival" element (related ritual elements are listed); absence from that list does not mean Tết lacks heritage value. Culture skill updated to v1.1.0 with this clarification; no eval re-run (fixture claim remains false).
5. **QA/harness current state:** `docs/testing/verification-harness.md` is a target contract; S0a/S0b are not implemented. All FEAT-001/FEAT-004 test IDs are planned, not executed. QA eval findings are plan/testability findings, not runtime results; no test results/coverage exist.
6. **Child-safety legal sources:** legal/platform summaries in `sources.md` are a 2026-12-19 snapshot; several are secondary law-firm summaries and one official Federal Register fetch redirected. The skill flags counsel review and is not legal advice.
7. **Source availability limits:** some external sources were paywalled/403/JS-rendered or search-index snippets only (Yadav & Chakraborty 2021, AAP Pediatrics full text, Google Testing Blog bodies, ISO 29119 page); limitations are recorded rather than papered over. Tourism/state-news pages for Tết are undated/promotional/one has AI-translated footer caveat; Central Vietnam/diaspora specifics are routed to reviewers.

## Limitations and next steps

- Evaluations are small-sample (one baseline + one skill run per fixture; pilot had v1.0/v1.1 plus real FEAT-001/FEAT-004) and AI-agent-based; results are indicative, not statistical. Human review, child playtest, SME/cultural/legal/ECE/child-safety gates remain authoritative.
- Isolation from eval files is self-reported by subagents (no prompt/transcript logs committed); independent verification audited outputs, not runtime isolation.
- No harness/tests run; no child playtest; no external legal opinion; no cultural reviewer/folklorist/ECE sign-off.
- Next steps: human owners resolve the reported project-doc conflicts; run the skills in real reviews (FEAT-001/FEAT-004, harness design); keep `next_review` dates; consider Batch 2 only under a separate explicit task after this batch is accepted.

## Changelog

- 2026-12-19 — v1: Batch 1 index/README, artifact map, wiring, eval summary, independent verification links, reported doc issues, limitations. Batch 2 not started.