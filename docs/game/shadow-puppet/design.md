# Shadow Puppet Festival — Game Design

- Status: Prototype (post-v1 Story Adventure vertical slice, 2026-11-30)
- Verification: automated gate green; owner tested and accepted the built prototype 2026-12-07; child sessions deferred as optional validation
- Game ID: `shadow-puppet`
- Host: Cog the inventor (`hostPup: cog`)
- Platform documentation: [platform design](../../features/science-pups-platform/design.md)

The Shadow Puppet Festival is the first Story Adventure prototype: a three-mission narrative that teaches the shadow-size rule. It ships outside the v1 launch scope and proves the format without a platform Story API.

## Overview

A short three-mission session for a 4-year-old: put the lamp behind the paper screen, bring the three carved puppets into the light, match the three shadow sizes, and ring the bell for "The Moon's Bow". All narration is spoken, every interaction is a drag or a tap, and nothing can fail (platform [BR-7](../../features/science-pups-platform/business-rules.md)).

## Goal → Story → Mission

### Goal — the science promise

The child can show that a shadow forms when an object blocks light, and that a puppet closer to the lamp casts a bigger shadow on the screen, and can place the lamp, the three puppets, and the screen to make a shadow play.

### Story — why the goal matters

Cô Đèn's tiny shadow theater opens on the night of the Lantern Festival. She carved three new puppets for "The Moon's Bow", but the stage lamp was moved to light the front of the stage and left on the floor: the puppets dance and the paper screen stays blank. The theater was her grandmother's, and she wants Mr. Moon to bow again. She asks the child for help.

### Mission chain

| Mission | Story reason | Science reason | Commits |
|---------|--------------|----------------|---------|
| 1. The Blank Screen | The show cannot begin without light on the screen | The lamp reaches the screen and an opaque puppet enters the beam; the first shadow appears | Lamp to the stand; Mr. Moon to the top rail; word moments `light` and `shadow`; first star |
| 2. The Puppet Rack | Cô Đèn's other two puppets are still waiting in the rack | Two more opaque objects block the beam; three shadows land at three rail heights | Bé Thỏ to the bottom rail; Bé Sẻ to the middle rail; word moments `puppet`, `block`, and `screen`; second star |
| 3. The Moon's Bow | The show needs its final arrangement: Mr. Moon big, Bé Sẻ medium, Bé Thỏ small | Each puppet's distance from the lamp changes how much of the beam it blocks, so its shadow changes size | Three detent matches, each with its own puppet/size/direction prompt; the bell; the show; word moment `stage`; badge and third star |

### Chain check

- Remove the science and the story collapses: the blank screen is exactly the blocked-light problem.
- Each mission follows from the story: the theater first needs light, then all its puppets, then the final composition.
- Each mission teaches a piece: light reaching the screen, an object blocking it, and distance changing the shadow size.
- The Big Fix requires the whole goal: the child sets the lamp, all three puppets, and the three sizes before the show.
- The child can retell it: "lamp behind the screen, puppet in the light, closer to the lamp makes a bigger shadow, ring the bell."

## Science model

**Phenomenon:** a shadow — the dark shape on a surface where an opaque object blocks light traveling in a straight line.

**Real causal chain:**

1. The lamp emits light, and light travels in straight lines in every direction.
2. The opaque puppet blocks the rays that would have passed through it; the rays around it keep going.
3. No light reaches the part of the screen behind the puppet, so that region stays dark: the shadow.
4. Because the lamp is point-like, the shadow's edge is sharp and the puppet's silhouette maps onto the screen.
5. Distance sets the size. A puppet nearer the lamp blocks a wider cone of rays, so its shadow on the screen is bigger; a puppet nearer the screen blocks a narrower part of the beam, so its shadow is smaller.

**Sources:**

- Exploratorium, "Outdoor Shadows" — a shadow forms when an object blocks light, and the object must be between the light and the surface: <https://www.exploratorium.edu/snacks/outdoor-shadows>
- Scientific American, "Change the Size of a Shadow!" — moving the object closer to the light makes the shadow bigger: <https://www.scientificamerican.com/article/change-the-size-of-a-shadow/>
- NASA, "Diagram of Umbra and Penumbra" — a light source casts an umbra where the light is fully blocked: <https://www.nasa.gov/image-article/diagram-of-umbra-penumbra/>

