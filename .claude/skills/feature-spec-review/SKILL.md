---
name: feature-spec-review
description: Use when reviewing any feature or module spec, linked content/UX/narrative/asset/privacy notes, or acceptance-criteria change in Kid Explores the World before approval or implementation. Produces advisory, evidence-based findings on clarity, testability, traceability, project gates, and change control; does not edit specs or approve gates.
---

# Feature Spec Review

Shared review lens for specialist agents. It turns a feature spec and its linked documents into evidence-based findings for the product owner and human gates. It is **advisory only**: it cannot approve a spec, sign a human gate, or replace an independent reviewer.

Project documents are the source of truth. If this skill or a reference conflicts with `CLAUDE.md`, `docs/way-of-working.md`, an approved spec, or another current project document, **the project document wins**; report the conflict instead of enforcing the skill.

## When to use

Use for:

- Reviewing a new or revised `docs/specs/features/<FEAT-ID>-*/spec.md` before status moves to `review`/`approved`.
- Reviewing linked `content.md`, `narrative.md`, `assets.md`, `privacy-safety.md`, `ux.md`, `design.md`, or a verification matrix.
- Checking a behavior change/change set for spec drift, missing ACs/tests, or stale traceability.
- Pre-review triage before human ECE, science, culture, child-safety, legal, or playtest gates.

Do not use as:

- A replacement for science, ECE, cultural, child-safety, legal, or playtest review.
- A code/test review (use the QA/testing skill for harness or test-code quality).
- Permission to edit specs, tests, or code. Report findings and proposed wording only.

## Inputs to read

Read these before judging; record paths and versions/status reviewed.

**Required**

1. Target feature folder: `spec.md` plus every linked trigger doc in that folder (if present: `content.md`, `narrative.md`, `assets.md`, `privacy-safety.md`, `ux.md`, `design.md`, `verification.md`, `changelog.md`).
2. `docs/way-of-working.md`, `docs/templates/feature-spec.md`, and `docs/specs/index.md`.
3. Relevant project rules, not summaries of them:
   - `docs/design/interaction-design-rules.md` (any UI/interaction)
   - `docs/compliance-baseline.md` and `docs/content/content-bible.md` (safety/privacy/content/culture)
   - `docs/testing/verification-harness.md` (tests/traceability)
   - `docs/product-brief.md`, `docs/game-design.md`, `docs/content/art-audio-direction.md`, `docs/architecture/overview.md` (as applicable)
4. `CLAUDE.md` (hard rules, current phase, DoD).

**Optional / on demand**

- `references/rubric.md` for the full check list.
- `references/output-contract.md` for the report template and examples.
- `references/source-map.md` for the evidence behind checks and external claims.
- Neighboring approved feature specs as convention examples only; never assume their choices are requirements for this feature.

If a required input is missing or unreadable, say so and limit/block the review rather than inventing its contents.

## Review workflow

1. **Frame the review.** State feature ID/slug, spec status/version/last_updated, change type (new draft, revision, delta), and files read. If reviewing a delta, identify the prior version or changed sections if available.
2. **Check structure and contract.** Verify frontmatter fields, unique/stable IDs, status/version/date consistency, required sections, scope/non-goals, normative MUST/SHOULD/MAY language, and changelog/index linkage.
3. **Check requirements.** For each FR/NFR: is it necessary, singular, unambiguous, observable, feasible, verifiable, consistent with linked docs, and traceable? Flag implementation prescriptions, hidden requirements, vague qualifiers, and unstated assumptions. For any selectable branch (age band, option, portion count, difficulty, level), require an explicit trigger/assignment rule and an observable result.
4. **Check acceptance criteria and learning loop.** For each AC: one primary behavior? explicit precondition/data? observable outcome? measurable threshold/profile where needed? negative/boundary case? Is a compound "and ... and ..." hiding multiple independent checks? Is the AC still testable without reading chat history? Also check that the activity loop is complete: what the child predicts/chooses, what counts as a match/response, retry/wrong-answer handling, completion condition, and exit.
5. **Check scaffolding for 4–5.** If the feature is child-facing, verify the spec states the required support, not just "hints": 3-tier hint escalation (pulse → demonstration → parent question), ghost outlines/previews, tap-to-place fallback, forgiving drop zone, snap/return-to-origin, cancel/reset, and one clear verb per step. Missing specifics for the primary 4–5 path is a finding (usually Medium; High if the core flow is unusable).
6. **Check traceability.** Build a quick map: FR/NFR → AC → planned test/gate → evidence/status. Look for missing ACs, missing tests/gates, orphan ACs/tests, duplicate IDs, matrix/frontmatter/index drift, feature-scoped ID collisions, and "planned" coverage presented as evidence.
7. **Check edge cases and recovery.** Loading, pause/resume, reset/undo, wrong placement/invalid drop, rapid repeated taps, offline/save/reload, missing audio/caption fallback, locale switch, completion/exit. Flag only gaps that apply to this feature; propose a concrete AC/test for the owner to confirm.
8. **Check project gates.** Walk the gate checklist in `references/rubric.md`: child safety/privacy, age fit (4–5 vs 6–7), interaction/accessibility, culture/content sourcing/reviewers, assets/license, offline/PWA, performance budgets, scope/budget/roadmap. Use the project doc that governs each gate; mark non-applicable gates with a reason. For source-backed content, check the claim ledger/source pack fields (URL, access date, primary/secondary, license, reviewer status); if a specific study/source is cited, verify the characterization matches the source's abstract/scope where accessible, or state that it is unverified.
8. **Validate every finding.** Re-open the exact lines. For each finding, name the rule/source, the observable risk, a concrete suggested fix (wording/AC/test/gate), and confidence. Drop weak hunches or label them as open questions, not findings.
9. **Write the report.** Use the output contract below and the template in `references/output-contract.md`. Deduplicate overlapping findings; keep one finding per underlying defect. State limitations and human gates.

