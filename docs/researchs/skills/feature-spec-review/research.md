---
id: RESEARCH-SKILL-FEATURE-SPEC-REVIEW
title: "Research Dossier — feature-spec-review"
skill: feature-spec-review
status: research
researched_on: 2026-12-19
next_review: 2027-12-19
owner: project
---

# Research Dossier — `feature-spec-review`

Advisory research for a shared specialist-reviewer skill. It does **not** approve specs or replace human gates. Project documents remain the source of truth; see the conflict rule in the skill.

## 1. Research questions

| ID | Question |
|---|---|
| RQ1 | What makes a requirement and an acceptance criterion reviewable, unambiguous, and verifiable? |
| RQ2 | How should acceptance criteria be structured and traced to automated tests and human gates? |
| RQ3 | What spec structure supports both human and AI readers, stable IDs, and change control? |
| RQ4 | Which project-specific gates must a feature-spec review check (child safety, accessibility, age fit, content sources, assets, offline/PWA, performance)? |
| RQ5 | What finding/severity/output contract keeps an advisory review evidence-based and non-approving? |

## 2. Method and source hierarchy

1. **Project normative sources first:** `CLAUDE.md`, `docs/way-of-working.md`, `docs/roadmap.md`, `docs/templates/feature-spec.md`, `docs/testing/verification-harness.md`, `docs/design/interaction-design-rules.md`, `docs/compliance-baseline.md`, `docs/content/content-bible.md`, `docs/specs/index.md`, and the feature spec/content under review.
2. **Primary standards and official guidance:** ISO/IEC/IEEE 29148:2018, ISO/IEC/IEEE 29119-3:2021, W3C WCAG 2.2, W3C WAI Understanding documents, web.dev, MDN.
3. **Recognized practitioner heuristics:** INVEST (Bill Wake), Given-When-Then (Martin Fowler bliki; origin credited to Dan North/Chris Matts), INCOSE Guide to Writing Requirements v4 summaries.
4. **No memory-only claims:** external claims below carry a source ID from `sources.md` and an access date. Paywalled standards are cited at catalog/preview level only.

**Claim labels:** `Fact` = supported by a cited source; `Inference` = reasoned from cited material/project context; `Recommendation` = proposed skill rule. Confidence is `high`/`medium`/`low`.

## 3. Findings

### F1 — Requirements quality is a set of checkable properties, not a style preference

- **Fact:** ISO/IEC/IEEE 29148:2018 is the requirements-engineering standard covering requirements processes and information items; its contents include characteristics of individual requirements and of requirements sets [S-01, preview]. INCOSE's Guide to Writing Requirements v4 (2023) covers characteristics of individual statements and sets, writing rules, and supporting attributes; a secondary summary names clarity, singularity, feasibility, verifiability, and consistency as examples [S-02, S-03].
- **Fact:** INVEST (Independent, Negotiable, Valuable, Estimable, Small, Testable) is a practitioner mnemonic for good stories, published by Bill Wake in 2003 [S-04]. It is a heuristic, not a formal standard.
- **Inference:** A reviewer should test each requirement for necessity, clarity/unambiguity, singularity (one obligation), completeness, consistency, feasibility, verifiability, and traceability. "Testable" is necessary but not sufficient: a requirement can be testable and still be ambiguous, unsafe, or inconsistent with project docs.
- **Limitation:** ISO 29148 and the INCOSE guide are paywalled; only the ISO preview pages and public summaries were read. Do not quote clause text as if verified.
- **Skill implication:** include a requirement-quality checklist with observable-behavior prompts; treat INVEST as a supplementary heuristic for story-sized items, not as the acceptance standard.

### F2 — Given/When/Then helps structure behavior, but does not by itself make an AC testable