**Interaction mapping:**

| Game action | Real cause it models |
|-------------|----------------------|
| Dragging the lamp from the floor to the stand behind the screen | Placing the light source where its straight rays pass the puppet and reach the screen |
| Placing a puppet on its home rail | An opaque object entering the beam and blocking the rays through it |
| Sliding a puppet among its three depth detents | Changing the puppet's distance from the lamp, which changes the cone of rays it blocks and therefore the shadow size |
| The paper screen facing the audience | The surface where the blocked rays leave a dark shape |
| The visible beam | A teaching visualization of light traveling in a straight line |
| The bell and the show | Celebration; not part of the science model |

**Simplifications (deliberate and honest):**

- The lamp is treated as a point source, so every shadow is sharp. A real lamp has area and produces a softer penumbra; the point lamp is the everyday explanation and keeps the size rule readable.
- The beam is drawn as a glowing cone so the child can see where the light goes. Real beams in air are invisible unless they scatter off dust or mist.
- One lamp, one flat puppet per rail, an opaque screen, and no other light. Real rooms have ambient light that lightens shadows.
- Only three depth detents per rail, and the size change between them is exaggerated so a 4-year-old can see it. Real shadow size changes continuously.
- The lantern flicker, shadow sway, and celebration sparkles are decoration; they never gate input or carry the science.
- The lamp is cool and safe, heat is not modeled, and shadows appear at once; at room scale the light's travel time is imperceptible.

**Story trigger vs science model:** The lamp was moved to light the front of the stage and left on the floor. That is a backstage mistake, and it is also the science setup: the rays miss the paper screen, so the puppets' shadows fall on the floor. The story never claims that the lamp "makes" a shadow. The lamp emits light, the puppet blocks it, and the screen receives the dark shape; the misplaced lamp is only the story trigger.

**The size rule, in one sentence:** a puppet nearer the lamp casts a bigger shadow on the screen, and a puppet nearer the screen casts a smaller shadow.

## Word moments

Six shared-lexicon words, distributed 2 / 3 / 1 across the missions. The card opens at the moment of action, and a completed check records a `found` exposure in the Word Garden (platform [BR-13](../../features/science-pups-platform/business-rules.md)).

| Mission | Word ID | Fires when |
|---------|---------|------------|
| 1. The Blank Screen | `light` | The lamp lands on the stand and its beam reaches the screen |
| 1. The Blank Screen | `shadow` | The first shadow appears: lamp on the stand and Mr. Moon on the top rail are both in place (if Mr. Moon was placed first, this fires when the lamp lands) |
| 2. The Puppet Rack | `puppet` | The first puppet leaves the rack |
| 2. The Puppet Rack | `block` | Bé Thỏ the rabbit enters the beam on the bottom rail |
| 2. The Puppet Rack | `screen` | Bé Sẻ the bird's shadow lands on the screen |
| 3. The Moon's Bow | `stage` | The bell starts the show |

Distribution: mission 1 = 2, mission 2 = 3, mission 3 = 1.

## Play layout

1280×720 design surface, landscape-first.

| Region | Design area | Contents |
|--------|-------------|----------|
| Backstage cutaway | x 0–760 | Floor and stand, the point lamp, three rails (top = Mr. Moon, middle = Bé Sẻ, bottom = Bé Thỏ), the puppet rack, the screen seen edge-on, the bell, Cô Đèn's portrait, and the quest strip |
| Audience screen | x 780–1280 | The paper screen face where the shadows land; it glows when the beam reaches it |

