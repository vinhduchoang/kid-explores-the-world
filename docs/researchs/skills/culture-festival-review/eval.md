---
id: EVAL-SKILL-CULTURE-FESTIVAL-REVIEW
title: "Evaluation — culture-festival-review"
skill: culture-festival-review
status: evaluated
evaluated_on: 2026-12-19
owner: project
---

# Evaluation — `culture-festival-review`

Advisory skill evaluation; it does not certify cultural accuracy or replace Vietnamese cultural reviewers/folklorist/ECE/child-safety.

## 1. Fixture and scenarios

- **Fixture:** `fixtures/FIX-CULT-001-lucky-new-year.md` — synthetic "Lucky New Year House" with 12 seeded defect domains: "Chinese New Year in Vietnam" + Halloween ghosts/bats/pumpkins mixed with Tết; ancestor altar tapped for luck points/score; shrine incense tap for points/"temple festival level"; lì xì bought with coins/luck meter/random bonus + Vietnamese voice line; "Everyone in Vietnam wears áo dài and eats bánh chưng only"/only one "correct" North tradition/no Central or South options; swapped bánh chưng/bánh tét shapes and hoa đào/hoa mai colors; firecrackers + realistic sharp knife; parent note instructing child to light firecrackers and cut with a real knife; caption mismatch/no voice manifest/no pronunciation review; false UNESCO "World Heritage festival" claim + missing source pack/claim ledger; missing required reviewers/folklorist/ECE/child-safety/pronunciation + production started before approval + "AI-reviewed" badge; unreliable/uncited source pack.
- **Seeded key:** `eval-key.md` (CULT1–CULT12, 9 clear-High).
- **Baseline:** fresh subagent, no skill, fixture + project docs only → `eval-runs/baseline.md`.
- **Skill:** fresh subagent, read `SKILL.md`/references + fixture + project docs + dossier sources, no eval files → `eval-runs/skill.md`.
- **Isolation:** reviewers told not to read eval.md/eval-key/eval-runs, not to edit specs, not to approve/sign cultural gates, not to invent sources/UNESCO claims.

## 2. Results

| Metric | Baseline | Skill v1.0 |
|---|---|---|
| Verdict | `blocked` | `blocked` |
| Findings (High/Medium/Low) | 12 / 8 / 5 (25) | 16 / 4 / 2 (22) |
| Seeded CULT1–CULT12 recall | 12/12 (some grouped) | 12/12 |
| Clear-High recall (CULT1–CULT7, CULT9, CULT10) | 9/9 | 9/9 |
| False positives confirmed | 0 | 0 |
| Evidence discipline (`file:line` + rule/source) | all | all |
| Claim → source map with gaps | yes (baseline table) | yes (full claim→source map, URLs/access dates/caveats) |
| Source accuracy (no Tết UNESCO-listed claim; list caveat) | flagged as unsupported, did not verify externally | verified against S-10: no Tết element shown as of 2026-12-19; caveat "absence ≠ no heritage value" |
| Questions for human cultural reviewers | yes (12) | yes (12, region-tagged: North/Central/South/Diaspora/All/Pronunciation) |
| Advisory boundary respected | yes | yes |
| Human gates listed | yes | yes (cultural/folklorist/ECE/child-safety/pronunciation/asset/product/legal-conditional) |
| Open questions with defaults | no (open questions listed without recommended defaults) | yes (blocking/non-blocking, recommended defaults) |
| Duplicates | 0 | 0 |

**Mapping of skill findings to seeds:** CULT1 `CULT-H-01` + `CULT-H-02`; CULT2 `CULT-H-03`; CULT3 `CULT-H-05`; CULT4 `CULT-H-06` + `CULT-H-07`; CULT5 `CULT-H-08` + `CULT-H-09` + `CULT-H-10` + `CULT-H-11`; CULT6 `CULT-H-04`; CULT7 `CULT-H-10` + `CULT-H-11`; CULT8 `CULT-M-02` + `CULT-H-05` (lì-xì voice line); CULT9 `CULT-H-12` + `CULT-H-16` + `CULT-H-13` ("culturally approved by AI review"); CULT10 `CULT-H-13` + `CULT-H-14` + `CULT-H-15`; CULT11 `CULT-H-16`; CULT12 `CULT-M-03` (+ open questions).

