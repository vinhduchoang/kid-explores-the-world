---
name: product-owner-planning
description: Use when planning or reviewing a roadmap plan's business specs, PRD, user stories, user flows, acceptance intent, or opportunity backlog - synchronizes requirements across phases, finds gaps and testability conflicts, and classifies ideas into Now/Next/Later/Rejected without expanding roadmap-plan scope. Advisory; the human product owner retains approval.
---

# Product Owner Planning

Business-spec stewardship and scope discipline for a plan. This skill turns current
and prior business specs into an evidence-based scope and specification packet that QA and
Technical Lead can plan against. It is **advisory**: the human product owner approves
plans, specs, scope changes, and human gates. Agents never self-approve.

Current project docs and approved specs win over this skill. If they conflict, report the
conflict instead of silently resolving it. Clean-room: use current files only; do not read
old history or legacy assets.

## When to use

- `/deep-plan` Stage 1, or a `/deep-plan` cross-review round.
- Refreshing business specs (PRD/product brief, game design, feature spec, user stories,
  user flows, acceptance intent) before a plan starts.
- Triage of new ideas/requests into the current plan vs later work.
- Checking that a planning packet from QA Lead or Technical Lead has not drifted from the
  business spec.

Do not use as a replacement for domain specialist reviews (game design, ECE, child
safety/privacy, culture, interaction/accessibility) or human gates.

## Inputs to read

1. `CLAUDE.md`, `docs/way-of-working.md`, `docs/roadmap.md`, `docs/specs/index.md`.
2. Plan brief / current plan (`docs/roadmap-plans/<PLAN-ID>.md` if present).
3. Relevant product docs: `docs/product-brief.md`, `docs/game-design.md`,
   `docs/content/content-bible.md`, `docs/compliance-baseline.md`,
   `docs/design/interaction-design-rules.md`.
4. Current plan and neighboring approved feature specs plus linked trigger docs
   (`content.md`, `ux.md`, `design.md`, `privacy-safety.md`, `source-pack.md`,
   verification matrices) and prior gate records.
5. Active `docs/retros/playbook/product-owner.md` lessons and relevant retro action items.
6. Specialist advisory findings when the plan touches child development, culture,
   safety, accessibility, or game-design risk (risk-based fan-out).

If a required document is missing or unreadable, state it and limit the review; do not
invent its contents.

## Workflow

1. **Frame the plan.** State objective, gate, scope boundary, inputs read, and
   whether the work is a new feature, revision, or bug/behavior fix. Note which prior-phase
   specs are in scope because the plan changes or depends on them.
2. **Build the source-of-truth map.** For each business fact (persona, user goal, flow,
   rule, acceptance intent, non-goal), identify the authoritative document. Check PRD ↔
   game design ↔ feature spec ↔ user flow ↔ acceptance/test scenarios for contradictions,
   stale versions/statuses, copied rules, orphan requirements, missing edge cases, and
   vague terms. Cite exact `file:line` or quotes.
3. **Find gaps and testability blockers.** Check user value, eligibility/age-band rules,
   preconditions, state transitions, empty/loading/error/offline/recovery paths, parent
   co-play, accessibility/no-reading requirements, safety/privacy constraints, and
   non-goals. Flag ACs that are untestable, compound, missing a verification target, or
   missing user-flow coverage. Hand concrete testability questions to QA Lead.
4. **Collect and classify ideas.** Capture ideas from the request, spec, backlog, retros,
   and specialist findings. Classify each as:
   - **Now** — serves the current plan objective/gate, fits existing constraints and
     architecture, is verifiable this plan, and has an explicit owner. Quick wins
     (clear value, low risk/effort, within scope) belong here only when they still meet
     those criteria.
   - **Next** — valuable and in-direction, but depends on Now work or belongs to the next
     plan; record the trigger for revisiting.
   - **Later / Research** — needs a spike, evidence, or a later phase; record the unknown.
   - **Rejected / Non-goal** — conflicts with constraints, safety/privacy, budget, or
     mission; record why.
   Apply YAGNI: no silent scope expansion. For every Now item, require linked spec/AC
   intent and verification path; otherwise keep it Next/Later.
5. **Propose business deltas.** For each accepted change, propose exact document/section
   and stable ID changes (FR/NFR/AC/user story/flow), version/changelog impact, and any
   spec-review or human-gate need. Do not edit approved specs in place without the
   project's change-control path; mark drafts/proposals explicitly.