- The screen glow and the shadow update together, so the child sees cause and effect within one second.
- Each rail has three depth detents drawn as notches: near-lamp, middle, and near-screen.
- Mission 3 adds ghost outlines on the audience screen; the targets are Mr. Moon at the near-lamp detent (biggest), Bé Sẻ at the middle detent (medium), and Bé Thỏ at the near-screen detent (smallest), and a matching detent fills its outline gold.
- The ghost targets draw above the live shadows, so an oversized wrong shadow cannot hide them; a match fills gold above its shadow. Each size step speaks its own puppet, size, and direction.
- No rendered text anywhere: Cô Đèn's lines are spoken through the guide, and her dialogue card shows a portrait plus a pictogram bubble. The card is visible only while its line is spoken; it hides when the line settles, and a superseded line never hides a newer line's card.
- Portrait orientation letterboxes; portrait is not a supported play orientation (platform [BR-6](../../features/science-pups-platform/business-rules.md)).

## Projection geometry

Straight-line light from the point lamp. The unit tests pin this table and the formula, not the scene:

```text
scale   = (screen.x − lamp.x) / (puppet.x − lamp.x)
screenY = lamp.y + (puppet.y − lamp.y) × scale
```

| Constant | Value |
|----------|-------|
| Lamp | (200, 360) |
| Screen plane | x = 720 |
| Depth detents | x = 360 (near-lamp), 460 (middle), 600 (near-screen) |
| Detent scales | 3.25, 2.0, 1.3 |
| Rail heights | y = 320 (top, Mr. Moon), 360 (middle, Bé Sẻ), 400 (bottom, Bé Thỏ) |
| Screen lanes | Mr. Moon left, Bé Sẻ center, Bé Thỏ right (fixed per-puppet offsets) |

- The shadow's display size is the puppet's art size × the projection scale, so a nearer detent is visibly bigger.
- Every allowed placement projects inside the screen bounds; the shadow rectangle is clamped so it never leaves the paper.
- A puppet at the lamp's own x would divide by zero, so the projection guards that case; the three detents never reach the lamp.
- Each puppet keeps a fixed audience lane (Mr. Moon left, Bé Sẻ centre, Bé Thỏ right): the lanes separate shadow centres, not shadow widths, so a wider near-lamp shadow can overlap its neighbour on the paper.

## Save and resume

The story save is the game's only persisted state, under the platform namespace `game:shadow-puppet:*` (platform [BR-17](../../features/science-pups-platform/business-rules.md)); the relative key is `story`.

```ts
type StorySave = {
  v: 1;
  mission: 1 | 2 | 3;
  beat: string;
  lamp: 'floor' | 'stand';
  placed: { moon?: RailId; bird?: RailId; rabbit?: RailId };
  detents: { moon?: DetentId; bird?: DetentId; rabbit?: DetentId };
  missionsDone: number[];
  badgeEarned: boolean;
  updatedAt: number;
};
```

- **Write points** — after every committed action: the lamp lands, a puppet lands, a detent changes, a mission completes, the badge or a star is earned. One awaited write per commit, never per input tick.
- **Failed write** — logged in development and play continues (project rule `log-before-swallowing`).
- **Newer stored version** — the run continues without saving, logs in development, and leaves the stored value intact.
- **Corrupt value** — the game starts fresh and overwrites the value on the next save.
- **Version coupling** — `manifest.version` and the save `v` both equal `1`; a unit test asserts the equality.
- **Resume** — a three-picture recap with stamps and a guide line, then the saved beat, lamp, placements, and detents are restored. The recap pictures belong to the gate: hidden on a fresh run and after continue, visible only while the gate waits, so they never leak onto the audience screen.
- **Replay** — clears `missionsDone` and the placements, keeps `badgeEarned` and the stars. A full replay after a parent star reset can re-earn stars within the cap of three (platform [BR-20](../../features/science-pups-platform/business-rules.md)).
- **Parent reset** — clears the game's stars only; the story save and badge remain.
- **Backup boundary** — the platform JSON backup excludes `game:*` state. Stars and words persist because they live in `profile:*`; the story save and badge are device-local. Accepted limitation.

## Accessibility and input

