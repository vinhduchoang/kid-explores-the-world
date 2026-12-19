# Interaction & Accessibility Review — Output Contract

Use the structure in `SKILL.md`. This reference expands the template and calibration examples.

## Template

```markdown
## Interaction & Accessibility Review — <FEAT-ID / artifact>

**Verdict:** ready for review | needs changes | blocked
**Scope:** <target age band, input surfaces, viewports, artifact(s), flow steps/duration, docs status>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- **[IA-H-01]** `file:line` — **Issue:** <one-sentence defect>.
  - **Rule/source:** <project doc § or verified source ID>.
  - **Why it matters for 4–6:** <motor/sensory/comprehension impact>.
  - **Suggested fix:** <concrete interaction/AC/test/playtest change>.
  - **Confidence:** high | medium | low.

### Medium
- ...

### Low
- ...

### Required tests / evidence gaps
- `<test ID or gap>` — layer, method, expected evidence, gate.

### WCAG 2.2 relevance (floor, not certification)
- SC <id/name> — applicable? evidence / gap; project stricter rule note.

### Strengths / keep
- ...

### Human gates needed
- ECE/UX accessibility / child-safety / playtest — why; this review does not sign.

### Open questions / human decisions
- <blocking/non-blocking; recommended default>

### Limits of this review
- <unread/missing artifacts; no WCAG conformance claim; no playtest/ECE sign-off; advisory only>
```

## Verdict rules

- `ready for review`: no High/Medium findings in scope; next human/reviewer gate can proceed (not approved).
- `needs changes`: at least one High/Medium finding.
- `blocked`: required inputs missing, normative conflict needs owner decision, or safe/accessible review impossible without human ruling.

## Severity calibration

| Example finding | Severity | Why |
|---|---|---|
| AC says "children drag each cake slice with a long swipe across the screen" with no tap-to-place | High | Required drag + long travel + no fallback violates §2/§4; 4–6 motor access blocked |
| Target-size audit says "primary targets ≥24 px per WCAG AA" | High | 24 px is below project ≥2 cm child minimum; misapplies WCAG floor to 4–6 |
| Spec includes only a single "pointer" E2E test for click or tap | High | Missing mouse + touch parity evidence (§9); one input path unverified |
| "Hover over the lantern to see its name" is the only hint | High | Hover-only required information is forbidden; no tap/voice path |
| Drag optional; tap-to-place works; "ghost outline and snap" mentioned but return-to-origin + hint missing | Medium | Pattern incomplete; invalid drop recovery unspecified |
| Reduce-motion not defined for a non-essential float animation that blocks nothing | Medium | Required accessibility option has no spec/evidence; not High if play remains possible |
| "Target sizes should be large enough"—no numeric value or audit method | Medium | Unspecified/unverifiable against ≥2 cm and spacing rules |
| Suggested viewport list / test naming improvement | Low | Clarity only |

## Rules

- Cite exact `file:line`; no generic "consider accessibility".
- Distinguish Fact / Inference / Recommendation; keep confidence honest.
- One finding per issue; merge duplicates.
- Put unresolved product trade-offs under open questions with a recommended default.
- Do not claim WCAG conformance, ECE approval, playtest success, or implementation verification.
- Required tests/evidence section is mandatory even when the verdict is "needs changes"; distinguish planned vs implemented.