# Science Pups — Milestones

- Status: Delivery roadmap (living document)
- Updated: 2026-12-07
- Scope: milestone status, exit criteria, and the next action. Product behavior and platform rules live in [the platform design](design.md) and [platform business rules](business-rules.md); game detail lives in `docs/game/<slug>/`. The [Story Adventure catalogue](../game-ideas/design.md) is a research menu, not a backlog.

## Current milestone

**M2 — #1 Volcano Rescue: The Village Below (Tier 3). Status: ready to start.**

M1 closed on owner acceptance on 2026-12-07. The owner tested the built Shadow Puppet prototype, reported it good, and accepted it; the two child sessions are deferred as optional validation, not a blocker.

| Field | Value |
|-------|-------|
| Game | #1 Volcano Rescue: The Village Below |
| Gate | The owner plays the built story and accepts it; child sessions are optional validation unless the owner requires them |
| Scope | One Tier 3 story: three chapters, three zones, an NPC quest chain, assembly, a Big Fix, a celebration, six to eight target words, and save/resume |
| Evidence | [Reference blueprint](../game-ideas/design.md), [idea index](../game-ideas/idea-index.md), [Volcano Lab design](../../game/volcano/design.md) |
| Next action | Create the new game folder and its four documentation artifacts from the blueprint, then implement and run the full gate |

**Not in this milestone:** M3 implementation, a 10-world map, and a Teach Cog rewrite.

## Milestone table

| ID | Milestone | Status | Exit criteria | Evidence |
|----|-----------|--------|---------------|----------|
| M0 | Platform foundation | Complete (development) | Extension registry, clubhouse hub, guide and word bank, storage and backup, parent area, PWA, the v1 launch pair, and the automated gate | [Platform design](design.md), [test cases](test-cases.md) |
| M1 | Shadow Puppet Story Adventure vertical slice | Complete (owner-accepted; child sessions deferred) | Owner tested and accepted the build; automated gate green; fallback deviation recorded; child sessions are optional validation | [Playtest record](../../game/shadow-puppet/design.md#playtest-record) |
| M2 | #1 Volcano Rescue: The Village Below (Tier 3) | Ready to start | The game owns its four documentation artifacts; Tier 3 build; full gate green; owner acceptance; child sessions optional | [Reference blueprint](../game-ideas/design.md), [idea index](../game-ideas/idea-index.md) |
| M3 | #11 The Village Without Rain (Tier 3) | Planned after M2 | The same Tier 3 proof, after M2's owner acceptance | [Idea index](../game-ideas/idea-index.md) |
| M4 | Wave 1 review and slate decision | Planned after M3 | Owner and child response recorded; Wave 2 slate chosen or revised | This document |
| M5 | Wave 2: #16, #42, #61 | Planned | M4 decision and each game's own gate | [Production waves](../game-ideas/design.md) |
| M6 | Wave 3: #32, #51, #81, #91 | Planned | M5 decision and each game's own gate | [Production waves](../game-ideas/design.md) |
| M7 | World Album / world map (Tier 4) | Deferred | At least one Tier 3 story is proven, and there are multiple places to navigate | [Platform design](design.md), [Story Adventure model](../game-ideas/design.md) |
| — | Teach Cog story upgrade (#87 or #98 as a Tier 2) | Candidate, unscheduled | Chosen after Wave 1 if the child still plays Teach Cog | [Catalogue diagnosis](../game-ideas/design.md) |

## Gate rules

- A milestone is complete only when its exit criteria are recorded with evidence. "Complete (development)" means the increment and its automated gate are done; deployment follows the release runbook in the README.
- Owner acceptance is a valid close when the owner has played the build and recorded it. Child sessions are optional validation unless the owner requires them.
- An adult functional self-test is not a child playtest score. It can still be the owner's acceptance decision when the child gate is waived.
- Do not start the next game milestone before the current gate is recorded.
- If child sessions are run, the five-signal table remains the definition: 4 or 5 proceeds, 3 iterates the weak area, fewer than 3 revises the format.
- A milestone may change scope only by updating this document first.

## Why the world map is not next

The world map is a Tier 4 feature, not a v1 deliverable. The platform design keeps the clubhouse as the v1 world, and the Story Adventure catalogue recommends a World Window frame and a later World Album instead of a separate map. Build the map only after a Tier 3 story is proven and several places exist to navigate; otherwise it is navigation for content that does not exist yet.

Related: [platform design §5 and §14.12](design.md), [Story Adventure tiers and open questions](../game-ideas/design.md).

## Change log

| Date | Change |
|------|--------|
| 2026-12-01 | Created. M1 owner functional self-test passed; child playtest recorded as pending. World map recorded as deferred (M7). |
| 2026-12-07 | Owner tested and accepted the Shadow Puppet build. M1 closed as owner-accepted; child sessions deferred to optional validation. M2 (#1 Volcano Rescue) is the current milestone. |