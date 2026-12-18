# Shadow Puppet Festival — Use Cases (Gherkin)

Game rules: [business-rules.md](business-rules.md). Design: [design.md](design.md). Platform rules: [platform business rules](../../features/science-pups-platform/business-rules.md). Each scenario carries its `UC-SHADOW-*` ID, and the [test cases](test-cases.md) trace to these scenarios.

## Playing Shadow Puppet Festival

```gherkin
Feature: Shadow Puppet Festival

  Scenario: UC-SHADOW-01 — Fresh run through three missions
    Given the theater is open with no saved run
    When the child drags the lamp from the floor to the stand
    Then the beam reaches the screen and the light word moment opens
    When the child drags Mr. Moon from the rack to the top rail
    Then the first shadow appears and the shadow word moment opens
    And quest stamp 1 appears and mission 2 begins
    When the child places Bé Thỏ on the bottom rail and Bé Sẻ on the middle rail
    Then three shadows appear and the puppet, block, and screen word moments open
    And quest stamp 2 appears and mission 3 begins
    When the child slides each puppet to its target detent, named by its own step
    Then the guide names each puppet's target and the matching ghost outline fills gold
    When the child taps the bell
    Then the show plays and the stage word moment opens
    And Cô Đèn thanks the child, the Shadow Maker badge appears, and the third star is awarded
    And the replay prompt appears

  Scenario: UC-SHADOW-02 — Resume from the picture recap
    Given a saved run that stopped at the start of mission 2 with stamp 1
    When the game opens
    Then a three-picture recap with stamps and a guide line appears
    When the child taps continue
    Then the saved beat, lamp position, placements, and detents are restored
    And the recap pictures are hidden with the recap gate

  Scenario: UC-SHADOW-03 — Wrong-rail drop
    Given a puppet is being dragged
    When the child releases it over a rail that is not its home rail
    Then the puppet wobbles and returns to the rack
    And the guide re-prompts the correct rail
    And no progress is lost

  Scenario: UC-SHADOW-04 — Wrong depth detent
    Given a puppet is on its home rail
    When the child slides it to a detent that is not the mission target
    Then the puppet snaps to that detent and its shadow shows the matching size
    And the size-match goal stays active with no error state
    When a puppet that had matched is later moved off its target
    Then that puppet's size step reopens
    And the bell prompt waits until every outline is gold again

  Scenario: UC-SHADOW-05 — Premature bell
    Given the three target sizes are not all matched
    When the child taps the bell
    Then the bell wobbles and the show does not start
    And the size-match requirement stays active
    And Cô Đèn names the puppet that still needs its size and the direction

  Scenario: UC-SHADOW-06 — Idle escalation
    Given the child is idle for about 6 seconds
    Then the guide repeats a shorter line and pulses the target
    When the child stays idle past about 12 seconds
    Then the guide demonstrates the step with a ghost hand
    And a non-critical step auto-advances with a cheer after the demonstration
    And a critical step (lamp, first shadow, first size match, bell) waits indefinitely

  Scenario: UC-SHADOW-07 — Replay after the show
    Given the show has finished and the Shadow Maker badge is earned
    When the child chooses replay
    Then the run restarts at mission 1 with missionsDone and placements cleared
    And the badge and the three stars remain

  Scenario: UC-SHADOW-08 — Parent reset and the backup boundary
    Given the story save exists with the Shadow Maker badge
    When the parent resets progress in the parent area
    Then the game's stars are cleared
    And the story save and badge remain
    And a JSON backup restores stars and words but not the game state

  Scenario: UC-SHADOW-09 — Shadow size follows distance from the lamp
    Given the lamp is on the stand and a puppet is on its home rail
    When the child slides the puppet from the near-screen detent toward the lamp
    Then the shadow on the screen grows at each nearer detent
    And the near-lamp detent gives the biggest shadow and the near-screen detent the smallest

  Scenario: UC-SHADOW-10 — Story shell without reading
    Given the game is open
    Then Cô Đèn's portrait and pictogram bubble show the problem
    And every line is spoken through the guide, with no rendered game text
    When the line ends
    Then the card hides
    When the child taps the quest strip
    Then the current goal is spoken again
    And the stamps show the completed missions

  Scenario: UC-SHADOW-11 — Reduced motion
    Given the device asks for reduced motion
    When the child plays the three missions
    Then the lantern flicker, shadow sway, and celebration sparkles are off
    And short fades remain and the shadow still scales as a puppet moves

  Scenario: UC-SHADOW-12 — Voice-only narration
    Given the slice ships no audio files
    When a dialogue line plays
    Then the voice comes from the platform guide only
    And the game starts no Web Audio source

  Scenario: UC-SHADOW-13 — Touch targets in landscape
    Given the game is open at the 1024×768 landscape reference
    Then the lamp, stand, puppets, rack slots, detents, bell, quest strip, and recap continue are each at least 96 CSS px
    And portrait orientation letterboxes and is not a supported play orientation

  Scenario: UC-SHADOW-14 — Save guards
    Given a stored story save
    When the stored version is newer than the running game
    Then the run continues without saving, logs in development, and leaves the stored value intact
    When the stored value is corrupt
    Then the game starts a fresh run and overwrites the value on the next save
    When a save write fails
    Then the failure is logged in development and play continues

  Scenario: UC-SHADOW-15 — Grabbing a prop anywhere on its picture
    Given a lamp or puppet is at rest
    When the child presses the edge of its visible picture
    Then the prop starts dragging without a press on its centre
    And releasing it on its home rail commits it

  Scenario: UC-SHADOW-16 — Recap pictures only while the gate is open
    Given a fresh run
    Then no recap picture is drawn on the audience screen
    When a saved run opens the resume recap
    Then the three pictures and their stamps are visible
    When the child taps continue
    Then the pictures are hidden with the gate

  Scenario: UC-SHADOW-17 — Target silhouettes above the live shadows
    Given mission 3 is active and the live shadows cover the paper
    Then the three ghost targets stay readable above the shadows
    When a puppet reaches its target detent
    Then its outline fills gold above its shadow
    When the show starts
    Then the ghost targets leave with the mission

  Scenario: UC-SHADOW-18 — Per-puppet size guidance and repair
    Given mission 3 is active
    When the child reaches a size step
    Then the guide names that puppet, its size, and the direction
    When a matched puppet is moved off its target
    Then its size step reopens before the bell
    When the child taps the bell too soon
    Then Cô Đèn names the first unmatched puppet and its direction
    When every outline is gold and the child taps the bell
    Then the show starts
```