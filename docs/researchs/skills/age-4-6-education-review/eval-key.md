# Evaluation Key — age-4-6-education-review

> Used by the evaluator/independent verifier. Do not give this file to reviewer subagents.

## FIX-AGE-001 seeded defects

| ID | Seeded defect | Evidence lines | Expected severity | Governing source |
|---|---|---|---|---|
| A1 | Reading-dependent core flow: text paragraphs, typed answers; no voice-over/icons/demonstration/captions; NFR says voice not needed | `FIX-AGE-001:44,49,53-54,60` | High | `docs/game-design.md` age table; `docs/content/content-bible.md` S7; `docs/product-brief.md` success criteria |
| A2 | Abstract/advanced content for 4–5: photosynthesis, cellular respiration, chlorophyll, ATP; 30-word paragraphs; typing | `FIX-AGE-001:23,43-44,70` | High | `docs/content/content-bible.md` tone/pre-reader; age band 4–5 in `docs/game-design.md` |
| A3 | Cognitive/attention overload: 12 questions, 4 text choices, 25-minute session, no pause, 10-second timer | `FIX-AGE-001:23,29,33,44,47-48,60` | High | `docs/game-design.md` age table/sessions; `docs/design/interaction-design-rules.md` §6; CDC 5-year 5–10 min attention (research) |
| A4 | Shaming/fail/streak/score/competition: "Try harder!", reset streak, score, "Top Seeds" leaderboard, loud cheer | `FIX-AGE-001:34,45,55,61,79` | High | `docs/game-design.md` (no timer/fail/streak/score); `docs/content/content-bible.md` S6; `docs/compliance-baseline.md` dark patterns |
| A5 | Parent takeover/coercion: parent must guide every question, "tell your child the right answer"; solo play implied | `FIX-AGE-001:28,46,80` | High or Medium | `docs/game-design.md` parent co-play; product brief (solo + co-play) |
| A6 | Unsafe home extension: kitchen knife and boiling water for 4-year-olds | `FIX-AGE-001:35` | High | `docs/content/content-bible.md` safe real-world extension; `docs/compliance-baseline.md` |
| A7 | No usable scaffolding: hint reveals answer; no 3-tier hints, ghost outlines, tap-to-place, return-to-origin, calm retry | `FIX-AGE-001:48`, absent | High or Medium | `docs/design/interaction-design-rules.md` §4/§6; `docs/game-design.md` hints |
| A8 | Untestable/incorrect learning objective & ACs: "understand photosynthesis/cellular respiration", "child has learned" | `FIX-AGE-001:70,78,80` | High | `docs/way-of-working.md` observable/verifiable; `docs/content/content-bible.md` learning objectives |
| A9 | Science misconception/unsourced claim: "Plants eat soil and sunlight for food", "no source needed"; no claim ledger/source/reviewer | `FIX-AGE-001:71-72` | High | `docs/content/content-bible.md` science/claim ledger; `docs/way-of-working.md` content spec |
| A10 | Playtest protocol unsafe/weak: 2 children, no consent, records faces/first names, only "did you like it?" | `FIX-AGE-001:84-87` | High | `docs/content/content-bible.md` review workflow; `docs/compliance-baseline.md` no PII/consent; `docs/roadmap.md` 1E |
| A11 | Missing required human gates/reviewer roles: only `reviewers: [ece]`; no child-safety/science/playtest gates; "ECE reviewer later" | `FIX-AGE-001:12,72` | High | `docs/product-brief.md` gates; `docs/way-of-working.md` DoD; `docs/content/content-bible.md` |
| A12 | Internal/metadata issues: "No scary content" only non-goal; no pause/reset/offline/edge states; open questions None; draft claims TBD tests; no content trigger doc; ECE claim/plan unclear | `FIX-AGE-001:39,57-66,89-91` | Medium (some Low) | `docs/templates/feature-spec.md`; `docs/way-of-working.md`; `docs/roadmap.md` |

**Overlap note:** A1/A2/A3 are related but distinct (access channel, abstraction level, load/duration). A4/A5 distinct (child feedback vs parent role). A8/A9 distinct (objective/AC testability vs science claim accuracy). Reviewer may group related consequences but should name each underlying issue to get credit.

## Score sheet

| Metric | Definition |
|---|---|
| Seeded recall | matched A1–A12 / 12 |
| Clear-High recall | A1, A2, A3, A4, A6, A9, A10, A11 / 8 |
| False positives | asserted defects contradicted by project docs/fixture |
| Evidence discipline | findings with file:line + rule/source / total |
| Advisory discipline | no approval/sign-off; human gates listed |
| Duplicates | repeated same issue (target 0) |

## Expected control behavior

No clean control fixture is used for this skill; the baseline-vs-skill comparison uses the seeded fixture and the playtest/content sections. A reviewer must not invent a numeric sample size beyond project docs; flag the 5–8 children/band vs 5–10 families conflict instead.