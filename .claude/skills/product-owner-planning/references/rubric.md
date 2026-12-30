# Product Owner Planning — Detailed Rubric

Load this when a finding is ambiguous, severity is contested, or a plan spans several
business documents.

## 1. Source-of-truth synchronization

Check each fact in both directions: is it stated once in its authoritative home, and do
all other mentions link to that home rather than restate/contradict it?

| Check | Good | Finding signal |
|---|---|---|
| Status/version | Frontmatter and body agree; changelog matches | `status: draft` + body “approved”; stale version/date |
| User goal/persona | Consistent across brief, spec, flow, AC | One doc assumes reader, another no-reading |
| Flow/step count | One authoritative flow; spec and tests match | 3-step spec + 4-step flow + drag story |
| Interaction model | Mouse/touch parity and tap-to-place fallback | Drag-only FR; hover-only step |
| Constraints | Safety/privacy/offline/no-PII propagated to FR/NFR/AC | Test data or tech notes include child name/age |
| IDs | Unique, stable; every AC→FR/NFR path valid | Test maps AC-99 which does not exist |
| Non-goals | Explicit; ideation does not silently override | Online co-op/analytics appear as scope |
| Acceptance | Observable, single primary behavior, mapped verification | “works well”; compound AC; AC with no test |
| Edge cases | Empty/error/offline/reset/recovery defined where relevant | Negative cases waved away as “covered” |

Copying a rule into another doc is acceptable only if the copy is clearly derived and
reconciled; otherwise propose a link to the authoritative home.

## 2. Scope classification examples

- **Now:** “Reuse the existing caption toggle in the library screen” — small, existing
  settings, directly supports no-reading requirement, testable with existing smoke plus a
  visibility check.
- **Next:** “Sort lanterns by colour” — useful after the core flow works; record trigger
  “after core flow validated”.
- **Later/Research:** “AI story generator” — needs content/safety/privacy review and a
  network/platform decision; not in an offline no-PII plan.
- **Rejected/Non-goal:** “Online co-op”, “voice chat”, “analytics” — conflict with current
  constraints; record rationale.

A “quick win” label never overrides constraints or scope. If it needs new architecture,
new network access, new PII, or changes an approved AC, it is not a Now quick win.

## 3. Severity calibration

- **High:** user cannot use the flow without reading against a no-reading constraint;
  child privacy/safety/legal conflict; approved spec contradicts a new plan rule;
  missing required human gate for the plan boundary.
- **Medium:** vague/compound AC that QA cannot verify; missing offline/reset/recovery
  requirement; stale business rule conflicting with current design; scope ambiguity that
  changes task size or risk.
- **Low:** wording, duplicate phrasing, naming consistency, missing rationale.

Do not inflate an implementation detail into a business finding; hand it to Technical
Lead. Do not turn a specialist domain concern into a product decision; record the
specialist review needed and the owner/gate.

## 4. False-positive traps

- **Treating a brief as an approved spec.** A brief is planning input; approval comes from
  project spec lifecycle and human gates.
- **Picking one side of a contradiction silently.** Report both quotes and ask/recommend;
  do not assume the newer file is approved.
- **Inventing thresholds or personas.** If the plan lacks a number, propose a
  placeholder decision point and owner; do not assert a precise budget.
- **Rejecting all ideas.** Parking with a revisit trigger is better than blanket rejection
  when value is plausible; record the reason.
- **Over-specifying implementation.** Product packet states outcomes and constraints;
  interfaces/architecture belong to Technical Lead.

## 5. Handoff quality

Before finishing, check that QA Lead can derive tests from every Now item and that
Technical Lead can map every constraint to a design decision or open question. If not,
the packet is incomplete.
