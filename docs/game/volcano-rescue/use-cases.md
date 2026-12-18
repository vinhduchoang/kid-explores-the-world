# Volcano Rescue — The Village Below — Use Cases (Gherkin)

Game rules: [business-rules.md](business-rules.md). Design: [design.md](design.md). Platform rules: [platform business rules](../../features/science-pups-platform/business-rules.md). Each scenario carries its `UC-RESCUE-*` ID, and the [test cases](test-cases.md) trace to these scenarios.

## Playing Volcano Rescue

```gherkin
Feature: Volcano Rescue — The Village Below

  Scenario: UC-RESCUE-01 — Fresh run through three chapters
    Given the village festival is open with no saved run
    When the child walks through Làng Núi and talks to Ông Tám
    Then the mountain rumbles, a crack opens, and the lava flow appears with the lava word moment
    When the child guides the deer and rabbit across the fallen log
    Then the animals reach the village, quest stamp 1 appears, and the first star is awarded
    When the child rides the cart to the repair station
    Then chapter 2 begins at its checkpoint save
    When the child collects the wheels, hose, and tank, finds Bác Thợ Máy's wrench for the pump, and drags the four parts onto the blueprint
    Then each matching part snaps, a wrong part wobbles back with no state change, and the hose, pump, and wheel word moments open at their actions
    When the child connects the hose to the water tower, fills the tank, and tests the pump
    Then the truck is ready and the truck drive begins
    When the child reaches the lava front, aims, holds the spray, and refills the empty tank with five pump taps for three rounds
    Then the lava darkens and steams on every round, and the flow stops after the third round
    And the celebration plays, the Village Hero badge and mountain-flower sticker appear, and the third star is awarded
    And the replay prompt appears

  Scenario: UC-RESCUE-02 — Resume from the picture recap
    Given a saved run that stopped at the start of chapter 2 with stamp 1
    When the game opens
    Then a three-picture recap with stamps and a guide line appears
    When the child taps continue
    Then the saved chapter, beat, zone, collected and placed parts, hose and tank state, and spray-round state are restored
    And the recap pictures are hidden with the recap gate

  Scenario: UC-RESCUE-03 — Replay after the celebration
    Given the celebration has finished and the Village Hero badge is earned
    When the child chooses replay
    Then the run restarts at chapter 1 with the run state cleared
    And the badge, the mountain-flower sticker, and the three stars remain
    And a full replay awards at most one star per chapter within the cap of three

  Scenario: UC-RESCUE-04 — Wrong-part drop
    Given a truck part is being dragged from the tool belt
    When the child releases it over a blueprint slot that is not its own
    Then the part wobbles and returns to the ground
    And the guide re-prompts the matching slot
    And the collected parts and the assembly progress do not change

  Scenario: UC-RESCUE-05 — Pump boundary
    Given the tank is empty at the lava front
    When the child taps the hand pump four times
    Then the tank stays empty and the refill step remains active
    When the child taps a fifth time
    Then the tank is full and the spray step reopens
    When the child taps a sixth time
    Then the tank stays full with no overflow and no reset

  Scenario: UC-RESCUE-06 — Celebration gating
    Given the first or second spray round has just finished
    When the child stops spraying
    Then the Big Fix continues with the next refill-and-spray round
    And the celebration, the badge, the sticker, and the third star stay closed
    When the third round finishes and the flow stops
    Then the rock barrier appears and the celebration opens

  Scenario: UC-RESCUE-07 — Idle escalation
    Given the child is idle for about 6 seconds
    Then the guide repeats a shorter line and pulses the target
    When the child stays idle past about 12 seconds
    Then the guide demonstrates the step with a ghost hand
    And a non-critical step auto-advances with a cheer after the demonstration
    And a critical step stays available until the child acts

  Scenario: UC-RESCUE-08 — Zone travel beats
    Given chapter 1 is complete
    When the child joins the cart ride
    Then the repair-station zone phases in and chapter 2 begins at its checkpoint
    When the truck is assembled and the pump test passes
    Then the truck drive plays, the lava-front zone phases in, and chapter 3 begins at its checkpoint

  Scenario: UC-RESCUE-09 — Movement, fall, and auto-jump
    Given the child is walking through a zone
    When the child holds a move pad or taps a ground destination
    Then An walks without an analog dead zone and stops on release
    When the character reaches a ledge
    Then the character auto-jumps without a jump command
    When the character falls
    Then the character bounces back to the last safe spot with a cheer and no state loss

  Scenario: UC-RESCUE-10 — Six word moments
    Given a fresh run
    When the lava first appears, the hose connects, the pump completes its first cycle, the truck rolls out, the first spray steam rises, and the lava first darkens
    Then the lava, hose, pump, wheel, steam, and cool word cards open at those moments
    And each completed card records one found exposure in the Word Garden

  Scenario: UC-RESCUE-11 — Save guards
    Given a stored story save
    When the stored version is newer than the running game
    Then the run continues without saving, logs in development, and leaves the stored value intact
    When the stored value is corrupt
    Then the game starts a fresh run and overwrites the value on the next save
    When a save write fails
    Then the failure is logged in development and play continues

  Scenario: UC-RESCUE-12 — Reduced motion
    Given the device asks for reduced motion
    When the child plays the three chapters
    Then the rumble becomes a still glow and the steam becomes a soft fade
    And no camera shake plays during a guide cue
    And the lava still darkens functionally on every round

  Scenario: UC-RESCUE-13 — Story without reading
    Given the game is open
    Then every line is spoken through the platform guide with display and mother text
    And the game renders no text nodes of its own
    And NPC portraits and pictogram bubbles show the want
    When the child taps the replay bubble
    Then the current line plays again
    When the child taps the quest scroll
    Then the current goal is spoken again

  Scenario: UC-RESCUE-14 — Science trigger and causal spray
    Given the story reaches the eruption
    Then the narration says the blast woke the mountain and trapped gas pushed the lava up
    And no line says the dynamite made the volcano erupt
    When the child sprays the lava front
    Then water absorbs heat, the surface darkens and crusts, and steam rises
    And the flow stops only after the third round

  Scenario: UC-RESCUE-15 — Touch targets in landscape
    Given the game is open at the 1024×768 landscape reference
    Then the move pads are 140, the context button 120, and the hand pump 120 design units
    And the tool-card art is 112 design units inside 120-unit belt slots, so every touchable rect is at least 120 design units
    And every touchable target resolves to at least 96 CSS px at the reference
    And portrait orientation letterboxes and is not a supported play orientation

  Scenario: UC-RESCUE-16 — Parent reset and backup boundary
    Given the story save exists with the Village Hero badge and the mountain-flower sticker
    When the parent resets progress in the parent area
    Then the game's stars are cleared
    And the story save, badge, and sticker remain
    And a JSON backup restores stars and words but not the game state

  Scenario: UC-RESCUE-17 — Station discovery and launch
    Given the game folder ships a valid manifest and mount function
    When the clubhouse loads with the game enabled
    Then the Volcano Rescue station appears with Pip as its host
    And launching the station mounts the game without a shell, registry, or other-game edit

  Scenario: UC-RESCUE-18 — The lava waits at the safe line
    Given the child stops playing at the lava front
    When an arbitrarily long idle passes
    Then the lava stays at the fixed safe line and never reaches the village
    And the spray still auto-aims at the lava front when the child returns
    And no timer, penalty, or failure state appears

  Scenario: UC-RESCUE-19 — Offline and no-audio conformance
    Given the installed app is offline
    When the child plays the three chapters
    Then the game makes no network call and ships no audio file
    And the three zone motifs are synthesized with Web Audio
    And a failing audio context is logged in development while play continues

  Scenario: UC-RESCUE-20 — Documentation traceability
    Given the game documentation folder
    Then the design, business-rules, use-cases, and test-cases artifacts exist
    And every test-case row names an in-folder business rule and use case
    And every automated row names the suite that asserts its outcome
    And no durable artifact references a working-task path

  Scenario: UC-RESCUE-21 — Platform conformance for the fourth game
    Given Volcano Rescue is the fourth shipped game
    When the platform audits run
    Then the documented-game slugs, architecture-boundary folders, content-lint surface, build-output game set, play-surface audit, lexicon counts, story seed, and game-ID literals include the game
    And registry fixture discovery yields exactly four shipped games with zero quarantined
    And the hub's even station row is the accepted layout for four enabled games
    And every new asset has a provenance entry with a retained source and a refreshed checksum

  Scenario: UC-RESCUE-22 — Deterministic motion and repeatable play
    Given the child plays a chapter
    Then every authored path, offset, and duration comes from a fixed table
    And game code chooses no random source
    And effects draw from pre-created pools so a replay repeats the same motion

  Scenario: UC-RESCUE-23 — The stage matches the committed beat
    Given the story is at a committed beat in any zone
    Then only the props, bench, and HUD that beat needs are on stage
    And the village cart waits on the foreground road, below the rooftops
    And An's and Pip's feet rest on the backdrop ground line
    And the Big Fix reticle sits on the lava's leading edge, and the jet appears only while spraying
    And aim, spray, and pump input do nothing while another zone is on stage

  Scenario: UC-RESCUE-24 — The dialogue card lives for its line
    Given a line is being spoken
    Then the portrait and pictogram bubble show that line
    When the line ends
    Then the card fades out
    When a newer line starts before an older line ends
    Then the older line never hides the newer line's card
    When the child taps the replay bubble
    Then the card shows the line again
```
