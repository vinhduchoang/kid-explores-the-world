# QA & Traceability Review — Output Contract

Use the structure in `SKILL.md`. This reference expands the template and calibration examples.

## Template

```markdown
## QA & Traceability Review — <FEAT-ID / artifact>

**Verdict:** ready for review | needs changes | blocked
**Mode:** spec testability | test plan/harness | evidence-claim check
**Scope:** <feature/phase, files/tests reviewed, static/planned/implemented status>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- **[QA-H-01]** `file:line` / `TEST-ID` — **Issue:** <one-sentence defect>.
  - **Rule/source:** <project doc § or verified source ID>.
  - **Impact:** <unverifiable MUST, false-green risk, missing gate>.
  - **Suggested fix:** <concrete AC/test/matrix/harness change>.
  - **Confidence:** high | medium | low.

### Medium
- ...

### Low
- ...

### Traceability gaps
- `<FR/AC>` → no test/gate; `<TEST-ID>` → no AC/FR; `<ID mismatch/planned-only>`.

### Proposed test matrix
| AC/FR | Test ID | Layer | Scenario / data | Expected observable result | Artifact | Gate |
|---|---|---|---|---|---|---|
| AC-001 | UT-... | L0 | ... | ... | report.json | — |
| AC-006 | E2E-...-001/002 | L2 | mouse + touch | ... | screenshots/traces | — |
| AC-010 | MAN-... | L4 | ... | ... | signed checklist | human |

### Harness / false-green risks
- <risk + evidence + fix>

### Strengths / keep
- ...

### Human gates needed
- Science/ECE/culture/child-safety/legal/playtest/independent review — why; this review does not sign.

### Open questions / human decisions
- <blocking/non-blocking; recommended default>

### Limits of this review
- <not run/not read; tests planned not executed; no coverage/verification claim; advisory only>
```

## Verdict rules

- `ready for review`: no High/Medium findings in scope; ready for human/implementation gate (not approved).
- `needs changes`: one or more High/Medium findings.
- `blocked`: required inputs missing, normative conflict needs owner decision, or verification claims cannot be assessed.

## Severity calibration

| Example finding | Severity | Why |
|---|---|---|
| AC says "Child understands floating and has fun" mapped to `UT-SIM-001` only | High | Unobservable AC + test doesn't verify understanding/fun (human gate needed); unverifiable |
| AC-006 "mouse or touch works" mapped to single E2E test on desktop | High | One input path; interaction rules §9 require mouse + touch paths (or documented equivalence) |
| Verification plan ignores `SCRIPT ERROR` when Godot exits 0 | High | No-fake-green rule; real script errors pass silently |
| Test grep/frontmatter lists `E2E-TET-004` twice with different meanings across features | High | Duplicate global ID violates stable unique-ID rule; traceability ambiguous |
| Flaky E2E test retried until green and reported as pass | High | Retry-as-green; project flake policy requires quarantine/investigation/artifacts |
| Missing negative test for child PII/network calls in MVP | High | Safety/privacy MUST unverified; content/security validator gap |
| Harness plan lacks deterministic mode (fixed seed/FPS) | Medium | Flake risk; target contract has deterministic mode; fixable before build |
| Screenshot baseline update without explicit approval in test script | Medium | Visual regression baseline drift risk |
| Test matrix missing artifact column/details for one Medium AC | Low–Medium | Clarity/evidence gap; not a logic failure by itself |
| Suggest splitting compound AC-006 into mouse, touch, target-size, captions checks | Low–Medium | Testability improvement |

## Rules

- Cite exact `file:line`/test ID; never invent results/coverage/execution status.
- Distinguish Fact / Inference / Recommendation; keep confidence honest.
- One finding per issue; merge duplicates; group only same root cause.
- Mark planned vs implemented; if no harness/tests exist, say so and review the plan.
- Put product trade-offs/numeric budgets under open questions with a recommended default.
- No approval/sign-off/verification claims.