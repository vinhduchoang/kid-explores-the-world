# Teach Cog — Use Cases (Gherkin)

Game rules: [business-rules.md](business-rules.md). Platform rules: [platform business rules](../../features/science-pups-platform/business-rules.md).

## Playing Teach Cog

```gherkin
Feature: Teach Cog

  Scenario: Kid corrects the robot
    Given the kid has taught Cog two shape examples
    When Cog predicts a new shape incorrectly
    Then the kid drags one more example into the correct bin
    And Cog learns the corrected rule
    And the game celebrates
```