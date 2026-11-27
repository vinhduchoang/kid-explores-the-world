# Volcano Lab — Use Cases (Gherkin)

Game rules: [business-rules.md](business-rules.md). Platform rules: [platform business rules](../../features/science-pups-platform/business-rules.md).

## Playing Volcano Lab

```gherkin
Feature: Volcano Lab

  Scenario: Kid causes an eruption
    Given Volcano Lab is open
    When the kid drags three hot stones into the magma chamber
    Then the magma brightens and bubbles
    When the kid presses the pulsing eruption button
    Then the volcano erupts with smoke and lava
    And the eruption star is awarded

  Scenario: Kid cools the lava
    Given the eruption has finished
    When the kid drags water drops onto the flowing lava
    Then the lava darkens into rock
    And a flower sprouts
    And the cool-down star is awarded
```