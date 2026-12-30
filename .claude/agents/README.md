# Project Agents

Project-specific agents for **Kid Explores the World**. They are versioned with the repo
and reviewed like code.

> Agents are **advisory or delegated execution roles**, not human gates. No agent can
> approve specs, scope changes, plans, or sign science/ECE/culture/child-safety/legal/
> playtest gates. Human sign-off and kid playtests remain mandatory. An agent that
> authored/changed a spec or code does not approve its own work.

## 1. Specialist review agents (advisory)

| Agent | Review lens | Typical use |
|---|---|---|
| `kids-game-designer` | Game loop, transformation chains, progression, parent co-play, scope, fun | Spec/scene/feature design review |
| `early-childhood-educator` | Ages 4–6 development, pre-reader language, cognitive load, playtest protocol | Before human ECE review/playtest |
| `child-safety-privacy-reviewer` | S1–S7 content safety, PII/accounts, ads/tracking, chat/UGC, parent gate, cutting safety | Red-team feature/content/online risk |
| `culture-festival-reviewer` | Tết/Vietnamese/world culture, regional nuance, source packs, visual symbols, stereotypes | Prepare human cultural review pack |
| `interaction-accessibility-reviewer` | Mouse/touch parity, target sizes, tap-to-place fallback, forbidden gestures, captions/reduce-motion | Check against `docs/design/interaction-design-rules.md` |
| `qa-test-designer` | Testability, traceability, unit/anchor/E2E/visual/perf/manual matrix, harness integrity | Spec/test-plan review; TDD support |

Optional later: `science-accuracy-reviewer`, `narrative-copy-editor`, `godot-gdscript-engineer`, `art-audio-reviewer`.

## 2. Workflow agents (new 2026-12-28)

Used by `/deep-plan` and `/deep-implement` (`.claude/skills/deep-plan/`, `.claude/skills/deep-implement/`).
They can draft/implement within approved scope but cannot approve plans/specs/gates.

| Agent | Responsibility | Authority / limits |
|---|---|---|
| `product-owner` | Business-spec synchronization across phases, gaps/testability, idea triage Now/Next/Later/Rejected, business delta proposals | Advisory; human product owner approves specs/scope; no code edits |
| `qa-lead` | Test strategy from business spec: scenarios, layers, AC↔test traceability, data/environments, evidence/gates | Advisory; does not rewrite requirements or approve gates |
| `technical-lead` | Architecture/ADR alignment, feasibility checks against installed toolchain, design decisions, task DAG, verification/risks | Advisory; no implementation during planning; no gate approval |
| `developer` | Implements approved plan/tasks using TDD + lightweight DDD; produces fresh evidence; root-cause fixes reviewer findings | May edit code/tests/docs within approved scope; never self-reviews/approves/commits by default |
| `code-reviewer` | Independent, evidence-based review of changed code/tests/docs/evidence; severity findings and re-review verdict | Read-only; no edits; never reviews own work; no gate approval |
| `retrospective-facilitator` | Blameless session/plan-close retro; systemic causes, action items, playbook deltas, guarded prompt-change proposals | Does not judge/close work, edit code/specs, or rewrite prompts |

Existing specialist agents remain available for risk-based advisory fan-out during
`/deep-plan` (child development, safety, culture, accessibility, game design, test-plan
review). They do not replace the workflow roles or human gates.

## 3. Agent ↔ skill mapping

All skills live in `.claude/skills/<skill-name>/SKILL.md` (with on-demand `references/` and
`CHANGELOG.md`). Agents load their `SKILL.md` and only the references it points to.
Research/eval evidence for specialist skills is under `docs/researchs/skills/`; workflow
research/evals are under `docs/researchs/workflows/`.

### Specialist review mapping (unchanged)

| Agent | Primary skill(s) | Secondary / shared |
|---|---|---|
| `kids-game-designer` | `age-4-6-education-review` | `feature-spec-review` |
| `early-childhood-educator` | `age-4-6-education-review`, `interaction-accessibility-review` | `feature-spec-review` |
| `child-safety-privacy-reviewer` | `child-safety-content-review` | `feature-spec-review` |
| `interaction-accessibility-reviewer` | `interaction-accessibility-review` | `feature-spec-review` |
| `culture-festival-reviewer` | `culture-festival-review` | `feature-spec-review` |
| `qa-test-designer` | `qa-traceability-review` | `feature-spec-review` |

### Workflow agent mapping