- **Targets** — every named target is at least 120 design units, which is ≥96 CSS px at the 1024×768 reference (scale 0.8): lamp 160, stand 180, puppets 140, rack slots 160, detents 120, bell 160, quest strip 120, recap continue 160. Every draggable prop's grab area covers its whole rendered picture, not only its centre, so a press anywhere on the visible lamp or puppet starts the drag.
- **No fail** — a wrong rail wobbles and returns the puppet with a guide re-prompt; a wrong detent is allowed and simply shows its own shadow size; a matched puppet moved off its target reopens that puppet's size step; a premature bell wobbles and names the first unmatched puppet and its direction; no timer; critical steps wait indefinitely and non-critical steps auto-advance after the ghost-hand demo (platform [BR-7](../../features/science-pups-platform/business-rules.md)).
- **Reduced motion** — the OS preference is read once per mount. It disables lantern flicker, shadow sway, and celebration sparkles; short fades remain, and the functional shadow scaling always animates.
- **No audio** — the slice ships no audio files and uses no Web Audio; narration is the platform voice only.

## Assets

- 14 game SVGs: `icon.svg`, `stage-backdrop.svg`, `screen-side.svg`, `screen-face.svg`, `lamp.svg`, `puppet-moon.svg`, `puppet-bird.svg`, `puppet-rabbit.svg`, `puppet-rack.svg`, `co-den-worried.svg`, `co-den-happy.svg`, `lantern.svg`, `bell.svg`, `badge-shadow-maker.svg`.
- 6 word-card SVGs: `shadow.svg`, `light.svg`, `puppet.svg`, `screen.svg`, `block.svg`, `stage.svg`.
- In-house original SVG only; no audio files; no AI-generated shipped asset (platform [BR-9](../../features/science-pups-platform/business-rules.md)). Provenance and licensing: [asset-provenance.md](../../features/science-pups-platform/asset-provenance.md).

## Playtest record

Status: **Owner-accepted on 2026-12-07; child sessions deferred.** The automated full gate is green and the owner tested the built prototype, reported it "good now," and accepted it. The D16 child-playtest gate is waived by the owner; Sessions 1 and 2 remain optional validation, not a blocker. No child signal is recorded as passed: the tables below stay unobserved unless the sessions run, and no value or quote may be invented.

**Prepared kit:** the green full-gate build from the final verification step (typecheck, lint, unit/integration/static audits, production build, E2E build, and the E2E suite all passing), the owner's functional self-test of 2026-12-01, the owner's acceptance of 2026-12-07, the script below, and the printable observation template below for paper notes.

### Owner review — 2026-12-01

The owner's review of the built prototype reported two defects: drag/tap touch points did not line up with the objects, and the final stage drew stray pictures over the audience screen while the bell refused a composition the child had made. Both traced to code — the custom hit areas were anchored as if Phaser's hit space were origin-centred, the resume recap's pictures were never hidden with its gate, the mission-3 ghost targets drew under the live shadows, and the mission-3 sequencer checked each puppet once with one generic prompt. The fixes and their traced tests are listed as TC-SHADOW-39 through TC-SHADOW-45 and TC-SHADOW-57. This is a code review, not a child session: the sessions below stay pending, and no score, quote, or success signal is recorded from it.

### Owner functional self-test — 2026-12-01

The owner played the built prototype after the fixes above and reported it "good now." This verifies that the game is functionally playable and that the reported pointer/tap and final-stage defects are resolved. It is the evidence for the owner's acceptance decision below. It does not score the five child success signals; Sessions 1 and 2 remain optional validation.

### Session 1 — device (deferred — optional validation)

Tablet in landscape, sound on, a Vietnamese voice installed, offline. The parent opens the clubhouse and hands over the tablet; the observer does not point.

| Field | What the observer records | Observed |
|-------|---------------------------|----------|
| Time to first action | seconds from hand-over to the child's first touch | Not run — deferred |
| Help events | count, what prompted each, and guide escalations per mission | Not run — deferred |
| Mission times | minutes for mission 1 / mission 2 / mission 3 | Not run — deferred |
| Word cards skipped | which of the six cards the child dismissed without the check | Not run — deferred |
| Dialogue card read (TC-SHADOW-56) | do the portrait and pictogram bubble show the problem without reading, and does the pose and picture match the spoken line? | Not run — deferred |
| Ghost and gold legibility (TC-SHADOW-57) | in mission 3, do the three ghost targets stay readable over the live shadows, including under a near-lamp shadow, and does a matched target read gold? | Not run — deferred |
| Affect | distress / boredom / delight, with the moment it changed | Not run — deferred |
| Replay request | yes or no, and the words used | Not run — deferred |
| Retell | which of lamp / puppet / screen / block / size the child named | Not run — deferred |

