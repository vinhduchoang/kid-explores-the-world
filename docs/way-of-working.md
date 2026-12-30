---
id: DOC-WOW
title: "Way of Working — Spec-Driven Development + TDD"
status: approved
version: 2
owner: project
last_updated: 2026-12-28
---

# Way of Working

## 1. Principles

1. Every feature/module has the **specs it needs** — not every spec type is required for every feature.
2. **Specs/documents are the single source of truth.** Specs come first; code follows.
3. When a feature changes, **update the spec and all related gates** (unit, integration, E2E, visual, content checks, human gates) in the same change set.
4. Specs serve **two audiences**: humans and AI coding agents.

Supporting rules: docs-as-code; TDD/ATDD; one fact has one authoritative home; link instead of copy; no hidden requirements in code or tests; no spec drift.

## 2. Spec taxonomy

### A. Project-level (created once, shared)

| Spec | Contents |
|---|---|
| `DOC-WOW` Way of Working | This document: rules, lifecycle, traceability |
| `PRODUCT-BRIEF` | Vision, audience, age bands, pillars, constraints, success criteria |
| `GAME-DESIGN` | Core loop, modes, progression, difficulty, parent co-play, MVP module map |
| `CONTENT-BIBLE` | World, characters, narrative canon, tone, safe-spooky, cultural rules |
| `ART-AUDIO-DIRECTION` | Art style, palette, animation, audio, voice, asset naming/licensing |
| `ARCH-OVERVIEW` + ADRs | Architecture, boundaries, significant decisions |
| `GLOSSARY` | Shared domain/spec vocabulary |
| `COMPLIANCE-BASELINE` | Child safety/privacy/legal baseline and gates |
| `VERIFY-HARNESS` | Verification layers, `verify` contract, artifacts, flake policy |
| `SPEC-INDEX` | Feature index + requirement → acceptance → test traceability |

### B. Mandatory for every feature/module

| Spec | Required contents |
|---|---|
| `spec.md` | Outcome, scope, non-goals, FR/NFR IDs, user flows, edge cases, UX/accessibility/safety, acceptance criteria, verification matrix, open questions, changelog |
| Verification mapping | Every `AC-xxx` maps to unit/integration/E2E/visual/perf test or human gate |
| Asset/license entries | Assets used, source/license/credit, VO/subtitle manifest if any |
| Changelog/version | Behavior change, reason, affected tests/gates |

### C. Trigger-based (only when applicable)

| Spec | Trigger |
|---|---|
| `content.md` Learning/Content Spec | Any educational/cultural module: objectives, misconceptions, anchor cases, sources, simplifications, culture, reviewers |
| `design.md` Technical Design Spec | New mechanism/subsystem, simulation model, data model, save/load, performance/determinism concern |
| Schema Spec | New content type, dialogue graph, material table, anchor cases, save schema |
| `ux.md` UX/UI & Accessibility Spec | New screen/interaction pattern/accessibility-critical flow |
| `narrative.md` Narrative/Dialogue Spec | Dialogue, characters, branching story, voice script |
| `privacy-safety.md` | PII, online, external links, audio recording, sensitive cultural/religious content |
| ADR | Significant architectural decision that is costly to reverse or affects multiple features |
| Playtest/Release Checklist | Before beta/release |

**Default minimal set per feature:** `spec.md` (with verification matrix) + asset/license entries if applicable + index/changelog update. Add trigger-based specs only when triggered.

## 3. Folder layout and naming

```text
docs/
  way-of-working.md
  glossary.md
  product-brief.md
  game-design.md
  compliance-baseline.md
  architecture/
    overview.md
    adr/ADR-0001-....md
  content/
    content-bible.md
    art-audio-direction.md
  testing/
    verification-harness.md
  specs/
    index.md
    features/FEAT-001-<slug>/
      spec.md
      content.md        # optional trigger
      design.md         # optional trigger
      ux.md             # optional trigger
      narrative.md      # optional trigger
      privacy-safety.md # optional trigger
      assets.md         # optional trigger
      changelog.md      # optional per feature
    schemas/            # JSON schemas for data/content
  templates/
    feature-spec.md
    content-spec.md
    design-spec.md
    adr.md
    verification-spec.md
```