## MUST checks

- [ ] Required inputs identified; missing inputs disclosed; scope limited or verdict `blocked`.
- [ ] Frontmatter/ID/status/version/changelog hygiene verified against `docs/way-of-working.md` and template.
- [ ] Every FR/NFR is observable, prioritized, unambiguous, and free of hidden implementation requirements.
- [ ] Every AC has a primary behavior, preconditions/data, observable result, and verification target; vague/compound ACs flagged.
- [ ] Selectable branches (age band, option, portion count, difficulty) have an explicit trigger/assignment rule; the predict/match/retry/completion loop is defined where applicable.
- [ ] For child-facing 4–5 flows, required scaffolding is specified (3-tier hints, ghost outlines, tap-to-place fallback, forgiving drop/snap/return, cancel/reset).
- [ ] Traceability checked in both directions; planned tests/gates distinguished from evidence.
- [ ] Applicable edge cases and recovery states checked.
- [ ] Project gates checked with explicit N/A reasons; conflicts with project docs flagged.
- [ ] Findings cite `file:line` and a rule/source; no invented requirements or facts.
- [ ] Advisory boundary and required human gates stated; no approval or sign-off claim.

## SHOULD checks

- [ ] Spec serves both humans and AI: rationale/context for humans; explicit IDs, edge cases, file paths, commands/test IDs, and "do not infer unstated behavior" for AI.
- [ ] Verification matrix includes mouse and single-finger touch paths, visual/performance/accessibility/log-scan checks, and human gates where automation cannot cover them (as applicable).
- [ ] Open questions identify blocking vs. non-blocking and a resolution gate.
- [ ] No spec drift: scope/non-goals align across spec, content, roadmap, brief, and index.
- [ ] Suggestions preserve the author's intent and do not silently expand scope.

## MAY checks

- [ ] Suggest splitting an oversized requirement/story or AC using INVEST as a heuristic (not a mandated format).
- [ ] Suggest consolidating duplicate rules by linking to the authoritative doc instead of copying.
- [ ] Propose new test/gate IDs only when the feature's numbering pattern is clear and collision-free.

Full check details, evidence prompts, and severity cues: `references/rubric.md`.

## Severity rubric

| Severity | Meaning | Examples (not exhaustive) | Owner action |
|---|---|---|---|
| **High** | Blocks approval/implementation under project rules, or creates safety, legal, privacy, or false-green risk. | Missing PII/child-safety/privacy constraint; forbidden gesture or target rule conflict; untestable MUST; MUST with no AC or verification target; spec contradicts `CLAUDE.md`/approved doc; required human gate omitted; unsafe real-world instruction. | Fix before approval; escalate if human decision needed. |
| **Medium** | Material ambiguity, missing edge case, incomplete traceability, or verification weakness that should be fixed before approval. | Vague but partially testable AC; compound AC hiding multiple behaviors; missing offline/reset/missing-audio case; planned test missing from matrix; budget/TBD without owner/gate; non-applicable gate not justified. | Fix or record a reasoned exception before approval. |
| **Low** | Clarity, consistency, formatting, or minor improvement with no substantive behavior risk. | Wording polish; ID spelling; missing rationale; suggested consolidation; optional test strengthening. | Address when convenient; do not block on it. |

Rules:

- Severity reflects impact on approval/implementation and child/user risk, not reviewer effort.
- One finding can cite several lines, but each finding has one primary issue. Do not inflate counts by splitting one defect into several.
- If a spec is **draft**, missing planned test implementations are not automatically High; missing verification *mapping* for a MUST/AC is.
- If the issue is an unresolved product/legal/cultural decision, classify the finding by its risk and list it under **Open questions / human decisions**; do not decide it for the owner.

## Output contract

Use this compact structure (full template and examples in `references/output-contract.md`):

```markdown
## Feature Spec Review — <FEAT-ID> <title>

**Verdict:** ready for review | needs changes | blocked
**Scope:** <files reviewed, status/version, change type>
**Inputs read:** <paths; missing inputs>
**Findings:** High: n · Medium: n · Low: n

### High
- [FS-H-01] <file:line> — **Issue:** ... **Rule/source:** ... **Why it matters:** ... **Suggested fix:** ... **Confidence:** high|medium|low

### Medium
- [FS-M-01] ...

### Low
- [FS-L-01] ...

### Strengths / keep
- ...

### Gate check
| Gate | Result | Evidence / reason |
|---|---|---|
| Child safety/privacy | pass / finding / N/A | ... |
| Age fit (4–5 / 6–7) | ... | ... |
| Interaction/accessibility | ... | ... |
| Content sources & culture | ... | ... |
| Assets/license | ... | ... |
| Offline/PWA & save | ... | ... |
| Performance budgets | ... | ... |
| Scope/roadmap/index | ... | ... |

### Human gates needed
- <science / ECE / culture+folklorist / child-safety / legal / playtest> — why; this review does not sign it.

### Open questions / human decisions
- ...

### Limits of this review
- <what was not read/verified; planned vs. implemented checks; advisory-only statement>
```

### Verdict meanings

- `ready for review`: no High/Medium findings in scope; suitable to proceed to the next human/reviewer gate (not approved).
- `needs changes`: one or more High or Medium findings; fix and re-review.
- `blocked`: required inputs are missing, the spec conflicts with a higher-authority document in a way that needs an owner decision, or safe review is impossible without a human ruling. List the exact blocker and decision needed.

## Evidence and confidence rules

- Cite `file:line` for every finding; quote or precisely paraphrase the problematic text.
- Name the governing rule: project doc/section, verified external source ID from `references/source-map.md`, or an explicit project-convention recommendation. Do not invent standards, URLs, reviewer names, or test results.
- For science, cultural, or legal claims: do not assert domain truth from memory. Report the missing source/reviewer, or quote a verified source; otherwise write "needs SME/cultural/legal confirmation".
- When content cites a specific study/source, check that the claim matches the source's abstract/scope if accessible; if not accessible, flag it as unverified rather than repeating the characterization.
- Label uncertain judgments. If the source does not settle a point, write "Judgment / needs confirmation" and put it in open questions.
- Do not report a missing behavior as fact unless a project doc requires it; if it is a reasonable product improvement, mark it as a recommendation and explain the trade-off.
- No fabricated evidence: "planned" tests/gates are not passing evidence; a human gate is not signed by this skill.

## Human escalation / cannot approve

Escalate and do not decide when:

- The finding requires science accuracy, child development/ECE, cultural/folklorist, child-safety/privacy, legal, or playtest judgment.
- Two normative project documents conflict, or an approved doc conflicts with a draft spec.
- A safety/privacy red flag appears (ads, tracking, child PII/accounts, free chat/UGC, realistic blades, unsafe home instructions).
- Required review inputs are missing or the reviewer has a conflict of interest (drafted/changed the spec).

This skill **cannot** mark a spec `approved`, sign off any `MAN-*` gate, claim "expert-reviewed", or replace an independent human/agent reviewer.

## Conflict rule

1. Higher-authority current project docs (`CLAUDE.md`, approved `docs/way-of-working.md`, approved specs/ADRs) win over this skill and over external references.
2. Between project docs, apply the authority order and flag the contradiction to the owner; do not silently pick a side.
3. If the skill's reference conflicts with a project doc, follow the project doc and record the conflict in the review's limits/open questions.

## Maintenance

- **Version:** 1.1.1
- **Owner:** project (product + QA)
- **Last reviewed:** 2026-12-29
- **Next review:** 2027-12-19
- **Cadence:** every 12 months, and on any change to `docs/way-of-working.md`, the feature-spec template, verification harness, interaction rules, compliance baseline, or after a pilot/eval failure.
- **Research dossier:** `docs/researchs/skills/feature-spec-review/research.md` + `sources.md`
- **Eval:** `docs/researchs/skills/feature-spec-review/eval.md`
- **Change log:** `CHANGELOG.md`