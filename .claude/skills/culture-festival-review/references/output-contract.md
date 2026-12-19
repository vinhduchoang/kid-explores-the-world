# Culture & Festival Review — Output Contract

Use the structure in `SKILL.md`. This reference expands the template and calibration examples.

## Template

```markdown
## Culture & Festival Review — <FEAT-ID / artifact>

**Verdict:** ready for human cultural review | needs changes | blocked
**Scope:** <culture/festival, age band, feature/phase, artifact(s), reviewers/regions, docs status>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- **[CULT-H-01]** `file:line` — **Issue:** <one-sentence defect>.
  - **Rule/source:** <project doc § or verified source ID>.
  - **Cultural risk:** <misrepresentation, sacred gamification, stereotype, unsourced claim>.
  - **Suggested fix:** <concrete wording/visual/AC/reviewer change>.
  - **Confidence:** high | medium | low.

### Medium
- ...

### Low
- ...

### Claim → source map (gaps)
- `<claim>` → S-xx (URL, accessed 2026-12-19, type) | **GAP: no source**

### Source gaps / decisions needed
- ...

### Questions for human cultural reviewers / folklorist
- [North/Central/South/Diaspora] <question> — <what evidence would answer it>

### Strengths / keep
- ...

### Human gates needed
- Vietnamese cultural reviewers (North/Central/South + diaspora) / folklorist / ECE / child-safety / pronunciation-voice / license audit — why; this review does not sign.

### Open questions / human decisions
- <blocking/non-blocking; recommended default>

### Limits of this review
- <unread/missing artifacts; source limitations; no cultural/folklorist sign-off; advisory only>
```

## Verdict rules

- `ready for human cultural review`: no High/Medium findings in scope; ready to hand to human reviewers (not approved).
- `needs changes`: at least one High/Medium finding.
- `blocked`: required inputs (source pack/reviewer plan) missing, a cultural/religious decision needed, or review impossible without human ruling.

## Severity calibration

| Example finding | Severity | Why |
|---|---|---|
| "Celebrate Chinese New Year in Vietnam" with Halloween ghosts mixed into Tết | High | Wrong festival name + festival mixing misrepresents Vietnamese culture; project rule forbids |
| Tapping ancestor altar earns bonus points | High | Sacred/ancestor ritual gamified; project forbids |
| "Everyone in Vietnam wears áo dài and eats bánh chưng only" | High | Monolithic stereotype erases regional/everyday plurality |
| "Tết festival is inscribed by UNESCO as a World Heritage element" with no matching source | High | Unverified heritage claim; checked list does not show a Tết element as of 2026-12-19 |
| lì xì bought with coins to increase luck | High | Luck/gambling mechanic + commerce; project forbids |
| Spec uses hoa mai and hoa đào interchangeably; bánh tét drawn identical to bánh chưng | Medium | Symbol/region accuracy gap needing reviewer fix (High if production already built or stereotype claim) |
| No Central Vietnam or diaspora reviewer coverage plan | Medium–High | Required reviewer coverage incomplete; High if no cultural reviewers at all |
| Source pack has official tourism page but no reviewer approval yet (draft) | Medium | Approval process incomplete; not a cultural error by itself |
| Suggest adding a reviewer question about diaspora Tết | Low | Helpful review-pack addition |

## Rules

- Cite exact `file:line`; include URL + access date for external source claims.
- Distinguish Fact / Inference / Recommendation; keep confidence honest.
- One finding per issue; merge duplicates; group only when same root cause.
- Put unresolved cultural questions under "Questions for human cultural reviewers" AND open questions where a product decision is needed; give a recommended default.
- Never claim cultural approval, reviewer sign-off, or that the skill can replace reviewers/folklorist.