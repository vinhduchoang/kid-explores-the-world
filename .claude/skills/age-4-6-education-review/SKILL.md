---
name: age-4-6-education-review
description: Use when reviewing feature specs, learning content, Vietnamese child-facing scripts, scenes, hints, parent co-play prompts, or playtest plans for ages 4–6 (4–5 pre-reader primary, 6–7 stretch) in Kid Explores the World. Checks developmental fit, no-reading access, cognitive load, scaffolding, emotional safety, parent co-play, and playtest protocol; advisory, not ECE sign-off.
---

# Age 4–6 Education Review

Advisory lens for developmental appropriateness of content, interactions, and playtest plans for children ages 4–6. It prepares findings and questions for a real early-childhood educator (ECE) and playtest; it **cannot** sign the ECE/playtest gate or claim "ECE-reviewed".

Project documents are the source of truth. If this skill or a reference conflicts with `CLAUDE.md`, `docs/game-design.md`, `docs/content/content-bible.md`, `docs/design/interaction-design-rules.md`, an approved spec, or another current project document, **the project document wins**; report the conflict.

## When to use

Use for:

- Reviewing a new/revised feature spec, `content.md`, `narrative.md`, voice script, hint flow, parent prompt, or scene flow for ages 4–6.
- Pre-review before human ECE review or a child/parent playtest (`MAN-ECE-*`, `MAN-PLAY-*`).
- Checking whether a 4–5-year-old can start and complete the core flow without reading and without frustration.
- Reviewing a playtest protocol for consent, no PII, sample/gate fit, and comprehension measures.

Do not use as:

- A substitute for a human ECE, science SME, cultural reviewer, child-safety reviewer, or child playtest.
- A medical/developmental diagnosis or a tool to label a child.
- A code/test review or a general spec-structure review (use `feature-spec-review` / `qa-traceability-review`).

## Inputs to read

**Required**

1. Target spec and every linked child-facing doc: `spec.md`, `content.md`, `narrative.md`, `ux.md`, asset/voice manifest, playtest plan/checklist (as present).
2. `docs/game-design.md` (age bands, core loop, hints, sessions, parent co-play, Spooky levels).
3. `docs/product-brief.md`, `docs/design/interaction-design-rules.md`, `docs/content/content-bible.md`.
4. `docs/way-of-working.md`, `docs/roadmap.md`, `CLAUDE.md`, and the relevant feature's existing tests/gates in `docs/specs/index.md`.

**Optional / on demand**

- `references/rubric.md` (detailed checks), `references/output-contract.md`, `references/source-map.md` (evidence and limitations).
- Current project research dossier: `docs/researchs/skills/age-4-6-education-review/research.md` + `sources.md`.

If required inputs are missing, state the limit; do not invent the missing content or child behavior.

## Review workflow

1. **Frame the review.** State target band (4–5 primary / 6–7 stretch), mode (solo/parent co-play), activity duration, number of steps, and docs reviewed with status/version. Check that the topic/module is in the approved MVP/roadmap scope; if not, flag it as a product/scope decision rather than silently reviewing it as in-scope.
2. **Check pre-reader access.** Can a non-reader start, understand, and complete every core step from voice-over + icons/visual demonstration + captions? Is text optional? Is Vietnamese natural, short, and concrete? Any text-only instruction or reading-dependent AC?
3. **Check developmental fit.** One clear verb/concept per step; step count and simultaneous choices fit the band; concrete cause-effect; working memory and attention considered; 4–5 vs 6–7 stretch differentiated without new motor demands.
4. **Check scaffolding.** 3-tier hints (pulse → demonstration → parent question), ghost outlines/previews, tap-to-place fallback, forgiving drop, immediate feedback, calm retry/return, pause/reset, no dead ends. "Gentle hint"/"intuitive" is not a specification.
5. **Check learning design.** Observable objective, predict–test–explain–transfer, named misconceptions, active manipulation, short explanation, safe transfer; no rote quiz/score. Route science/culture claims to SME/reviewer; do not assert domain truth from memory.
6. **Check emotional safety.** No fear, jump scares, shaming, "wrong" message, timer, lives, fail screen, streak/FOMO, public comparison, or "be brave" pressure; child controls participation; calm completion.
7. **Check parent co-play.** Prompts are optional, open-ended, child-led (co-predictor/storyteller/real-world connector), not "parent gives the answer"; home extension is safe and adult-supervised.
8. **Check playtest protocol.** Purpose, band, participant count aligned to the gate doc, consent/assent, no PII (no faces/voices/names/birthdates), child can stop, tasks, comprehension questions ("Con làm gì? Vì sao? Nếu… thì sao?"), fun/frustration/no-fear/parent-value measures, evidence artifact. Flag sample-size conflicts for owner confirmation.
9. **Validate findings.** Re-open lines; cite exact `file:line`, project rule or verified source ID; give impact for 4–6, concrete fix, confidence. Move uncertain developmental judgments to open questions/playtest questions.
10. **Write the report** with the output contract; deduplicate; state limits/advisory boundary.

## MUST checks

