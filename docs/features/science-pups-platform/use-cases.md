# Science Pups — Use Cases (Gherkin)

Platform business rules: [`business-rules.md`](business-rules.md). Game-specific use cases: [Volcano Lab](../../game/volcano/use-cases.md), [Teach Cog](../../game/teach-cog/use-cases.md).

## Extension lifecycle

```gherkin
Feature: Extension lifecycle

  Scenario: A valid mini-game appears in the clubhouse
    Given a mini-game manifest is valid and the game is enabled
    When the kid opens the clubhouse
    Then a glowing station for that game appears

  Scenario: A disabled mini-game is hidden without data loss
    Given the kid has earned two stars in a mini-game
    And the parent disables that game
    When the kid opens the clubhouse
    Then no station for that game is shown
    And the other enabled games remain fully playable
    When the parent re-enables the game
    Then the two previously earned stars are still present

  Scenario: A broken extension cannot take down the platform
    Given a game whose mount throws an error
    When the kid taps its station
    Then a friendly "this game is napping" screen is shown
    And the home button returns to the clubhouse
    And all other stations remain playable
```

## Guide assistance

```gherkin
Feature: Guide assistance

  Scenario: Kid follows a prompt
    Given Lumi is introducing a step
    When the kid performs the highlighted action within 6 seconds
    Then the step completes
    And Lumi celebrates

  Scenario: Kid hesitates
    Given the kid does not act for 6 seconds
    Then Lumi repeats a shorter instruction
    And the target pulses
    Given the kid still does not act for 12 seconds
    Then a ghost hand demonstrates the gesture
    Given the gesture is still not performed
    And the step is not critical
    Then the step auto-advances with a cheer
```

## Word learning

```gherkin
Feature: Word learning

  Scenario: Completing a word moment
    Given a word card is shown with a picture and both language words
    When the kid taps the card
    Then both language pronunciations play
    When the kid finds the word among 3 choices
    Then the card is added to the Word Garden
    And the word bank records a "found" exposure

  Scenario: Word reinforcement across games
    Given a word was collected in one game
    When a later game references the same word ID
    Then the same card and pronunciations are reused
    And a new exposure event is recorded
```

## Language rendering and speech

```gherkin
Feature: Bilingual rendering

  Scenario: Every screen pairs the two languages
    Given the display language is English and the mother language is Vietnamese
    Then every label, bubble, and settings row shows English large
    And Vietnamese directly beneath in smaller text
    And the same rule applies to kid screens and the parent area

  Scenario: Helper-mode narration
    Given helper mode is active
    When Lumi introduces a target
    Then Lumi speaks a Vietnamese sentence containing the display-language form of a key word
    When the kid taps the speech bubble
    Then Lumi replays the full English sentence

  Scenario: Mother-language voice is unavailable
    Given the device has no Vietnamese voice installed
    When the app starts
    Then both language texts remain visible
    And the Language tab shows one warning line
```

## Parent area

```gherkin
Feature: Parent gate

  Scenario: Parent opens settings
    Given the parent holds the gear for 3 seconds
    And enters the correct 4-digit PIN
    Then the parent area opens

  Scenario: Kid cannot open settings
    Given the kid taps the gear
    When the press lasts less than 3 seconds
    Then nothing happens
    When the kid presses for 3 seconds but the PIN is wrong
    Then the parent area stays closed
    And the kid remains in the clubhouse

  Scenario: Parent gate cannot be bypassed by navigation
    Given the parent area has not been unlocked in this session
    When the app is reloaded or opened at any URL
    Then the app starts at the splash screen
    And the parent area stays closed
    When the kid presses browser back
    Then the parent area stays closed
```

## Persistence and offline

```gherkin
Feature: Persistence and offline play

  Scenario: Stars survive a reload
    Given the kid earns a star in a mini-game
    When the app is reloaded
    Then the star is still shown for that game

  Scenario: Offline launch after install
    Given the PWA has been installed and loaded once online
    When the tablet is offline
    Then the app launches
    And all enabled games are playable

  Scenario: Storage unavailable
    Given IndexedDB cannot be opened
    Then the app runs with in-memory state
    And the parent area shows a storage warning
```

## Installation

```gherkin
Feature: Installing the app

  Scenario: Parent installs on an Android tablet
    Given the production app is open in Chrome on the Android tablet
    When the parent taps the install prompt or Menu → Add to Home screen
    Then the app is added to the home screen
    And it launches standalone from the home screen
    And it works offline after the first load

  Scenario: Parent installs on an iPad
    Given the production app is open in Safari on the iPad, not an in-app browser
    When the parent taps Share → Add to Home Screen → Add
    Then the app is added to the home screen
    And it launches standalone from the home screen
```

## Updates

```gherkin
Feature: Applying an update

  Scenario: Parent applies an available update
    Given a newer version has been deployed
    When the parent opens the parent area and confirms the update
    Then the app reloads into the newer version
    And the parent area shows the new version, git SHA, and build time

  Scenario: Update waits during play
    Given the kid is playing a mini-game
    When a newer version becomes available
    Then no update prompt is shown over the game
    And the update is offered only inside the parent area
    And declining it keeps the current version running
```

## Backup and restore

```gherkin
Feature: Backing up and restoring progress

  Scenario: Parent exports a backup
    Given the parent is in the parent area About tab
    When the parent exports a backup
    Then a JSON file is downloaded with the app version, schema version, settings, and progress
    And the parent area shows the export date

  Scenario: Parent restores progress on a new install
    Given the parent has a JSON backup from a previous version
    When the parent imports it and confirms the overwrite
    Then stars, word bank, enabled games, and settings are restored
    And the parent sets a new PIN
    And a backup from a newer schema is rejected without changing existing data
```

## Release and rollback

```gherkin
Feature: Deploying and rolling back

  Scenario: Maintainer deploys a release
    Given all required checks pass on the release commit
    And the asset provenance test passes with owner sign-off
    When the maintainer deploys the immutable build to production
    Then the post-deploy smoke passes
    And the build stamp matches the release version

  Scenario: Maintainer rolls back a release without a schema change
    Given a production release is faulty
    And no schema change shipped
    When the maintainer rolls the host back to the last known-good version
    Then the production smoke passes
    And installed clients receive the change as a parent-confirmed update

  Scenario: Maintainer handles a rollback after a schema change
    Given a production release is faulty
    And the release changed the storage schema
    When the maintainer considers rolling back
    Then the maintainer forward-fixes or restores from a JSON backup
    And no parent data is deleted
```

## Asset provenance

```gherkin
Feature: Adding an asset with provenance

  Scenario: Contributor adds a new asset
    Given the contributor creates an original SVG or uses an approved Kenney CC0 pack
    When the asset is added with its editable source, license, and provenance entry
    Then the provenance test confirms file set equality, required fields, license allowlist, checksum, and originality
    And the asset appears in the game or hub after review
    And the owner signs off before the next release
```

## Launch games

Game-specific use cases live with each game:

- [Volcano Lab use cases](../../game/volcano/use-cases.md)
- [Teach Cog use cases](../../game/teach-cog/use-cases.md)