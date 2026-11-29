# Volcano Lab — Use Cases (Gherkin)

Game rules: [business-rules.md](business-rules.md). Platform rules: [platform business rules](../../features/science-pups-platform/business-rules.md).

## Playing Volcano Lab

```gherkin
Feature: Volcano Lab

  Scenario: Kid causes an eruption
    Given Volcano Lab is open
    When the kid holds the magma pump
    Then bubbles rise in the chamber and the pressure tube fills
    And the chamber and conduit keep their ambient glow and heat shimmer
    When the pressure reaches the top
    Then the volcano erupts automatically with smoke, embers, lava bombs, lava jets, and lava flowing down the channel into a river
    And the eruption star is awarded

  Scenario: Kid plays with reduced motion enabled
    Given the device asks for reduced motion
    When the kid completes the pressure stage
    Then the eruption uses short fades without flash, shake, or looping decoration
    And the water drops still steam, cool the lava, and grow the flower

  Scenario: Kid pauses while pumping
    Given the pressure is partly built
    When the kid lets go of the pump
    Then the pressure stays where it was and nothing bad happens
    When the kid presses the pump again
    Then the pressure continues from the same point

  Scenario: Kid cools the lava
    Given the eruption has finished
    When the kid drags water drops onto the lava river
    Then each drop hisses into a pair of steam puffs and the lava darkens
    And the second drop stops the flow and the cooled colour spreads
    And the third drop turns the lava into rock
    And a flower sprouts
    And the cool-down star is awarded
```