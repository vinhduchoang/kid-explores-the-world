# Age 4–6 Education Review — Output Contract

Use the structure in `SKILL.md`. This reference expands the template and calibration examples.

## Template

```markdown
## Age 4–6 Education Review — <FEAT-ID / artifact>

**Verdict:** ready for review | needs changes | blocked
**Scope:** <target band, mode, artifact(s), activity duration/steps, docs status>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- **[AGE-H-01]** `file:line` — **Issue:** <one-sentence defect>.
  - **Rule/source:** <project doc § or verified source ID>.
  - **Why it matters for 4–6:** <impact on comprehension, agency, emotion, safety>.
  - **Suggested fix:** <concrete wording/AC/test/playtest change>.
  - **Confidence:** high | medium | low.

### Medium
- ...

### Low
- ...

### Strengths / keep
- ...

### Playtest questions to test
- <task/question/observation; no PII>

### Human gates needed
- ECE / child-safety / science / culture / playtest — why; this review does not sign.

### Open questions / human decisions
- <blocking/non-blocking; recommended default>

### Limits of this review
- <unread/missing artifacts; no playtest/ECE sign-off; advisory only>
```

## Verdict rules

- `ready for review`: no High/Medium findings in scope; next human/reviewer gate can proceed (not approved).
- `needs changes`: at least one High/Medium finding.
- `blocked`: required inputs missing, normative-doc conflict needs owner decision, or safe review impossible without a human ruling.

## Severity

| Severity | Use when | Avoid for |
|---|---|---|
| High | Reading-dependent core flow; no voice/captions; age band wrong; 4–5 flow overloaded/unusable; fear/shame/timer/fail/streak; unsafe home extension; playtest without consent/no-PII/child-stop; missing ECE/playtest gate; false "ECE-reviewed" claim; teaching a known misconception. | Draft missing optional polish; unimplemented planned tests with mapping; personal preference. |
| Medium | Abstract child wording; undefined hints/ghost outlines/drag support; ambiguous match/retry/completion; coercive parent prompt; weak 6–7 stretch; playtest lacks comprehension measure/sample clarity; missing misconceptions/simplification. | Pure wording; duplicate of High; optional enhancement. |
| Low | Clarity/consistency/optional improvement. | Anything affecting completion, safety, or gate evidence. |

## Confidence

- **high** — exact lines + governing project rule/verified source resolve the point.
- **medium** — evidence clear but needs interpretation, or source is secondary/paywalled.
- **low** — judgment call; normally move to playtest questions/open questions.

## Calibration examples

**High — reading dependency**

> `AGE-H-01` `spec.md:48` — **Issue:** Instructions are text-only and the child must read each step before tapping.
> **Rule/source:** `docs/game-design.md` age table (4–5 pre-reader: voice-over + icons + animation; no reliance on reading); `docs/content/content-bible.md` S7.
> **Why it matters for 4–6:** A 4–5-year-old cannot start or progress independently; success criterion "complete without reading" fails.
> **Suggested fix:** Add Vietnamese voice-over + icon/demonstration per step, captions, optional text; add an AC/playtest verifying a pre-reader completes without reading.
> **Confidence:** high.

**High — emotional friction**

> `AGE-H-02` `content.md:56` — **Issue:** Wrong answers show "Try harder!" and reset the child's streak.
> **Rule/source:** `docs/game-design.md` (no fail/streak/shaming); `docs/content/content-bible.md` S6; `docs/design/interaction-design-rules.md` §4 (no penalty for wrong drops).
> **Why it matters for 4–6:** Shame/streak loss creates failure pressure and may make the child quit; it contradicts calm, no-fail design.
> **Suggested fix:** Return item to origin with a soft hint/voice cue; remove streak and "wrong" wording; add calm retry AC.
> **Confidence:** high.

**Medium — missing scaffold detail**

> `AGE-M-01` `spec.md:40` — **Issue:** The flow says "show a gentle hint" but does not define the 3-tier escalation or ghost outline.
> **Rule/source:** `docs/design/interaction-design-rules.md` §4/§6; `docs/game-design.md` hints.
> **Why it matters for 4–6:** "Gentle hint" cannot be tested or reviewed; a 4-year-old may stall on the first wrong tap.
> **Suggested fix:** Define pulse → demonstration → parent question triggers, ghost outline/preview, and return-to-origin; map to playtest questions.
> **Confidence:** high.

**Medium — playtest gap**

> `AGE-M-02` `playtest.md:12` — **Issue:** Playtest asks "Did you like it?" with two colleagues' children and no consent/no-PII note.
> **Rule/source:** `docs/content/content-bible.md` review workflow; `docs/compliance-baseline.md` (no PII, consent, child can stop); `docs/roadmap.md` 1E.
> **Why it matters for 4–6:** Liking is not comprehension; recruiting/recording children without consent is a safety/privacy risk; small ad-hoc sample cannot evidence the gate.
> **Suggested fix:** Write a protocol with consent/assent, no-PII handling, child stop, target band, comprehension ("Con làm gì? Vì sao? Nếu…?"), fun/frustration/no-fear/parent-value, artifact; confirm sample size with gate owner.
> **Confidence:** high.

**Not a finding**

- "Tests are planned, not implementation." → In a draft with complete mapping, this is expected.
- "The child might find it scary." → Only a finding if content contradicts project rules; otherwise ask in playtest.
- "Use exact CDC milestone as a requirement." → Milestones are population indicators, not product requirements.

## Deduplication

One underlying issue = one finding; list all affected lines/IDs inside it. Counts in the header must match bullets. Do not split one missing scaffold into three findings; do not merge unrelated issues into one High.