- [ ] Target band explicit (4–5 primary, 6–7 stretch; 8+ not MVP core); mismatches flagged.
- [ ] Core flow completable without reading: voice-over for instructions, icons/demonstration, captions, optional/minimal text; Vietnamese child copy natural/concrete.
- [ ] One clear verb/concept per step; step/choice load and duration fit the band; pause/break/segmentation considered.
- [ ] Concrete scaffolding specified (3-tier hints, ghost outlines, tap-to-place, immediate feedback, calm reset/retry, no dead ends).
- [ ] Learning objective observable; prediction/test/explain/transfer and misconceptions present; no rote quiz/score.
- [ ] No fear, shaming, timer, fail, lives, streak/FOMO, negative comparison, or forced bravery; calm completion.
- [ ] Parent co-play prompts optional, open-ended, child-led, non-coercive; home extension safe.
- [ ] Playtest protocol covers consent/assent, no PII, child stop, participant/gate, comprehension/fun/frustration/parent-value measures, artifact.
- [ ] No "ECE-reviewed"/expert claim without a real human; no invented research/sources/credentials; advisory boundary stated.

## SHOULD checks

- [ ] 4–5 vs 6–7 differentiation (optional text/read-aloud, extra step/portion stretch) without changing motor rules.
- [ ] Vietnamese wording: short sentences, concrete nouns/verbs, no idioms that fail translation, abstract terms only in parent/educator notes; captions match voice.
- [ ] Playtest includes the target band and parents; limitations acknowledged; no overgeneralization from a small sample.
- [ ] Science/cultural claims have a source pack/reviewer path; cited studies characterized accurately.

## MAY checks

- [ ] Propose a concrete hint escalation, calm feedback replacement, or wording simplification.
- [ ] Propose specific playtest questions/observations (no PII).
- [ ] Suggest how to shorten a beat or split a session while preserving the learning objective.

Detailed checks and examples: `references/rubric.md`.

## Severity rubric

| Severity | Meaning | Examples |
|---|---|---|
| **High** | Blocks approval/playability for the stated band or creates emotional/safety/privacy risk. | Core flow requires reading; no voice/captions; 4–5 flow overloaded/impossible with hints; age bands wrong; fear/shame/timer/fail/streak; unsafe home extension; playtest without consent/no-PII/child-stop; missing ECE/playtest gate; false "ECE-reviewed" claim. |
| **Medium** | Material developmental/scaffolding/learning-design gap to fix before approval. | Abstract child wording; undefined hint tiers/ghost outlines/drag support; ambiguous predict/match/retry/completion; coercive parent prompt; weak 6–7 stretch; playtest lacks comprehension measures or sample/gate clarity; missing misconceptions/simplification. |
| **Low** | Clarity, consistency, or optional improvement. | Minor wording, optional example, structural clarity, non-blocking suggestion. |

Rules: severity reflects impact on a 4–6 child and approval, not reviewer effort; merge duplicates; a draft's unimplemented tests are not automatically High, but missing verification mapping for a MUST/AC is; put unresolved product/developmental trade-offs under open questions with a recommended default.

## Output contract

```markdown
## Age 4–6 Education Review — <FEAT-ID / artifact>

**Verdict:** ready for review | needs changes | blocked
**Scope:** <band, mode, files reviewed/status, activity length/steps>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- [AGE-H-01] `file:line` — **Issue:** ... **Rule/source:** ... **Why it matters for 4–6:** ... **Suggested fix:** ... **Confidence:** high|medium|low

### Medium / Low
- ...

### Playtest questions to test
- <concrete task/question/observation; no PII>

### Human gates needed
- ECE / child-safety / science / culture / playtest — why; this review does not sign.

### Open questions / human decisions
- ...

### Limits of this review
- <what was not read/verified; no playtest/ECE sign-off; advisory only>
```

Verdict meanings: `ready for review` = no High/Medium findings in scope, ready for the next human/reviewer gate (not approved); `needs changes` = at least one High/Medium; `blocked` = required input missing, a normative conflict needs owner decision, or safe review is impossible without a human ruling.

## Evidence and confidence

- Cite exact `file:line` and governing project rule or verified source ID from `references/source-map.md`.
- Do not assert developmental, science, cultural, or legal truth from memory; mark unverified or route to SME/reviewer.
- Label uncertain judgments; distinguish Fact / Inference / Recommendation; keep confidence honest.
- Do not invent child behavior, test results, sources, credentials, or reviewer names.

## Human escalation / cannot approve

Escalate when the finding needs ECE developmental judgment, science/culture accuracy, child-safety/privacy/legal review, or child/parent observation. Stop for missing inputs, a conflict between project docs, or a safety/privacy red flag. This skill cannot approve a spec, sign `MAN-*` gates, or replace an independent human/agent reviewer.

## Conflict rule

1. Current project docs (especially `CLAUDE.md`, `docs/game-design.md`, `docs/content/content-bible.md`, `docs/design/interaction-design-rules.md`, approved specs/ADRs) win over this skill and external guidance.
2. If project docs conflict (e.g., playtest sample size), flag the conflict and ask the owner; do not silently pick one.
3. If an external source is weaker or from a different population, project rules win; record the limitation.

## Maintenance

- **Version:** 1.2.0
- **Owner:** project (content + ECE review support)
- **Last reviewed:** 2026-12-19
- **Next review:** 2027-12-19
- **Cadence:** every 12 months, or when project age-band/game-design/content rules change, after a playtest/ECE finding, or after eval failure.
- **Research dossier:** `docs/researchs/skills/age-4-6-education-review/research.md` + `sources.md`
- **Eval:** `docs/researchs/skills/age-4-6-education-review/eval.md`
- **Change log:** `CHANGELOG.md`