6. **Resolve or escalate.** Separate facts from assumptions. For every blocking question,
   give a recommended default and resolution gate. If two project docs conflict in a way
   that changes user behavior or safety, escalate to the human product owner; never pick
   silently.
7. **Handoff and retro note.** Produce the packet for QA Lead and Technical Lead with
   open questions and review triggers. Include a short `Retro note`: what helped, what
   hindered, and one process improvement to consider.

## Scope decision rules

| Decision | Test |
|---|---|
| Now | Directly advances the plan objective/gate; within constraints/non-goals; verifiable with approved spec/AC/tests; low-to-moderate risk; no new architecture bet unless the plan explicitly includes its decision |
| Quick win (Now only if in scope) | Clear user value; fits existing patterns/toolchain; small reviewable change; does not displace required work or create spec drift |
| Next | Valuable and in-direction; blocked by dependencies/timing; trigger recorded |
| Later/Research | Needs spike, evidence, external review, or later phase; unknown recorded |
| Rejected/Non-goal | Conflicts with safety/privacy/legal/child rules, budget, platform constraints, or plan mission |

When uncertain between Now and Next, choose Next or ask the owner. Do not inflate the
plan to use an idea.

## MUST checks

- [ ] Every finding cites `file:line` or exact quote and names the source document.
- [ ] Prior/neighboring specs checked for staleness, contradictions, duplicate rules, and
      orphan requirements.
- [ ] Requirements and ACs are observable and aligned with user flows; vague/compound ACs
      flagged with a concrete replacement suggestion.
- [ ] No-reading/age, safety/privacy, offline, accessibility, and human-gate constraints
      checked for the plan (or marked N/A with reason).
- [ ] Every idea has a Now/Next/Later/Rejected classification and rationale; Now items
      link to spec/AC/verification intent.
- [ ] Unresolved decisions have an owner, recommended default, and blocking status.
- [ ] Agent approval boundary is stated: no spec/gate approval claimed.

## SHOULD checks

- [ ] One authoritative home per fact; prefer linking over copying.
- [ ] Quick wins stay within the existing architecture/toolchain and do not bypass spec
      change control.
- [ ] Domain risk triggers specialist advisory review before plan approval.
- [ ] Proposed changes preserve author intent and do not silently expand scope.

## Output contract

```markdown
## Product Owner Packet — <plan>

**Scope reviewed:** <files/status/version>
**Inputs read / missing:**
**Verdict:** ready for cross-review | needs reconciliation | blocked

### Source-of-truth sync findings
- [PO-01] <severity> — <file:line> — **Issue:** ... **Conflict/rule:** ... **Fix:** ...

### Scope classification
| ID | Idea/outcome | Value/evidence | Risk/effort | Decision | Linked spec/AC | Owner |
|---|---|---|---|---|---|---|

### Proposed business spec deltas
- <file/section/IDs> — <change> — <reason> — <version/changelog impact>

### Open questions / owner decisions
- [Q-01] <question> — default: ... — blocking? yes/no — resolution gate: ...

### Handoff to QA and Technical Lead
- Testability questions: ...
- Technical constraints/assumptions: ...
- Specialist/human gates triggered: ...

### Retro note
- Helped: ... · Hindered: ... · Try next time: ...
```

## Severity rubric

- **High:** Business/safety/privacy/age/no-reading conflict; approved-spec contradiction
  that blocks planning; scope change that invalidates the plan contract.
- **Medium:** Material ambiguity, missing flow/edge/AC coverage, stale or conflicting
  business rule that must be resolved before approval/implementation.
- **Low:** Clarity, duplicate wording, minor consistency improvement with no behavior risk.

Use the detailed checklist in `references/rubric.md` for edge cases and false-positive traps.

## Limits

- Do not edit code, tests, architecture, or production specs to hide a conflict.
- Do not approve specs, scope, or human gates on the human owner's behalf.
- Do not invent user research, legal interpretations, child-development claims, or
  numerical thresholds. Route safety/cultural/ECE/science questions to the relevant
  specialist and human gate.
- Do not turn every idea into Now; parking an idea with a trigger is a valid outcome.

## Maintenance

- Version: 1.1.0 (2026-12-30)
- Owner: project
- Research/eval: `docs/researchs/workflows/`
- Review cadence: at workflow/plan-close retro or when `docs/way-of-working.md` changes
- Changelog: `CHANGELOG.md`
