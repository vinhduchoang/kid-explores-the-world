---
id: INDEX-WORKFLOW-SOURCES
title: "Roadmap Plan Workflow & Agent Team — Source Register"
status: active
version: 1
owner: project
last_updated: 2026-12-28
---

# Source register — workflow and agent team

Accessed 2026-12-28. External sources are used for process design, not as project
requirements. Current project documents and approved specs win over every source here.

| ID | Source | Type | Supports | Limitations |
|---|---|---|---|---|
| S1 | [Create custom subagents — Claude Code docs](https://code.claude.com/docs/en/sub-agents) | Official documentation | Subagent file/frontmatter, isolated context, delegation, tool/permission boundaries, short descriptions, subagent vs skill choice | Claude Code-specific; some fields/behaviors change between versions; Pi compatibility requires project conventions |
| S2 | [Project skills — Claude Code docs](https://code.claude.com/docs/en/skills) | Official documentation | Project skill layout, slash-command naming, progressive disclosure, frontmatter fields, argument substitution, skill/subagent composition | Claude Code-specific; project/Pi conventions keep frontmatter minimal |
| S3 | [Skill authoring best practices — Claude Platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) | Official documentation | Concise skills, specific descriptions, progressive disclosure under 500 lines, one-level references, feedback loops, evaluation-driven iteration, anti-patterns | Guidance, not a guarantee of compliance; warns models are already capable and content should earn its tokens |
| S4 | [Building effective agents — Anthropic](https://www.anthropic.com/research/building-effective-agents) | Engineering article | Workflows vs agents, prompt chaining/routing/parallelization/orchestrator-workers/evaluator-optimizer, simplicity, transparency, stopping conditions, evaluation | Patterns are composable heuristics; not a mandate for every task |
| S5 | [How we built our multi-agent research system — Anthropic](https://www.anthropic.com/research/multi-agent-research-system) | Engineering article | Orchestrator-worker delegation, context isolation, explicit task briefs/artifacts, evaluation, token cost, failure modes, multi-agent fit for breadth-first vs shared-context coding | Research-system experience; synchronous orchestration and token cost (≈15× chat) do not directly transfer to every coding task |
| S6 | [Understanding Spec-Driven-Development: Kiro, spec-kit and Tessl — Martin Fowler](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) | Practitioner analysis | Spec-first vs spec-anchored vs spec-as-source, drift/lifetime risks, review overload, right-sizing, verification burden, avoid implementing workflows too literally | Exploratory comparison of three tools; observations are tool-specific and may change |
| S7 | [GitHub Spec Kit](https://github.com/github/spec-kit) | Open-source project docs | Specify → plan → tasks → implement → converge flow; project constitution; repeat/verify until converged | Generic workflow; can be verbose; independent observations in S6 show overhead for small work |
| S8 | [Blameless Postmortem for System Resilience — Google SRE Book](https://sre.google/sre-book/postmortem-culture/) | Practitioner book chapter | Blameless learning, contributing causes and systemic gaps, written record, review culture, follow-up actions | Incident-focused; we adapt it to plan/session retrospectives and add owner/evidence tracking |
| S9 | [Agentic Context Engineering: Evolving Contexts for Self-Improving Language Models](https://arxiv.org/html/2510.04618v1) | Research paper (ACE) | Generator/Reflector/Curator roles, itemized delta updates, grow-and-refine, context collapse from monolithic rewrites, evidence/limitations | Benchmark/agent research; not a guarantee for prompt/skill maintenance; weak feedback can pollute context, so human-approved prompt edits and evidence links are required |
| S10 | [Test-Driven Development — Martin Fowler](https://martinfowler.com/bliki/TestDrivenDevelopment.html) | Practitioner reference | Red–Green–Refactor, test-first, refactoring is essential, test sequence is a skill | Conceptual; not a replacement for project-specific test harness and TDD rules |
| S11 | [DomainDrivenDesign — Martin Fowler](https://martinfowler.com/bliki/DomainDrivenDesign.html) | Practitioner reference | Ubiquitous language, domain model, bounded contexts; best suited to complex domains | Conceptual; avoid ceremony/patterns without domain complexity |
| S12 | [Small CLs — Google Engineering Practices](https://google.github.io/eng-practices/review/developer/small-cls.html) | Engineering guidance | Small self-contained changes, related tests, refactorings separate, reviewer attention/rollback benefits | Size guidance (~100 lines) is a heuristic, not a hard rule; project review policy wins |
| S13 | Project sources: `CLAUDE.md`, `docs/way-of-working.md`, `docs/testing/verification-harness.md`, `docs/roadmap.md`, `docs/specs/**`, `.claude/agents/README.md`, `.claude/skills/**` | Project source of truth | Hard rules, spec lifecycle, IDs/traceability, verification commands/evidence, advisory/human gates, Pi-compatible frontmatter convention | If this workflow conflicts with project docs, project docs win and the conflict must be reported |

## Notes on source use

- External claims are attributed; no external source is used to invent child-development,
  cultural, legal, or safety requirements. Those remain governed by project docs and
  human specialist gates.
- S3/S4/S5 inform workflow topology and skill structure; S6/S7 inform spec discipline and
  right-sizing; S8/S9 inform retrospective and self-improvement mechanics; S10/S11/S12
  inform developer and review practices.
- No paid service, external runtime call, or new runtime dependency is introduced by the
  workflow. The workflow operates on local repo files and the existing toolchain.
