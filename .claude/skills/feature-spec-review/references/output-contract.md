# Feature Spec Review — Output Contract

Use the `SKILL.md` structure. This reference holds the full template, confidence definitions, and calibration examples.

## Template

```markdown
## Feature Spec Review — <FEAT-ID> <title>

**Verdict:** ready for review | needs changes | blocked
**Scope:** <new draft / revision / delta; files reviewed; status + version + last_updated>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- **[FS-H-01]** `path/to/file.md:12-14` — **Issue:** <one-sentence claim>.
  - **Rule/source:** <project doc § or external S-ID>.
  - **Why it matters:** <observable risk to child/user/approval/testability>.
  - **Suggested fix:** <concrete wording/AC/test/gate; do not rewrite file>.
  - **Confidence:** high | medium | low.

### Medium
- **[FS-M-01]** ...

### Low
- **[FS-L-01]** ...

### Strengths / keep
- <what is already good and should not regress>

### Gate check
| Gate | Result | Evidence / reason |
|---|---|---|
| Child safety/privacy | pass / finding / N/A | ... |
| Age fit (4–5 / 6–7) | pass / finding / N/A | ... |
| Interaction/accessibility | pass / finding / N/A | ... |
| Content sources & culture | pass / finding / N/A | ... |
| Assets/license | pass / finding / N/A | ... |
| Offline/PWA & save | pass / finding / N/A | ... |
| Performance budgets | pass / finding / N/A | ... |
| Scope/roadmap/index | pass / finding / N/A | ... |

### Human gates needed
- <gate> — <why; this review does not sign it>

### Open questions / human decisions
- <question; why it matters; recommended default if any; blocking/non-blocking>

### Limits of this review
- <files/sections not verified; planned vs. implemented checks; no approval/sign-off; advisory only>
```

## Verdict rules

- `ready for review` — no High/Medium findings within reviewed scope; the spec can proceed to the next human/reviewer gate. It does **not** mean approved.
- `needs changes` — at least one High or Medium finding. Re-review after changes.
- `blocked` — required inputs missing, a normative-document conflict needs an owner decision, or review cannot be made safely without a human ruling. Name the blocker and who must decide.

## Severity definitions

| Severity | Use when | Do not use for |
|---|---|---|
| High | Project-rule violation that blocks approval/implementation; child safety/privacy/legal risk; untestable MUST; MUST with no verification target; contradiction with higher-authority doc; omitted required human gate; missing source pack/gate evidence that the content doc itself says blocks approval; false claim of verification/approval. | General polish; optional strengthening; missing test implementation in a draft where mapping exists. |
| Medium | Material ambiguity, missing applicable edge case, incomplete traceability, weak verification method, missing N/A justification, budget TBD without owner/gate. | Pure wording; stylistic preference; duplicate of a High finding. |
| Low | Clarity, formatting, optional improvements, minor consistency. | Anything that materially changes behavior/testability/safety. |

## Confidence definitions

- **high** — exact line(s) read and a governing project rule or verified source settles the point.
- **medium** — evidence is clear but the rule requires interpretation, or the source is secondary/paywalled.
- **low** — judgment call or incomplete context; normally move to "Open questions" unless reporting a potential risk is still useful.

## Finding quality checklist

1. Exact `file:line`; no line ranges guessed.
2. One primary issue per finding; merge duplicates.
3. Rule/source named, not implied.
4. Observable impact, not "this feels wrong".
5. Proposed fix is scoped and actionable; it does not edit the spec.
6. Evidence type is clear (Fact / Inference / Recommendation); no invented requirements, sources, or results.
7. Severity matches the rubric and does not double-count.

## Calibration examples

**High — untestable MUST / missing verification**

> `[FS-H-01] specs/features/FIX-X/spec.md:31` — **Issue:** FR-002 (MUST) says "The game should feel smooth on all devices" with no metric, device profile, or measurement method.
> **Rule/source:** `docs/way-of-working.md` §4 (observable, verifiable requirements); `docs/testing/verification-harness.md` (perf budgets require device profile/method).
> **Why it matters:** The MUST cannot pass/fail, and PERF coverage cannot be designed or audited.
> **Suggested fix:** Specify metric + threshold + profiles + measurement method (or link the approved budget from Phase 1D/S2 and name the gate owner); add/confirm the `PERF-*` test mapping.
> **Confidence:** high.

**High — spec contradicts project interaction rule**

> `[FS-H-02] ...:48` — **Issue:** AC-006 requires "double-click the vase then drag the branch into it", contradicting the project rule against double-click and requiring drag.
> **Rule/source:** `docs/design/interaction-design-rules.md` §2 ("Always forbidden ... double-click ... requiring a drag where tap-to-place can work").
> **Why it matters:** 4–5-year-olds cannot be expected to complete the core flow; automated mouse/touch parity checks would encode a forbidden interaction.
> **Suggested fix:** Replace with tap branch → tap vase (tap-to-place baseline), optional drag enhancement with ghost outline; update FR/AC/E2E IDs.
> **Confidence:** high.

**Medium — missing edge case**

> `[FS-M-01] ...:74` — **Issue:** AC-007 covers save/restore when storage works, but the spec's error/offline state omits storage-unavailable behavior, while `docs/way-of-working.md`/project UX states expect an offline/storage fallback.
> **Rule/source:** `docs/templates/feature-spec.md` "Error/offline"; `docs/specs/features/FEAT-001-sink-and-float/spec.md:74` (convention example).
> **Why it matters:** A child on a locked-down browser could hit a silent failure or dead end; testers cannot tell pass/fail.
> **Suggested fix:** Add an explicit state (for example, temporary-session notice + continued play) and an AC/test, or record an owner-approved exception.
> **Confidence:** medium.

**Low — wording**

> `[FS-L-01] ...:22` — **Issue:** "should be careful" is not a normative keyword.
> **Rule/source:** `docs/way-of-working.md` §4 (MUST/SHOULD/MAY).
> **Why it matters:** Priority is unclear for both humans and AI.
> **Suggested fix:** Choose MUST/SHOULD/MAY and state the observable obligation.
> **Confidence:** high.

**Not a finding (avoid)**

- "The spec doesn't define every possible edge case." → Too broad; name the applicable scenario and evidence.
- "Add analytics to measure engagement." → Violates `docs/compliance-baseline.md`; do not recommend.
- "Use 24×24 px targets because WCAG says so." → Project rule requires ≥2 cm for children; WCAG is a floor.
- "Tests aren't implemented, so traceability fails." → In a draft with planned IDs and a complete mapping, that is not a defect; implementation comes after approval.

## Deduplication and counts

- Count findings after merging duplicates; the `High/Medium/Low` header must match the bullets.
- If one missing edge case affects several ACs, write one finding and list affected IDs.
- Do not include a "Total findings" narrative that contradicts the bullets.
- Keep strengths brief (2–5 bullets); do not pad the report.