| Agent | Primary skill | Workflow / secondary |
|---|---|---|
| `product-owner` | `product-owner-planning` | `deep-plan`; `feature-spec-review` |
| `qa-lead` | `qa-lead-test-planning` | `deep-plan`; `qa-traceability-review` |
| `technical-lead` | `technical-lead-planning` | `deep-plan`; `feature-spec-review` / `qa-traceability-review` |
| `developer` | `tdd-ddd-implementation` | `deep-implement`; `qa-traceability-review` |
| `code-reviewer` | `evidence-based-code-review` | `deep-implement`; `qa-traceability-review` |
| `retrospective-facilitator` | `agent-retrospective` | `deep-plan`, `deep-implement` |

**When to load which skill**

- Any spec/AC review → start with `feature-spec-review` for shared structure, then add the domain skill(s) by risk.
- Ages 4–6 suitability, pre-reader/no-reading, playtest → `age-4-6-education-review`.
- S1–S7, safe-spooky, privacy/PII, ads/chat/IAP/parent gate/cutting safety → `child-safety-content-review`.
- Mouse/touch parity, targets, tap-to-place, forbidden gestures, captions/reduce-motion, WCAG floor → `interaction-accessibility-review`.
- Tết/world culture, regional nuance, sacred boundaries, source packs, reviewer pack → `culture-festival-review`.
- AC testability, traceability, test layers, harness integrity/no fake green, flake policy, evidence claims → `qa-traceability-review`.
- Roadmap planning orchestration → `deep-plan`; product scope/sync → `product-owner-planning`; test plan → `qa-lead-test-planning`; technical plan → `technical-lead-planning`.
- Implementation → `deep-implement` + `tdd-ddd-implementation`; independent review → `evidence-based-code-review`; retro → `agent-retrospective`.

Each skill states its own conflict rule: current project docs/specs win over the skill and
external guidance; the skill reports conflicts instead of overriding them.

## 4. How to use

Two primary workflows (slash commands):

- `/deep-plan [plan-id or goal]` — Product Owner → QA Lead → Technical Lead →
  cross-review → roadmap plan → owner approval + planning retro. Writes only after
  approval; no code.
- `/deep-implement [plan-id] [--plan-close]` — preflight approved specs/plan →
  Developer TDD/DDD → independent Code Reviewer → root-cause fix loop until no
  Critical/High/Medium → fresh verification → final review → retrospective.

Manual use:

- Name the agent and the files/feature to review; ask for its output contract.
- Start with **FEAT-004 — Góc Tết Nhỏ**: culture + interaction + ECE + child-safety + QA; game designer for flow/fun.
- Use **risk-based fan-out**: do not call every agent for every small change.
- Independent review: an agent that drafted/changed a spec/code does not approve its own work.
- Reviewer agents are read-only unless explicitly asked to implement an approved change.
  `developer` edits only within approved plan/spec scope; `retrospective-facilitator`
  writes only retro/playbook records when authorized by `/deep-plan` (planning retro) or
  `/deep-implement` (session/plan-close retro).
- Do not commit/push unless the user explicitly asks.

**Pi compatibility:** frontmatter intentionally has only `name`/`description` for every
agent and skill (no `model`, no tool allowlist); restrictions live in the prompt body. If
using Pi, mirror generic agents to the user agent directory (`~/.claude/agents/`) as
needed. Skills are read via their `SKILL.md` paths.

## 5. Output contracts

- Specialist reviewers: verdict `ready for review` / `needs changes` / `blocked`; findings
  High/Medium/Low with `file:line`, issue, why it matters, fix, confidence; human gates;
  open questions.
- Workflow roles: each returns its packet/report/verdict from its primary skill and a short
  `Retro note` (what helped/hindered; one improvement). Code Reviewer verdicts:
  `cleared for next step` / `changes requested` / `blocked`; findings include
  Critical/High/Medium/Low with evidence. No role claims human gate approval.

## 6. Roadmap-plan and retro artifacts

- Plans: `docs/roadmap-plans/<PLAN-ID>.md` (template `docs/templates/roadmap-plan.md`,
  index `docs/roadmap-plans/README.md`). Coordination only; canonical specs remain source of truth.
- Closed plans are archived under `docs/roadmap-plans/archive/` and are not auto-loaded by
  agents; see `docs/roadmap-plans/README.md` for the archive policy.
- Retros/playbooks: `docs/retros/` (template `docs/templates/retrospective.md`,
  playbook schema `docs/retros/playbook/README.md`).

## Changelog

- 2026-12-28 — Added 6 workflow agents, workflow skills (`deep-plan`,
  `deep-implement`) and role skills; added workflow mapping, use rules, and roadmap-plan/retro
  artifact contracts. Existing specialist agents unchanged.
- 2026-12-19 — Added Batch 1 shared skills and Agent ↔ skill mapping; added `## Skills` sections to all 6 agent files (frontmatter unchanged: only `name`/`description`).
- 2026-12-19 — Created first 6 specialist review agents.
