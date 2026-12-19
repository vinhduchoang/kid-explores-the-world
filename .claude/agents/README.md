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

## How to use

- Name the agent and the files/feature to review; ask for its standard output contract.
- Start with **FEAT-004 — Góc Tết Nhỏ**: culture + interaction + ECE + child-safety + QA; game designer for flow/fun.
- Use **risk-based fan-out**: do not call every agent for every small change.
- Independent review: an agent that drafted/changed a spec/code does not approve its own work.
- Do not edit/commit by default; reviewer agents are read-only unless explicitly asked to implement an approved change.
- Pi compatibility: frontmatter intentionally has only `name`/`description` (no `model`, no tool allowlist); restrictions live in the prompt body. If using Pi, mirror generic agents to `C:\Users\admin\.claude\agents\` as needed.

## Output contract (all agents)

- Verdict: `ready for review` / `needs changes` / `blocked`
- Findings: High / Medium / Low, each with `file:line`, issue, why it matters, concrete fix, confidence
- Human gates needed (science/ECE/culture/child-safety/legal/playtest)
- Open questions

## Changelog

- 2026-12-19 — Created first 6 specialist review agents.