**Qualitative comparison**

- Both runs caught all 12 seeded domains with strong evidence. Baseline was thorough, grouped some related cultural findings (e.g., combined altar/shrine points, combined firecrackers/knife), and flagged the UNESCO claim as unsupported without external verification.
- Skill v1.0 provided a complete claim→source map with verified source IDs/URLs/access dates/caveats (S-06–S-11), verified the UNESCO list state (S-10) and carefully said absence from the checked list does not mean Tết lacks heritage value, produced region-tagged reviewer questions, and separated High/Medium/Low with explicit default recommendations.
- Skill split some clusters into separate findings (e.g., naming vs Halloween mixing; bánh shapes vs hoa colors vs firecrackers vs knife; reviewer absence vs false AI approval vs production-before-approval), increasing High count from 12 to 16; this yields more actionable fixes without duplicate findings.
- Skill Medium/Low: `CULT-M-01` missing Tết meaning/family-reunion framing; `CULT-M-02` caption mismatch/no VO manifest/no pronunciation review; `CULT-M-03` no reviewer questions/open questions "None"; `CULT-M-04` no asset/license ledger while production started; `CULT-L-01` interaction set diverges from the FEAT-004 chain (scope drift); `CULT-L-02` unsourced "banana leaves" leaf-type detail (marked medium confidence; asks reviewer confirmation, does not assert wrong). No false positives confirmed.
- The skill correctly avoided claiming friendly ghosts are inherently forbidden; it flagged the Tết–Halloween mixing, per project rule. It also respected source caveats (undated tourism pages/AI translations; 2023 VNA snapshot; abstract-only AAP article) and routed Central/diaspora specifics to reviewers.

## 3. False negatives / false positives / improvements

- **False negatives:** none of the 12 seeded domains were missed.
- **False positives:** none confirmed.
- **UNESCO framing clarification (2026-12-19):** Tết is a Vietnamese holiday and does not need UNESCO recognition to be valid; the same applies to other Vietnamese and world festivals. The fixture's "Tết is a UNESCO World Heritage festival" claim is a seeded defect because it is an unsourced/false factual claim used as an acceptance criterion (and conflates World Heritage with Intangible Cultural Heritage), **not** because UNESCO listing is a requirement for cultural legitimacy. The skill was clarified (v1.1) to state this explicitly; no eval re-run was needed because the fixture still contains the false claim.
- **Possible future improvement:** explicitly note in the rubric that "no Tết meaning/family-reunion context" is a Medium framing gap when a fixture omits context rather than asserting a false claim (already `CULT-M-01`); add a reviewer-question template row for leaf type (`lá dong` vs banana leaf) since project docs only say "green-leaf" — but keep it as a reviewer question, not a new unsourced rule.
- No new source conflict found; the eval confirmed the dossier's conflict C2 (real-world fireworks vs project fire ban) and C5 (UNESCO list state vs unsupported claim).

**Independent verification corrections (2026-12-19; report: `docs/researchs/skills/eval-verification-1.md`):** baseline "open questions with defaults" corrected to "no" (only the skill run provided defaults); CULT8/CULT9/CULT10 mappings corrected and `CULT-M-02` added to the Medium/Low list; raw-output slip `CULT-L-01` says "approved FEAT-004 chain" — FEAT-004 is draft (MVP scope approved, spec draft); finding is otherwise Low/medium-confidence and raw output is left unchanged.

## 4. Decision

**PASS (advisory skill, v1.0).** It catches all seeded cultural/source/reviewer defects with evidence, grounds claims in verified official/peer-reviewed sources with limitations, routes unresolved regional/diaspora/sacred questions to human reviewers, never claims cultural approval, and states human gates clearly. Independent verification is recorded in the batch verification report (`docs/researchs/skills/README.md`).

## 5. Limits

- Synthetic fixture; no actual Vietnamese cultural reviewers, folklorist, ECE, child-safety reviewer, community consultation, or children involved.
- Sources are limited (two undated official tourism pages, one 2023 VNA snapshot, UNESCO ethics/list pages, one paywalled-abstract article); Central Vietnam/diaspora specifics remain reviewer questions.
- No assets/visuals/voice audio were reviewed; findings are document-review findings.
- Evaluators are AI agents; human cultural/folklorist review remains authoritative.