Naming: stable IDs use uppercase prefixes (`FEAT-`, `FR-`, `NFR-`, `AC-`, `UT-`, `IT-`, `E2E-`, `VIS-`, `PERF-`, `LINT-`, `MAN-`, `ADR-`, `SCHEMA-`, `ASSET-`). Never renumber IDs; deprecate/supersede instead. IDs must be unique across the repo; reuse a shared global test only by linking to it, otherwise give feature-scoped IDs (e.g., `MAN-ECE-TET-001`, `LINT-L10N-TET-001`).

## 4. Frontmatter and templates

Every spec has YAML frontmatter:

```yaml
---
id: FEAT-001
title: "..."
type: module            # feature | module | system | content
status: draft           # draft | review | approved | implementing | verified | deprecated
owner: product
age_bands: [4-5, 6-7]
version: 1
requirements: [FR-001, NFR-001]
acceptance: [AC-001]
tests: [UT-..., E2E-..., MAN-...]
reviewers: [science, ece, child-safety]
related: [ADR-0001, SCHEMA-001]
last_updated: 2026-12-18
---
```

Templates live in `docs/templates/`. Normative keywords: **MUST / MUST NOT / SHOULD / SHOULD NOT / MAY**. Requirements must describe observable behavior, not implementation wishes.

## 5. Lifecycle and approval

`Draft → In Review → Approved → Implementing → Verified → Deprecated/Superseded`

- **Draft / In Review:** research and proposals only; no feature implementation.
- **Approved:** tests may be written (red) and implementation may start.
- **Implementing:** code/tests in progress; spec remains the contract.
- **Verified:** evidence exists, independent review passed, human gates signed.
- **Deprecated / Superseded:** keep the file; state what replaces it.

A behavior change after `Verified` requires a new spec change/approved revision before code changes. If code and spec conflict, **stop and reconcile**; do not silently choose code.

## 6. TDD and change rules

1. Write/update acceptance criteria and tests **first** (must fail for the right reason).
2. Implement minimal code to pass; run `verify`.
3. Refactor while green.
4. Bug fix: add a failing regression test first.
5. Any behavior change: update spec + acceptance/tests + baselines/fixtures + traceability + changelog in the same change set.
6. Every test traces to an `AC/FR`; every approved `AC` has at least one test/gate.
7. No merge/“done” with failing checks, missing evidence, or unexplained flaky tests.

## 7. Human + AI audience rules

| Human readers | AI coding agents |
|---|---|
| TL;DR, rationale, context, examples, diagrams | YAML frontmatter, stable IDs, explicit `MUST/SHOULD/MAY` |
| Decisions/trade-offs and risks | Edge cases, state transitions, non-goals, data contracts |
| Acceptance criteria in plain language | File paths, commands, test IDs, artifact expectations |
| Reviewer/sign-off information | Status gates; “do not infer unstated behavior; ask/propose spec change on conflict” |

- Specs must be self-contained and must not rely on chat history.
- **Language policy:** project/product/technical specs are normative in **English**; **Vietnamese is normative** for child-facing copy, voice-over scripts, captions, cultural wording, and Vietnamese examples/terms. IDs, code, test names, and keys are **English**. Do not maintain two normative versions of the same spec; translations are informative only. (Decision recorded 2026-12-19 to match current specs; confirm at G1.)
- Use Markdown + YAML frontmatter; JSON Schema for data; text/Mermaid diagrams; link to other docs instead of copying rules.

## 7b. Specialist review agents