- **Fact:** Given-When-Then is a style for representing tests/specifications with a precondition state, an action, and an expected result; Fowler's bliki dates it 2013 and credits Dan North and Chris Matts in BDD [S-05]. "And" clauses can combine multiple expressions [S-05].
- **Inference:** An AC can be written in Given/When/Then and still be untestable if it uses vague words ("works well", "intuitive"), hides several behaviors in one compound sentence, omits the observable outcome, or lacks a measurement/profile. Conversely, a table row with explicit input, action, and expected outcome can be acceptable when it is unambiguous and verifiable.
- **Recommendation:** require each AC to have (a) one primary behavior, (b) preconditions/data, (c) an observable outcome, and (d) a verification target. Flag compound ACs when they hide independent pass/fail conditions; split or explicitly link multiple test rows. Do not require literal "Given/When/Then" wording if the project template permits equivalent structure.
- **Skill implication:** check both form and substance; do not accept the keywords as proof.

### F3 — Traceability needs both directions and a gate/evidence distinction

- **Fact:** ISO/IEC/IEEE 29119-3:2021 defines test documentation templates and supporting items including traceability [S-06]. Project rules require every approved AC to map to at least one test/human gate and every test to trace back to an AC/FR; IDs are unique and never renumbered [S-11, S-13, S-17].
- **Fact:** The project's verification harness is a target contract, not implemented yet; planned test IDs are not evidence and must not be reported as passing [S-13].
- **Recommendation:** check FR/NFR → AC → test/gate → evidence in both directions, including orphan ACs/tests, duplicate IDs, wrong feature-scoped IDs, and tests listed in frontmatter but absent from the matrix/index. Treat "planned" tests as traceability coverage only, never as verification evidence.
- **Skill implication:** traceability findings are High when a MUST requirement or approved AC has no verification target; Medium when an unreleased draft has planned-only coverage or index drift but the mapping itself exists.

### F4 — Dual human + AI specs need explicit normative language, stable IDs, and conflict/change rules

- **Fact:** Project rules require English normative specs, Vietnamese normative child-facing copy, stable IDs, explicit MUST/SHOULD/MAY, observable behavior, edge cases, non-goals, file paths, test IDs, and acceptance criteria; specs must not rely on chat history [S-11, S-12].
- **Fact:** The lifecycle forbids implementing a feature whose spec is not `approved`; behavior changes require spec + tests/gates + traceability + changelog in the same change set [S-11].
- **Inference:** Ambiguous modal verbs ("should probably", "may want to"), missing priorities, or requirements written as implementation wishes make both human and AI review unreliable. Frontmatter status/version/last_updated and changelog are review inputs, not decoration.
- **Skill implication:** check frontmatter schema/status/version, normative keyword use, one-fact-one-home (link instead of copy), changelog/status consistency, and scope/non-goal drift. Do not rewrite the spec.

### F5 — Acceptance criteria must cover boundaries, negatives, and state recovery, not only the happy path

- **Fact:** Project specs require edge cases and UX states including loading, play, pause, reset, completion, error/offline, rapid repeated taps, missing audio, locale switch, and save/restore [S-12, S-18]. Verification harness targets deterministic test mode, artifacts, and log scanning [S-13].
- **Inference:** Happy-path-only ACs create false confidence for a 4–6-year-old audience, where wrong drops, repeated taps, interruption, audio failure, and offline/reload are normal. A feature spec should make recovery behavior observable (return to origin, hint, reset, fallback caption) and should identify which edge cases are tested vs. explicitly out of scope.
- **Skill implication:** include edge-case coverage checks; flag missing reset/pause/offline/missing-audio/invalid-input behavior when the feature has UI or persistence. Do not invent product behavior: state the gap and propose an AC/test for the owner to confirm.

### F6 — Project-specific gates must be checked against project docs, not generic quality intuitions

