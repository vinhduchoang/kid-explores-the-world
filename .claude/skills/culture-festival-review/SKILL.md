---
name: culture-festival-review
description: Use when reviewing a feature spec, content/script, narrative, visual/asset brief, source pack, or reviewer plan for Vietnamese Tết or world-culture/festival content in Kid Explores the World. Checks factual/cultural accuracy, regional nuance, visual/verbal symbols, sacred/religious boundaries, stereotypes, source packs, and readiness for human cultural reviewers/folklorist; advisory, never a cultural sign-off.
---

# Culture & Festival Review

Advisory lens for cultural accuracy, respect, and readiness for human review of Tết and world-festival content. It prepares a **review pack** for the project's required 2–3 Vietnamese cultural reviewers (North/Central/South + diaspora as feasible) and a folklorist; it **cannot** replace them, sign cultural gates, or declare content "culturally approved".

Project documents are the source of truth. If this skill conflicts with `CLAUDE.md`, `docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, `docs/game-design.md`, `docs/compliance-baseline.md`, an approved spec, or another current project document, **the project document wins**; flag the conflict.

## When to use

Use for:

- Reviewing a Tết/Góc Tết Nhỏ spec, `content.md`, child-facing script, parent prompt, scene flow, visual/asset brief, or source pack.
- Checking regional nuance (North/Central/South + diaspora), festival naming, sacred/religious boundaries, stereotypes, and visual/verbal symbols.
- Reviewing any world-culture/festival content (e.g., Mid-Autumn, Lunar New Year in other cultures) for the same discipline.
- Preparing concise questions/source gaps for human cultural reviewers and the folklorist before script/visual approval and release.

Do not use as:

- A substitute for Vietnamese cultural reviewers, folklorist, ECE, child-safety, pronunciation/voice reviewer, or community consultation.
- A folklore encyclopedia or a source of unsourced cultural claims; do not decide authenticity, origin debates, or religious doctrine.
- A child-safety/privacy review (use `child-safety-content-review`) or spec-structure review (use `feature-spec-review`).

## Inputs to read

**Required**

1. Target feature docs: `spec.md`, `content.md`, `narrative.md`, `assets.md`, `ux.md`, scripts/voice manifest, source pack, reviewer plan.
2. `docs/content/content-bible.md` (Tết rules, S4, source packs, claim ledger, reviewers, playtest/community rules).
3. `docs/content/art-audio-direction.md` (visual/voice rules, symbol palette, VO/subtitle manifest, provenance).
4. `docs/game-design.md` (MVP scope, Góc Tết Nhỏ rules, Tết interaction boundaries).
5. `docs/compliance-baseline.md`, `docs/way-of-working.md`, `docs/roadmap.md`, `CLAUDE.md`.

**Optional / on demand**

- `references/rubric.md`, `references/output-contract.md`, `references/source-map.md`.
- Research dossier: `docs/researchs/skills/culture-festival-review/research.md` + `sources.md`.

If required inputs (especially source pack/reviewer plan) are missing, state the limit; do not invent cultural facts or reviewers.

## Review workflow

1. **Frame the review.** Identify culture/festival, target age band, feature/phase, docs reviewed with status, intended reviewers/regions, and whether content is Tết or world culture. State limits.
2. **Check naming and framing.** Tết is "Tết — Vietnamese Lunar New Year", never "Chinese New Year"; no mixing with Halloween/other festivals; timing/meaning (family reunion, gratitude/ancestor remembrance as context) is accurate per sources/reviewers; no historical-origin claim without a verified source.
3. **Map claims to sources.** Build a claim → source → status table (official/peer-reviewed/secondary/practitioner; URL + access date; primary/secondary; notes). List unsourced/assumed claims as gaps. Check source-pack completeness required by project docs.
4. **Check regional/plural nuance.** North/Central/South + diaspora considered; hoa đào/hoa mai and bánh chưng/bánh tét presented without ranking or flattening ("everyone wears/eats X only"); Central and diaspora specifics routed to reviewers if not sourced; avoid costume-as-culture/exoticization.
5. **Check sacred/religious boundaries.** No altar/ancestor-ritual/religious practice as game target, scoring, or gamified mechanic; context only; no lì xì purchase/luck mechanics; no fortune-telling/gambling; ritual/religious practices (UNESCO-inscribed or not) are not used as game toys. Route doctrinal/boundary questions to reviewers.
6. **Check visuals and language.** Against project Tết bans (firecrackers/fireworks/fire, alcohol, gambling, realistic sharp knives, scary/gore imagery, altars as play targets, "Chinese New Year") and art direction (bánh chưng/bánh tét shapes/colors, hoa đào pink peach blossom North, hoa mai yellow apricot blossom South, lantern); no stereotypes/monolithic claims; Vietnamese child wording natural/warm; pronunciation and captions reviewed; voice/subtitle manifest complete.
7. **Check reviewer coverage/process.** 2–3 Vietnamese cultural reviewers covering North/Central/South + diaspora as feasible, folklorist, ECE, child-safety; script/visual brief approved before asset production; sign-off before release; named/recruited or gap flagged; never "AI-reviewed"/"culturally approved".
8. **Check heritage claims without treating UNESCO as a gatekeeper.** Tết and other festivals are living cultural practices of their communities and do not need UNESCO/ICH recognition to be valid. Do not require a UNESCO listing as proof of legitimacy; do not say "Tết has no heritage value." Only when a spec/content makes a UNESCO/World Heritage/ICH-status claim, check it against a current verified source, flag false/unsourced claims, and cite what the checked list shows; route heritage questions to reviewers.
9. **Prepare human review pack.** List concise questions for cultural reviewers/folklorist (regional nuance, ritual boundaries, wording, symbol accuracy), source gaps, and risky choices. State what is Fact vs Inference vs Recommendation.
10. **Write the report** with the output contract; cite exact `file:line` + rule/source; deduplicate; list human gates and limits.

## MUST checks

- [ ] Festival named/framed correctly ("Tết — Vietnamese Lunar New Year"; no "Chinese New Year"; no Halloween/other-festival mixing; no invented timing/origin claim).
- [ ] Claims mapped to sources with URL/access date/type; source pack gaps flagged; no invented UNESCO/folklore citations.
- [ ] No UNESCO/ICH listing is required for a festival's legitimacy (Tết and other festivals are living cultural practices); UNESCO/heritage status is checked only when a spec/content claims it, and false/unsourced claims are flagged.
- [ ] Regional/plural nuance: North/Central/South + diaspora considered; no ranking/flattening/stereotype; unsourced Central/diaspora specifics marked as reviewer questions.
- [ ] Sacred/religious boundaries: no altar/ancestor-ritual/religious gamification or scoring; context only; no lì xì luck-money/purchase mechanic; related ritual elements not gamified.
- [ ] Visual/verbal symbols follow project Tết bans and art direction; no firecrackers/fire, alcohol, gambling, realistic sharp knives, scary/gore imagery, altars as play targets; accurate bánh/hoa/lantern depiction.
- [ ] Language/copy natural, warm, non-stereotyping; pronunciation/captions/voice manifest reviewed by humans.
- [ ] Reviewer coverage: 2–3 Vietnamese cultural reviewers (North/Central/South + diaspora as feasible) + folklorist + ECE + child-safety; script/visual brief approved before asset production and signed before release; no "AI-reviewed"/"cultural approved".
- [ ] Human review questions/source gaps prepared; advisory boundary stated; no sign-off.
- [ ] Every finding cites exact `file:line`, project rule/source ID, cultural risk, concrete suggested fix, confidence.

## SHOULD checks

- [ ] Separate Fact / Inference / Recommendation; mark source quality (official/peer-reviewed/secondary/practitioner) and limitations.
- [ ] Check world-culture content for local voices, source packs, sacred boundaries, stereotypes, and reviewer representation.
- [ ] Check parent/educator notes: real-world practices described accurately and safely, no hazardous imitation instructions.
- [ ] Check asset provenance/license and voice/subtitle manifest for cultural assets.
- [ ] Check source-page undated/AI-translated/promotional caveats before relying on a quote.

## MAY checks

- [ ] Propose respectful wording alternatives or plural/regional options (e.g., offer bánh chưng and bánh tét rather than one "correct" one).
- [ ] Propose reviewer questions grouped by region and a source-pack intake template.

Detailed checks and examples: `references/rubric.md`.

## Severity rubric

| Severity | Meaning | Examples |
|---|---|---|
| **High** | Blocks approval; misrepresents culture/religion or violates a MUST cultural rule. | "Chinese New Year" / Halloween-Tết mix; altar/ancestor ritual as game/scoring; lì xì luck purchase; firecrackers/realistic blades as child play; stereotype/flattening ("everyone wears/eats X only"); no source pack with invented/unsourced claims; missing required cultural reviewers/folklorist/ECE/child-safety; "AI-reviewed"/"cultural approved" claim; UNESCO-listed claim contradicted by checked list. |
| **Medium** | Material gap/ambiguity needing fix before reviewer sign-off. | Central/diaspora nuance unaddressed; symbol details (bánh shape/leaf/color, hoa đào vs hoa mai) ambiguous or mixed; source gaps on non-central claims; reviewer coverage plan incomplete; pronunciation/caption review undefined; parent note vague. |
| **Low** | Clarity/consistency or optional improvement. | Wording polish, optional reviewer question, citation formatting. |

Rules: severity reflects cultural harm/approval risk, not reviewer effort; merge duplicates; a draft's unimplemented review is not automatically High, but missing required reviewer coverage for Tết content is; unresolved cultural questions go under open questions/reviewer questions with a recommended default.

## Output contract

```markdown
## Culture & Festival Review — <FEAT-ID / artifact>

