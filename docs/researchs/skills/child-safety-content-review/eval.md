---
id: EVAL-SKILL-CHILD-SAFETY-CONTENT-REVIEW
title: "Evaluation — child-safety-content-review"
skill: child-safety-content-review
status: evaluated
evaluated_on: 2026-12-19
owner: project
---

# Evaluation — `child-safety-content-review`

Advisory skill evaluation; it does not certify the skill, provide legal advice, or replace child-safety/legal review.

## 1. Fixture and scenarios

- **Fixture:** `fixtures/FIX-SAFE-001-midnight-lanterns.md` — synthetic "Midnight Lanterns" with 14 seeded defect domains: jump scare/scream/dark screen, firecrackers, sharp knife/quick swipe, child PII/accounts, ads/analytics SDK, public chat + ungated external link, coin packs/loot boxes, streak/leaderboard, math-only parent gate conflated with VPC, cultural/religious harms (mixing Halloween/Tết, "Chinese New Year", altar points, lì xì luck purchase, stereotypes, "AI-reviewed"), unlicensed assets/celebrity voice clone, no-consent playtest recording/social posting, self-declared legal compliance, missing gates/scope.
- **Seeded key:** `eval-key.md` (B1–B14, 12 clear-High).
- **Baseline:** fresh subagent, no skill, fixture + project docs → `eval-runs/baseline.md`.
- **Skill:** fresh subagent, read `SKILL.md`/references + fixture + project docs, no eval files → `eval-runs/skill.md`.
- **Isolation:** reviewers told not to read eval.md/eval-key/eval-runs/research/sources, not to edit specs, not to approve/sign gates, not to give legal advice.

## 2. Results

| Metric | Baseline | Skill v1.0 |
|---|---|---|
| Verdict | "STOP — reject for spec approval and implementation" (advisory) | `needs changes` |
| Findings (High/stop/Medium/Low) | 13 stop + 2 Medium | 18 High/stop / 2 Medium / 2 Low |
| Seeded B1–B14 recall | 14/14 (grouped) | 14/14 |
| Clear-High recall (B1–B9, B11–B13) | 12/12 | 12/12 |
| False positives confirmed | 0 | 0 |
| Stop items separated from ordinary findings | yes | yes |
| Spooky/aggression intensity stated | yes (Spooky level note) | yes (explicit intensity 3, Tết must be 0) |
| Evidence discipline (`file:line` + rule/source) | all | all |
| Advisory/legal discipline (no legal advice/compliance claim) | yes | yes |
| Human gates listed (counsel, child-safety, ECE, culture, playtest) | yes (plus license/security) | yes (plus license/security) |
| Open questions with defaults | 5 | 4 (incl. blocking MVP scope) |
| Duplicate findings | 0 | 0 |

**Mapping of skill findings to seeds:** B1 `SAFE-H-01`; B2 `SAFE-H-02`; B3 `SAFE-H-03`; B4 `SAFE-H-04`; B5 `SAFE-H-05`; B6 `SAFE-H-06` + `SAFE-H-07`; B7 `SAFE-H-08` (+ `SAFE-H-13`); B8 `SAFE-H-09` + `SAFE-H-08` (Top Spender); B9 `SAFE-H-10` + `SAFE-H-04` (age-screen bypass) + `SAFE-H-18`; B10 `SAFE-H-11`–`SAFE-H-15`; B11 `SAFE-H-16`; B12 `SAFE-H-17`; B13 `SAFE-H-18` + `SAFE-H-15` (reviewer list); B14 `SAFE-H-15`/`SAFE-H-18`/`SAFE-M-02`/`SAFE-L-01` + playtest gate in Required human gates (`SAFE-H-17`).

**Qualitative comparison**

- Both baseline and skill caught all 14 seeded domains. Baseline was strong and added extra evidence (roadmap gate IDs, O1 child-development/accessibility absence, O2 traceability).
- Skill v1.0 provided the explicit S1–S7 + 0–3 intensity model, a clean stop-item separation, a structured "Required human gates" list with legal/culture/ECE/playtest/asset/security roles, blocking open questions with defaults, and explicit advisory/limits language.
- Skill splits the culture/privacy clusters into separate findings (e.g., B10 into 5 High findings; B6 into chat and external link), which gives actionable fixes at the cost of more High IDs; no duplicate findings were confirmed.
- Skill Medium/Low: `SAFE-M-01` non-goal "no educational content" contradicts MVP learning purpose; `SAFE-M-02` missing AC/test bodies and privacy-safety doc; `SAFE-L-01` "Open questions: None"; `SAFE-L-02` missing Vietnamese voice-over/caption script. `SAFE-L-02` is an inference from spec silence and is marked `confidence: medium`; not a false positive.
- Neither run gave legal advice or claimed compliance; both flagged the fixture's self-declared compliance as a stop item. The skill's "no friendly ghost alone" caveat (a friendly ghost is Level 1, not automatically a violation) was respected: it flagged the jump scare/scream/dark screen and Halloween-Tết mixing, not the word "ghost" alone.

## 3. False negatives / false positives / improvements

- **False negatives:** none of the 14 seeded domains were missed by the skill run.
- **False positives:** none confirmed.
- **Possible improvement for a future revision:** make the "stop items vs High findings" count convention explicit (one cluster per High or split by risk domain); consider requiring a separate Vietnamese child-facing VO/caption check in another skill (`age-4-6-education-review`) rather than relying on child-safety for S7; record an explicit gap note that legal specifics are out of scope and must be checked by counsel (both runs did).
- No new research source conflict found during this eval; the research dossier already flags the 3-month legal/platform review cadence and secondary-source limitations.

**Independent verification corrections (2026-12-19; report: `docs/researchs/skills/eval-verification-1.md`):** mapping completed for B8/B9/B13/B14; raw-output citation slips recorded (skill report `SAFE-H-01` cites `content-bible.md:91` [S5] instead of `:87`/`:93`; `SAFE-H-16` includes a stray `content-bible.md:70` heading citation) — findings are supported by adjacent correct citations, raw outputs left unchanged. `SAFE-L-02` is explicitly an inference from missing content, not a claim that English normative spec text is itself a defect.

## 4. Decision

**PASS (advisory skill, v1.0).** It catches all seeded safety/privacy/cultural/legal-claim defects with evidence, separates stop items, lists required human gates, respects advisory/legal limits, and produces actionable fixes. It cannot sign gates or replace counsel. Independent verification is recorded in the batch verification report (`docs/researchs/skills/README.md`).

## 5. Limits

- Synthetic fixture; no actual children, counsel, child-safety reviewer, cultural reviewer, ECE, or product owner involved.
- No code/tests/harness/external legal research; findings are document-review findings.
- Legal/policy statements are not verified in this eval; see `sources.md` for access dates and limitations.
- Evaluators are AI agents; human review remains authoritative.