- **Fact:** `docs/way-of-working.md` and `CLAUDE.md` make child safety/privacy, accessibility/interaction rules, age suitability, content sourcing/reviewers, asset/license entries, offline/PWA, and performance budgets part of the spec contract [S-11, S-12, S-15, S-16, S-17].
- **Fact:** The interaction rules require mouse + single-finger touch parity, tap-to-place fallback everywhere drag exists, targets ≥2 cm (prefer 2.5–3 cm), no forbidden gestures, transformation chains, no reading requirement, captions, reduce motion, and no flashing >3/sec [S-14]. WCAG 2.2 sets a lower general baseline (24×24 CSS px target size at AA; single-pointer alternative to dragging) [S-07, S-08, S-09]; the project's child-specific rule is stricter and wins.
- **Fact:** WCAG 2.2 includes captions for prerecorded audio (1.2.2), audio control (1.4.2), three-flash limit (2.3.1), pause/stop/hide (2.2.2), pointer gestures (2.5.1), and draggable-movement alternatives (2.5.7) [S-09; detailed pages S-07, S-08].
- **Fact:** A PWA manifest is required for installability; a service worker is not required for installability, though it is commonly used for offline support [S-10]. The project requires offline-first behavior beyond installability, so project docs impose the stronger obligation [S-11, S-15].
- **Fact:** Performance budgets are measurable caps on asset size/count, user-centric timings (for example FCP/TTI), or rule-based scores; budgets should be tied to reference devices/profiles [S-12].
- **Recommendation:** the skill checks these gates for every feature spec, but the exact thresholds/profiles come from the project and spec. If a budget is "TBD", the review flags it as an open validation item and does not invent a numeric threshold.
- **Skill implication:** include a domain-gate checklist with pointers to the source docs and explicit "not applicable" criteria (for example, no cultural content → culture gate N/A, not skipped silently).

### F7 — Reviews must separate advisory findings from approval and must mark evidence provenance

- **Fact:** Project rules make specialist agents advisory; they cannot approve specs or sign human gates, and an agent that drafted/changed a spec/code must not approve its own work [S-11, `CLAUDE.md`].
- **Fact:** The current agent output contract uses verdicts `ready for review` / `needs changes` / `blocked`, findings High/Medium/Low with `file:line`, why it matters, concrete fix, confidence, human gates needed, and open questions [`.claude/agents/README.md`].
- **Inference:** A reviewer that reports "looks good" without scope, evidence lines, or explicit non-approval invites false confidence. Severity should distinguish approval-blocking defects from polish, and confidence should distinguish verified file evidence from judgment calls.
- **Recommendation:** preserve the existing verdict vocabulary; define High = blocks approval/implementation under project rules or creates safety/verifiability risk; Medium = material ambiguity/gap/edge-case or traceability drift to fix before approval; Low = clarity/nit. `blocked` means required inputs are missing or a conflict needs human decision, not merely "many findings".
- **Skill implication:** output contract requires reviewed inputs/versions, scope, findings with evidence and confidence, false-positive/limits note, human gates, and a statement that the review is advisory.

### F8 — Child-facing specs need concrete scaffolding, branch triggers, and a complete activity loop

- **Fact:** Project interaction rules require 3-tier hints (pulse → demonstration → parent question), ghost outlines, tap-to-place fallback, forgiving drop zones, snap/return-to-origin, cancel/undo/reset, one clear verb per step, and age-band-specific step limits [S-14; `docs/design/interaction-design-rules.md` §1–§6]. Project game design defines a predict–test–explain–transfer loop and 3-tier hints [S-16; `docs/game-design.md` §Core learning loop].
- **Inference:** Labels such as "gentle hint", "stretch 6–7", "4 or 8 portions", or "at least 4 interactions" do not specify behavior. Without a trigger/assignment rule and a defined loop (prediction/choice, match/response, retry, completion, reset), the branch cannot be entered deterministically or verified, and implementers may substitute a one-tap shortcut or an unintended precision task.
- **Recommendation:** require explicit scaffolding and branch/loop definitions for child-facing features; check that a cited study/source is characterized consistently with its design/scope, and that a source pack that the content spec makes approval-blocking is treated as High at that gate.
- **Skill implication:** added `FS-B9`, `FS-C9`, `FS-C10` and the High calibration in v1.1 after the pilot eval.

## 4. Conflicts and source tensions