Project-specific advisory agents live in `.claude/agents/` (see `.claude/agents/README.md`): game design, early-childhood education, child safety/privacy, culture/festival, interaction/accessibility, QA/test design. They may review specs/content/tests and prepare evidence, but they **cannot approve specs or sign human gates**. Use risk-based fan-out and ensure the agent that drafted/changed a spec does not approve its own work.

## 7c. Workflow agents and retrospectives

- **Workflow skills:** `/deep-plan` orchestrates `product-owner`, `qa-lead`, and `technical-lead` to synchronize business specs, derive test scenarios/traceability, and produce a technical/task plan; `/deep-implement` orchestrates `developer`, independent `code-reviewer` fix loops, fresh verification, and a closing retrospective.
- **Roadmap plan:** coordination artifact under `docs/roadmap-plans/` (closed plans archived under `docs/roadmap-plans/archive/`, not auto-loaded) created from `docs/templates/roadmap-plan.md`. It links canonical specs and never overrides them; plan approval is not spec approval or a gate signature.
- **Agent authority:** the human product owner approves plans, scope, specs, and gates. Workflow agents may draft/implement only within owner-approved scope; `code-reviewer` and specialist reviewers stay independent/read-only; no agent approves its own work. Implementation requires approved specs and an approved roadmap plan (or explicit approved plan path).
- **Review gate:** `/deep-implement` fixes Critical/High/Medium findings at root cause with fresh evidence and regression tests until none remain; loop bounds/escalation are recorded rather than silently waived. Low findings are recorded/fixed when in scope.
- **Retrospectives:** every `/deep-plan` planning session and `/deep-implement` session ends with a blameless retro; plan close runs a full role retro. Records live in `docs/retros/` (`docs/templates/retrospective.md`), and evidence-linked role lessons live under `docs/retros/playbook/` as itemized per-role deltas with helpful/harmed counters. Prompt/skill changes require human owner approval, `CHANGELOG.md`, and eval/re-run; retro does not silently rewrite agent prompts.
- **Research/evaluation:** workflow research, sources, fixtures, and eval records live in `docs/researchs/workflows/`.

## 8. Automation of spec quality (harness)

The harness will provide a spec linter (`verify --specs` or equivalent) checking:
- frontmatter schema/status/version valid;
- unique IDs; no broken internal links;
- every feature folder has `spec.md`;
- every approved `AC` maps to a test/human gate and vice versa;
- no orphan tests/requirements; status consistency;
- changelog updated on behavior change.

## 9. Definition of Done

- [ ] Spec `approved`; no blocking open questions.
- [ ] FR/NFR → AC → tests/gates traceable.
- [ ] Required automated tests pass; `verify` green; logs clean.
- [ ] Visual/performance/accessibility checks pass where applicable.
- [ ] Independent reviewer passes.
- [ ] Human gates signed (science/ECE/culture/child safety/legal as applicable).
- [ ] Spec index, changelog, asset/license ledger updated.
- [ ] No undocumented behavior change.

## 10. Ownership and gates

- **Product owner/human:** approves plans, specs, scope, human gates.
- **Planning roles:** `product-owner` synchronizes business specs/scope; `qa-lead` owns test strategy/traceability; `technical-lead` owns architecture/feasibility/task plan. All are advisory to the human owner and cannot approve gates.
- **Implementing agent/developer:** writes tests first, implements within approved spec/plan, keeps fresh artifacts/evidence, root-cause fixes review findings.
- **Independent reviewer/code-reviewer:** fresh-context review of spec compliance, code/tests, evidence, edge cases; read-only and separate from the author.
- **Retrospective facilitator:** blameless retro/action items/playbook deltas; does not approve/close work or rewrite prompts.
- **Human gates:** science accuracy, early-childhood education/accessibility, cultural review, child safety/privacy, legal counsel, playtest/fun/art direction.

## 11. Changelog

- 2026-12-28 — v2: added workflow agents/retro loop (§7c), updated ownership roles (§10), and linked `docs/roadmap-plans/` + `docs/retros/` workflows. Existing spec lifecycle/TDD/gate rules unchanged.