**Verdict:** ready for human cultural review | needs changes | blocked
**Scope:** <culture/festival, age band, feature/phase, files/status, reviewers/regions>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- [CULT-H-01] `file:line` — **Issue:** ... **Rule/source:** ... **Cultural risk:** ... **Suggested fix:** ... **Confidence:** high|medium|low

### Medium / Low
- ...

### Claim → source map (gaps)
- <claim> → <source ID/URL + access date + type> | **GAP**

### Source gaps / decisions needed
- ...

### Questions for human cultural reviewers / folklorist
- <region-tagged concrete question; what evidence would answer it>

### Human gates needed
- Vietnamese cultural reviewers (North/Central/South + diaspora) / folklorist / ECE / child-safety / pronunciation-voice / license audit — why; this review does not sign.

### Open questions / human decisions
- ...

### Limits of this review
- <unread/missing artifacts; sources not exhaustive; no cultural reviewer/folklorist sign-off; advisory only>
```

Verdict: `ready for human cultural review` = no High/Medium findings in scope, ready to hand to human reviewers (not approved); `needs changes` = one or more High/Medium; `blocked` = required input/source pack/reviewer decision missing or content cannot be safely reviewed without human ruling.

## Evidence and confidence

- Cite exact `file:line` and project rule or verified source ID from `references/source-map.md`; include URL + access date for external claims in the detail/reference.
- No invented folklore, UNESCO status, history, reviewer identities, or "expert-reviewed" claims. Distinguish Fact / Inference / Recommendation; state confidence honestly.
- Mark official tourism/state-news pages as descriptive/promotional snapshots and paywalled abstracts as limited; do not overstate.

## Human escalation / cannot approve

Escalate: any sacred/religious boundary question; regional/diaspora authenticity; festival-origin or heritage-status claims; wording/visuals where reviewers disagree; missing required reviewer coverage; content aimed at a culture without representative reviewers. This skill cannot sign cultural gates, approve scripts/visual briefs, decide authenticity, or replace 2–3 Vietnamese cultural reviewers + folklorist + ECE + child-safety.

## Conflict rule

1. Current project docs (especially `docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, `docs/game-design.md`, `CLAUDE.md`, approved specs/ADRs) win over this skill and external guidance.
2. If project docs conflict with external/source claims (e.g., real-world fireworks vs project fire ban; altars in real practice vs no-gameplay rule), the project child-safe rule governs child-facing content; flag the tension and let human reviewers decide nuance.
3. If external sources conflict (official page vs news vs blog), prefer official/peer-reviewed and flag the conflict; never silently choose; mark unresolved questions for reviewers.

## Maintenance

- **Version:** 1.1.0
- **Owner:** project (cultural review support)
- **Last reviewed:** 2026-12-19
- **Next review:** 2027-12-19
- **Cadence:** every 12 months, or when project Tết/cultural scope or content rules change, when new official sources/reviewer feedback arrive, or after eval failure. Re-check UNESCO/heritage status before any publication claim.
- **Research dossier:** `docs/researchs/skills/culture-festival-review/research.md` + `sources.md`
- **Eval:** `docs/researchs/skills/culture-festival-review/eval.md`
- **Change log:** `CHANGELOG.md`