| ID | Tension | Resolution in skill |
|---|---|---|
| C1 | WCAG 2.2 AA target size is 24×24 CSS px [S-07]; project requires ≥2 cm × 2 cm (prefer 2.5–3 cm) for children [S-14]. | Project rule is stricter and wins. WCAG is a floor and a source for related criteria, not the child-UX threshold. |
| C2 | MDN says a service worker is not required for PWA installability [S-10]; project requires offline-first play [S-11, S-15]. | Project docs win: offline/save behavior is a MUST for applicable features, even though installability alone would not require it. |
| C3 | Template `docs/templates/feature-spec.md` has a "User flows (Given/When/Then)" section, while FEAT-001/FEAT-004 put ACs in a verification matrix with one-line Given/When/Then rows [S-12, S-18]. | Both structures are acceptable if every AC is unambiguous and traceable; report structural drift as Low/Medium, not as a fabricated violation. |
| C4 | "Project docs are draft" (product/game design/compliance) while `CLAUDE.md` calls them sources of truth. | Review against the current repo versions and record the version/status reviewed; flag contradictions with `CLAUDE.md`/approved docs. Do not treat draft status as permission to ignore them. |
| C5 | `docs/way-of-working.md` calls the spec linter target "planned"; no `verify` command exists yet. | A spec review must not claim automated linter evidence or passing tests. Validate manually with file/line evidence and mark planned coverage as planned. |

## 5. Implications for `feature-spec-review` skill

**MUST checks**

1. Required inputs present and identified by path/version/status; missing input → `blocked` or explicit scope limit.
2. Frontmatter/ID hygiene: required fields, unique stable IDs, status/version/date consistency, no renumbering.
3. Each FR/NFR uses normative language, is observable, and is not a hidden implementation wish; scope/non-goals are explicit.
4. Each AC has one primary behavior, preconditions/inputs, observable outcome, and a verification target; compound or vague ACs flagged.
5. Bidirectional traceability FR/NFR ↔ AC ↔ tests/human gates; no orphan/duplicate/unknown IDs; planned vs. evidence distinction.
6. Edge cases/state recovery: loading, pause, reset, wrong/invalid input, rapid taps, offline/save, missing audio, locale switch (as applicable).
7. Child safety/privacy, interaction/accessibility, age fit, content sourcing/culture, assets/license, offline/PWA, performance, and scope gates checked with explicit N/A reasons.
8. Child-facing 4–5 flows specify concrete scaffolding (3-tier hints, ghost outlines, tap-to-place fallback, forgiving drop/snap/return, cancel/reset), selectable branches have a trigger/assignment rule, and the predict/match/retry/completion loop is defined; source-backed content includes source-pack fields and cited-study characterization.
9. Findings cite exact `file:line`, rule/source, impact, concrete proposed fix, confidence; no speculation presented as fact; no science/cultural/legal truth asserted from memory.
10. Advisory boundary and human gates stated; no approval/sign-off claim.

**SHOULD checks**

- Human + AI readability (English normative, Vietnamese child copy where applicable, links instead of duplicated rules).
- Verification matrix covers mouse and touch paths, visual/perf/a11y/log-scan where applicable, and human gates where automation cannot cover.
- Changelog/status/index updates are consistent with the change set.
- Open questions distinguish blocking vs. non-blocking and name a resolution gate.

**MAY checks**

- Suggest splitting oversized requirements/stories (INVEST as heuristic), naming conventions, or consolidation of duplicate findings.
- Propose test IDs only when the spec already has a numbering pattern and the ID does not collide.

## 6. Human gates and non-automatable judgments

- Product owner: approves specs and scope decisions.
- Science SME, ECE, cultural reviewers/folklorist, child safety/privacy, legal counsel, and playtest leads: sign their gates; the skill only identifies where they are required.
- An agent with a conflict of interest (drafted/changed the spec) must not approve it; use an independent reviewer.

## 7. Limitations

- No external legal advice; legal/policy claims are pointers to `docs/compliance-baseline.md` and primary sources, not conclusions.
- Standards are paywalled; requirements-quality checks are a synthesis of public metadata, previews, and practitioner summaries, not a clause-by-clause certification.
- This research was done on 2026-12-19; standards, WCAG, browser/PWA behavior, and project docs can change. Re-review before relying on changed thresholds or legal references.
- Eval evidence is in `eval.md`; research findings are not evidence that any particular spec passes.

## 8. References

See `sources.md` for full URLs, access dates, source types, supported claims, confidence, and applicability/limitations.