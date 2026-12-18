---
id: DESIGN-XXX
title: "<Technical design title>"
status: draft
version: 1
owner: engineering
feature: FEAT-XXX
related: []
last_updated: YYYY-MM-DD
---

# DESIGN-XXX — <Title>

## Context and goals

<Problem, constraints, links to feature spec/ADR.>

## Non-goals

- <...>

## Proposed design

- Components/layers and responsibilities
- Interfaces/data contracts (`step(dt, state)`, inputs/outputs)
- State machine / data flow
- Algorithms/formulas and reference sources
- Determinism/seed/fixed-step requirements
- Save/load format and migration/versioning

## Error handling and edge cases

- <...>

## Performance budgets

- <CPU/GPU/memory/load; measurement method>

## Security/privacy

- <PII, network, test bridge, secrets, permissions>

## Testing and verification

- Unit/anchor cases: <IDs>
- Integration/E2E: <IDs>
- Manual/human gates: <IDs>

## Alternatives considered

- <Option> — <why rejected>

## Open questions

1. <...>

## Changelog

- YYYY-MM-DD — v1 draft created.