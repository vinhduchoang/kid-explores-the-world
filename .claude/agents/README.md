# Specialist Review Agents

Project-specific advisory agents for **Kid Explores the World**. They are versioned with the repo and reviewed like code.

> These agents are **advisory reviewers**, not human gates. They cannot approve specs, sign science/ECE/culture/child-safety/legal gates, or claim “expert-reviewed”. Human sign-off and kid playtests remain mandatory.

## Roster (MVP foundation)

| Agent | Review lens | Typical use |
|---|---|---|
| `kids-game-designer` | Game loop, transformation chains, progression, parent co-play, scope, fun | Spec/scene/feature design review |
| `early-childhood-educator` | Ages 4–6 development, pre-reader language, cognitive load, playtest protocol | Before human ECE review/playtest |
| `child-safety-privacy-reviewer` | S1–S7 content safety, PII/accounts, ads/tracking, chat/UGC, parent gate, cutting safety | Red-team feature/content/online risk |
| `culture-festival-reviewer` | Tết/Vietnamese/world culture, regional nuance, source packs, visual symbols, stereotypes | Prepare human cultural review pack |
| `interaction-accessibility-reviewer` | Mouse/touch parity, target sizes, tap-to-place fallback, forbidden gestures, captions/reduce-motion | Check against `docs/design/interaction-design-rules.md` |
| `qa-test-designer` | Testability, traceability, unit/anchor/E2E/visual/perf/manual matrix, harness integrity | Spec/test-plan review; TDD support |

Optional later: `science-accuracy-reviewer`, `narrative-copy-editor`, `godot-gdscript-engineer`, `art-audio-reviewer`.

## Agent ↔ skill mapping

Shared skills live in `.claude/skills/<skill-name>/SKILL.md` (with `references/` and `CHANGELOG.md`); research/eval evidence lives in `docs/researchs/skills/<skill-name>/`. Agents load the relevant skill, then read its `SKILL.md` and on-demand references before reviewing. Skills are advisory exactly like the agents: they cannot approve specs or sign human gates.

| Agent | Primary skill(s) | Secondary / shared |
|---|---|---|
| `kids-game-designer` | `age-4-6-education-review` | `feature-spec-review` |
| `early-childhood-educator` | `age-4-6-education-review`, `interaction-accessibility-review` | `feature-spec-review` |
| `child-safety-privacy-reviewer` | `child-safety-content-review` | `feature-spec-review` |
| `interaction-accessibility-reviewer` | `interaction-accessibility-review` | `feature-spec-review` |
| `culture-festival-reviewer` | `culture-festival-review` | `feature-spec-review` |
| `qa-test-designer` | `qa-traceability-review` | `feature-spec-review` |

**When to load which skill**

- Any spec/AC review → start with `feature-spec-review` for shared structure, then add the domain skill(s) for risk-based fan-out.
- Ages 4–6 suitability, pre-reader/no-reading, playtest → `age-4-6-education-review`.
- S1–S7, safe-spooky, privacy/PII, ads/chat/IAP/parent gate/cutting safety → `child-safety-content-review`.
- Mouse/touch parity, targets, tap-to-place, forbidden gestures, captions/reduce-motion, WCAG floor → `interaction-accessibility-review`.
- Tết/world culture, regional nuance, sacred boundaries, source packs, reviewer pack → `culture-festival-review`.
- AC testability, traceability, test layers, harness integrity/no fake green, flake policy, evidence claims → `qa-traceability-review`.

Each skill states its own conflict rule: current project docs/specs win over the skill and external guidance; the skill reports conflicts instead of overriding them. Research dossiers, source registers, eval fixtures/results, and verification reports are under `docs/researchs/skills/` (index: `docs/researchs/skills/README.md`).

## How to use

- Name the agent and the files/feature to review; ask for its standard output contract.
- Start with **FEAT-004 — Góc Tết Nhỏ**: culture + interaction + ECE + child-safety + QA; game designer for flow/fun.
- Use **risk-based fan-out**: do not call every agent for every small change.
- Independent review: an agent that drafted/changed a spec/code does not approve its own work.
- Do not edit/commit by default; reviewer agents are read-only unless explicitly asked to implement an approved change.
- Pi compatibility: frontmatter intentionally has only `name`/`description` (no `model`, no tool allowlist); restrictions live in the prompt body. If using Pi, mirror generic agents to the user agent directory (`~/.claude/agents/`) as needed.

## Output contract (all agents)

- Verdict: `ready for review` / `needs changes` / `blocked`
- Findings: High / Medium / Low, each with `file:line`, issue, why it matters, concrete fix, confidence
- Human gates needed (science/ECE/culture/child-safety/legal/playtest)
- Open questions

## Changelog

- 2026-12-19 — Added Batch 1 shared skills and Agent ↔ skill mapping; added `## Skills` sections to all 6 agent files (frontmatter unchanged: only `name`/`description`).
- 2026-12-19 — Created first 6 specialist review agents.