### Session 2 — real world (deferred — optional validation)

A real lamp or phone flashlight, a paper screen or wall, and a toy. Ask the child to make a shadow and to make it bigger; the observer does not demonstrate.

| Field | What the observer records | Observed |
|-------|---------------------------|----------|
| Object placement | does the toy go between the light and the surface? | Not run — deferred |
| Size change | does the child move the toy closer to the light to make the shadow bigger? | Not run — deferred |

### Success signals — 4 of 5 authorizes #1 Volcano Rescue

| # | Success signal | Target | Scored in | Observed |
|---|----------------|--------|-----------|----------|
| 1 | Completes unaided | ≤12 min | Session 1 | Not recorded — deferred |
| 2 | Retells the chain | at least two of lamp / puppet / screen / block / size | Session 1 | Not recorded — deferred |
| 3 | Wants more | asks to replay or shows a real shadow | Session 1 (replay), Session 2 (real shadow) | Not recorded — deferred |
| 4 | Uses target words | at least three of shadow / light / puppet / screen / block / stage | Session 1 | Not recorded — deferred |
| 5 | Affect | no distress or boredom; ≤2 escalations per mission | Session 1 | Not recorded — deferred |

### Decision (D16) — owner-accepted

| Score | Decision |
|-------|----------|
| 4 or 5 of 5 | Proceed to #1 Volcano Rescue. |
| 3 of 5 | Iterate the weak area and re-test. |
| Fewer than 3 | Revise the format or interaction before building more games. |

Decision: **owner-accepted on 2026-12-07.** The owner tested the built prototype and accepted it as good, waiving the two child sessions as a gate and authorizing M2, #1 Volcano Rescue. The score table above remains the definition used if the sessions are ever run; no score is claimed. Sessions 1 and 2 remain optional validation.

### Front-on fallback (D6) — not triggered

The approved fallback is a game-local front-on stage view with the same projection rules. It applies only if the split cutaway + audience view does not read. The owner's acceptance test did not report a split-view failure, so the shipped split view stands and no fallback code was applied. If the split view fails to read in a later optional session, the fallback is the next change (game-local view logic only), followed by `npm run lint`, `npm test`, and the kid spec.

### Star and save semantics confirmed against the built app

The TC-SHADOW-53 parent-reset observation remains optional manual validation; the owner accepted the build on 2026-12-07. The two boundaries the game promises were checked on 2026-12-01 against the built app's code paths and automated checks (not a manual device run):

- **Parent reset clears the game's stars only** — the platform `resetStars` mutation writes the `profile:*` `stars` key and nothing else (`src/platform/storage/profileMutations.ts:153-158`), so the `story` save and the Shadow Maker badge under `game:shadow-puppet:*` remain. `src/platform/storage/profileStore.test.ts` ("resets stars without losing word history over IndexedDB") passes against the IndexedDB-backed store.
- **Platform JSON backup excludes game state** — the backup document carries settings and profile only (`src/platform/storage/backup.ts:32-41`); `src/platform/storage/backup.test.ts` asserts the exported document contains no `game:` state. `src/games/shadow-puppet/docsReflection.test.ts` pins the promise in these docs.

Observed check run: `npx vitest run src/games/shadow-puppet/docsReflection.test.ts src/platform/storage/backup.test.ts src/platform/storage/profileStore.test.ts src/platform/content/assetProvenance.test.ts` → 4 files, 45 tests passed.

## Related documentation

- [Business rules](business-rules.md)
- [Use cases](use-cases.md)
- [Test cases](test-cases.md)
- [Catalogue entry #71](../../features/game-ideas/ideas/08-light-sound-and-forces.md)
- [Platform design](../../features/science-pups-platform/design.md)
- [Platform business rules](../../features/science-pups-platform/business-rules.md)