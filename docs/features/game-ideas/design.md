# Science Pups — Story Adventure Game Catalogue

- Status: Research draft, 2026-11-29
- Scope: 100 story-driven mini-game concepts for the Science Pups platform, plus the design model that connects them
- Audience: the product owner, the parent-designer, and future implementation agents
- Related: [Platform design](../science-pups-platform/design.md) · [Business rules](../science-pups-platform/business-rules.md) · [Volcano Lab](../../game/volcano/design.md) · [Teach Cog](../../game/teach-cog/design.md)
- Note: this is a product-research catalogue, not a shipping feature. It deliberately does not define business rules, use cases, or test cases. When an idea is selected for production, it gets its own `docs/game/<slug>/` folder with the four required game artifacts.
- **At a glance:** 100 ideas across 10 science worlds; 37 are 10–15 minute Tier 3 Expeditions and 63 are 5–8 minute Tier 2 Field Trips. Every entry follows the Goal → Story → Mission chain (§5.10). The full index is [`idea-index.md`](idea-index.md).

## 1. Why this catalogue exists

Volcano Lab and Teach Cog are good interactive diagrams. Each one takes a real phenomenon, reduces it to one causal chain, and lets a 4-year-old cause the chain with a single gesture. That is why they teach so cleanly.

They are not yet stories. A child holds a pump, watches an eruption, and cools lava; there is no village, no friend, no reason the eruption matters, and no memory of a place afterwards. Teach Cog sorts toys, but there is no workshop, no customer, and no reason to care which bin wins.

The next step is not "more buttons". It is **narrative causality**: a place worth exploring, a person who needs help, a sequence of actions that makes sense, a visible climax, and an ending the child wants to tell someone about. The 100 ideas in this catalogue are exercises in that direction. They keep every platform constraint — pre-reading, no fail states, no timers, 96 px targets, local-only, original IP — and add the thing the launch games lack: a story the child is inside of.

The working thesis:

> A 4-year-old can handle a 10–15 minute adventure if the adventure is made of visible, voiced, reversible steps. Complexity should come from the number of meaningful causal links and the planning between them, not from harder controls, punishment, or reading.

This document is the research synthesis and the design model. The 100 ideas live in ten world files under [`ideas/`](ideas/), indexed in [`idea-index.md`](idea-index.md). The full reference blueprint for the volcano story in the product brief is in §6.

## 2. Method and confidence

The catalogue was built from four inputs:

1. **The existing product.** The platform design, business rules, Volcano Lab, and Teach Cog were read in full. The science-authenticity rule (BR-25), the no-fail rule (BR-7), the pre-reader rule (BR-6), the word-moment rule (BR-13), and the original-IP rule (BR-9) are treated as hard constraints, not preferences.
2. **A structural study of MapleStory.** The useful parts are not the combat or the grind. They are the 2D side-scrolling towns and hunting grounds, the NPC quest chain, the collection-and-return loop, the job-advancement fantasy, the staged party quest, the jump quest, portals, and the feeling of a world larger than the screen. Sources are in §12.
3. **Age-4 learning and interaction research.** The strongest fit is concrete, repeated, cause-and-effect play with adult-scaffolded language; NN/g recommends 2 cm × 2 cm touch targets for young children, and the platform's 96 px rule is intentionally larger. Sources are in §12.
4. **A ten-world science taxonomy.** The 100 ideas are grouped by physical science, life science, earth/space science, health, and engineering, with ten ideas per world. Each entry states a **Goal** (the learning promise), then a **Story** (the reason the goal matters), then three **Missions** (the playable chapters); it also names the phenomenon, causal chain, player action, source, and simplifications.

Confidence and limits:

- The 100 ideas are **concepts, not implementation specifications**. Each entry is sized to decide whether it is worth a design doc, not to replace one.
- Science sources are named per entry. URLs are included where they were verified during this research; the eventual game design doc must re-verify and cite the exact source it relies on (BR-25).
- Difficulty and duration are relative estimates, not measured playtests. The first three prototypes must be tested with the child before the slate is locked.
- The catalogue deliberately includes more ideas than the product should build. It is a menu for choosing a slate, not a backlog promise. §10 records the scope risk.

## 3. Diagnosis: why the launch games feel too simple

| Game | What it does well | What it lacks |
|------|-------------------|---------------|
| **Volcano Lab** | A clean gas-pressure model; one gesture causes one honest chain; immediate visual feedback; three words tied to the action | No place, no person, no stake; one scene; no planning or sequence; no reason to replay beyond repeating the same demonstration |
| **Teach Cog** | A clear "machines learn from examples" lesson; a different input style from Volcano Lab; a cute wrong guess | No workshop, customer, or story; one interaction loop; no world or memory; the lesson is stated more than lived |

Both games share the same gap: **the science is present, but the situation is not**. The child causes a phenomenon, but does not inhabit a problem.

Teach Cog's natural story upgrade is a Tier 2 version of its own lesson: Cog's toy sorter guesses wrong, the child teaches it with three examples, and it helps sort a festival delivery. The catalogue's closest expressions are #87 (The Recycling Robot) and #98 (The Robot Who Lost Its Way); a future revision can promote either into a direct Teach Cog story.

There are four missing feelings, and they map directly to what MapleStory gives its players:

1. **A world bigger than the screen.** The child can see a path, a door, a hill, or a light that suggests somewhere else to go.
2. **Someone needs you.** An NPC has a name, a face, a want, and a reason to thank the child specifically.
3. **You are becoming someone.** The child earns a badge, a tool, or a title that changes how the world treats them.
4. **The party.** A companion, a village, or a group celebration makes the effort feel shared.

Adding these does not require making the game harder. It requires making the game **consequential**. The volcano example in the user's brief is powerful because every action has a human reason: find the truck because the village is in danger; connect the hose because the tank needs water; pump by hand because the water runs out; spray because the lava is advancing. The science is the same kind of cause-and-effect as Volcano Lab, but it is embedded in a sequence a child can retell.

### What "more complex" should mean

For this product, complexity is **not**:

- more simultaneous buttons or a virtual joystick with a dead zone;
- faster reactions, timers, enemies, or damage;
- reading quest text or managing an inventory;
- longer play sessions with no save points.

Complexity **is**:

- a three-chapter plan the child can hold in mind ("rescue, repair, spray");
- two or three linked causal chains, each visible;
- a tool with more than one use (the hose fills, sprays, and cools);
- a place with zones, doors, and a return path;
- one optional discovery that rewards curiosity;
- a story with a beginning, a turn, and a specific ending.

A 4-year-old can do this if every step is voiced, pictured, and reversible. The design model in §5 is built around that claim.

## 4. What MapleStory actually does

### 4.1 The loop

MapleStory is a 2D side-scrolling MMORPG. The player moves between towns, dungeons, and regional maps; talks to NPCs; accepts quests; travels to a hunting ground; collects drops and experience; returns; levels up; advances a job; and unlocks new maps and skills. Party quests add staged, cooperative instances with roles, puzzles, and a boss. Jump quests are precision-platforming side content with ropes, ladders, portals, and hazards.

The important structure is a **loop of place → person → task → travel → collection → return → growth → new place**. The combat is the filling; the loop is the game.

### 4.2 The four feelings MapleStory produces

- **Exploration.** Every town has exits, every map has a shape, and the world is visibly larger than the current screen.
- **Questing.** An NPC with a portrait and a problem gives the player a reason to leave town.
- **Growth.** Experience, levels, skills, and job advancement make the player's identity change over time.
- **Shared adventure.** Party quests turn strangers into a group with roles and a story they retell.

The launch games have the science but none of these four. The Story Adventure model is an attempt to deliver all four without combat, reading, or fail states.

### 4.3 What to borrow

| MapleStory element | Science Pups adaptation |
|--------------------|--------------------------|
| 2D side-scrolling towns and maps | Three side-scrolling zones per Tier 3 story, connected by doors/portals; each zone has a distinct silhouette and map song |
| NPC quest chain | A named NPC with a portrait, a voiced problem, and a three-picture quest scroll |
| Collection and drops | A three-item collection trail; items auto-collect and appear in the tool belt with a satisfying pop |
| Job advancement | A science badge at the end of a story (Village Hero, Water Keeper, Reef Guardian) that appears in the clubhouse |
| Party quest staging | Three chapters with a clear role for the pup companion and a Big Fix climax |
| Jump quest | Optional, short, broad-platform jump spots with a safety net; never required |
| Portals and travel | A door, cart, boat, or slide between zones; the transition is a story beat, not a loading screen |
| Map music | A short Web Audio motif per zone that changes with the story beat |
| Hidden collectibles | One hidden sticker per story for curiosity, never for completion |
| Town hub | The clubhouse remains the hub; a future World Album shows the places the child has helped |

### 4.4 What to adapt or reject

| MapleStory element | Why it does not fit a 4-year-old | Science Pups replacement |
|--------------------|----------------------------------|--------------------------|
| Combat and killing | Violent, scary, and irrelevant to the science | Helping, cleaning, calming, collecting, repairing; no harm to any creature |
| HP, damage, death | Creates fail states and fear | No damage; falling returns instantly to the last safe spot; the pup cheers |
| Timers and DPS checks | Creates pressure and excludes a slow player | No clock; the phenomenon waits; visual sequence carries urgency |
| Reading quest text | The player is pre-reading | Voiced lines, portraits, pictograms, and a three-picture quest scroll |
| Inventory management | Cognitive load without learning value | Auto-collect; a three-slot tool belt; no currency or selling |
| Grinding and XP | Repetition without a new idea | One meaningful repetition per skill; badges instead of levels |
| Multiplayer parties | Out of v1 scope and a privacy surface | A pup companion with a role; family co-op is a future consideration, not a promise |
| Precision platforming | Motor skills at age 4 are still developing | Broad platforms, auto-jump at ledges, optional jump spots with a safety net |
| Boss fights | Violence and reaction tests | A Big Fix puzzle: three visible steps that apply the science tool |

### 4.5 The MapleStory test

A Science Pups game is MapleStory-inspired if it delivers at least two of these:

- a traversable place with at least two visible zones;
- a named person with a personal problem;
- a short quest chain with a collection or assembly step;
- a tool that changes how the child interacts with the world;
- a staged climax where the tool is applied;
- a specific celebration and a badge;
- one optional discovery.

It is **not** MapleStory-inspired if it has combat, grinding, fail states, reading, or a timer. The inspiration is structural, not cosmetic. No MapleStory character, place, term, or asset may appear (BR-9).

## 5. The Story Adventure model

### 5.1 Seven pillars

1. **Place before puzzle.** The problem lives somewhere the child can see and move through. The first minute is arrival, not instruction.
2. **A person, not a prompt.** Someone with a name, a face, and a want asks for help. The child is helping a friend, not clearing a level.
3. **The child causes the fix.** The tool embodies the science. If the child could replace the tool with a magic wand and get the same result, the science is decoration.
4. **Three chapters, one big idea.** Each story has one science spine and three chapters that each teach a piece of it. The Goal → Story → Mission chain in §5.10 makes the sequence explicit.
5. **No fail, no hurry.** Every action is reversible. The phenomenon waits. Falling is a bounce, not a loss.
6. **Celebrate the helper.** The ending names what the child did, shows who benefited, and gives a badge or sticker that persists.
7. **Words ride on actions.** Six to eight target words are spoken at the moment the child does the thing the word describes.

### 5.2 Tiers

| Tier | Name | Duration | Shape | Systems | Examples |
|------|------|----------|-------|---------|----------|
| 1 | **Experiment** | 2–3 min | One scene, one causal chain | Existing launch-game shape | Volcano Lab, Teach Cog |
| 2 | **Field Trip** | 5–8 min | Three scenes, one tool, one collection trail, one Big Fix | Movement, dialogue, tool belt, assembly, celebration | 63 of the 100 |
| 3 | **Expedition** | 10–15 min | Three chapters, three zones, NPC quest chain, assembly, optional jump spot, Big Fix, celebration | Tier 2 plus story director, quest scroll, companion, badge | 37 of the 100 |
| 4 | **Saga** | 20–30 min or multi-game | A multi-chapter arc across worlds, a world map, badge tree, collectible album | Not in v1; recorded so the architecture does not preclude it | Future |

Tier 2 is the default production unit. Tier 3 is the "more complex" format the user asked for and the right shape for the volcano story. Tier 4 is deliberately out of scope until the platform has proven Tier 3 with the child.

### 5.3 The three-chapter shape

| Chapter | Child experience | Science job | Interface |
|---------|------------------|-------------|-----------|
| **1. Meet and explore** | Arrive somewhere new, meet a named friend, notice that something is wrong | One "wow" interaction shows the phenomenon; one word moment | Side-scroll zone, NPC portrait, first quest card, one simple gesture |
| **2. Prepare and build** | Travel to a second place, collect three to five things, put a tool together, test it | The causal mechanism is shown in a small, safe test; two or three word moments | Collection trail, assembly bench, tool belt, a portal or ride |
| **3. Apply and celebrate** | Return to the problem, use the tool in three visible steps, watch the world change, be thanked | The full causal chain runs at child scale; the science is the fix | Big Fix interaction, celebration scene, badge, sticker, group photo |

Each chapter ends with a save point. A resume shows a three-picture recap ("You met Cô Mây. You built the machine. Now the well needs one more drop.") rather than a text log.

### 5.4 The control model

The game must be playable with one finger and no reading. The recommended default:

- **Move:** hold a large left or right pad, or tap a destination on the ground; the character auto-walks. No analog stick dead zone.
- **Jump:** automatic at ledges and small obstacles. An optional big jump button appears only at optional jump spots.
- **Interact:** one large context button. Its icon changes with the target (talk, pick up, open, use). The button is at least 96 px and never overlaps another target.
- **Use a tool:** drag the tool from the three-slot belt onto the target, or tap the target with the tool selected. Targets glow; the tool auto-snaps; a miss wobbles and returns.
- **Hint:** tap the pup companion. The pup points, demonstrates, or says the shorter repeat line. This is an in-world hint, not a menu.
- **No combat controls.** There is no attack button, no health bar, and no enemy.
- **No inventory management.** Collected items go to the belt automatically; the belt never fills with junk.

Alternative for a child who prefers direct control: a "walk with me" mode where the pup leads and the child taps the pup to follow. This is an accessibility option, not a separate game.

### 5.5 Story delivery without reading

- **Storybook panels.** Three to five illustrated panels open each chapter, each with one short voiced line in the display language and a smaller mother-language subtitle.
- **NPC portraits.** A large face, two expressive poses, and one or two voiced lines. A pictogram bubble shows the want (a dry well, a broken wheel, a pale reef).
- **Quest scroll.** Three picture slots. Each completed goal gets a stamp and a spoken "done". The scroll is always one tap away.
- **Environmental clues.** A cracked wall, an empty nest, a stopped clock, a muddy river. The child can notice the problem before the NPC explains it.
- **Celebration.** The NPC names the child's action, the beneficiaries appear, and the pup gives a badge. A group photo is saved to the clubhouse album (future) or shown as a sticker.
- **Bilingual rule.** Display language large, mother language small underneath; helper-mode speech; replay bubble always available (platform design §6.3).
- **No mandatory reading.** Text exists for the adult and the older sibling; the child can complete every step from voice, picture, and glow.

### 5.6 The science contract

Every Story Adventure must answer the five BR-25 questions in its own design doc:

1. **Phenomenon.** Which real-world phenomenon does the game model?
2. **Causal chain.** What is the real chain, and which source states it?
3. **Interaction mapping.** Which player action maps to which real cause?
4. **Simplifications.** What is compressed, scaled, or made safe, and why is it honest?
5. **Visible feedback.** What does the child see within one second that teaches the chain without reading?

Additional rules for story games:

- **Separate the story trigger from the science model.** A villain's dynamite may start the story, but the game must not present dynamite as the real cause of a volcanic eruption. The design doc names the story trigger and the science model separately.
- **The tool must be the mechanism.** A hose sprays water because water absorbs heat; a pump moves water because pressure; a filter cleans water because layers trap particles. The tool is not a magic button with a science label.
- **The world must respond in the same modality.** If the child adds water, the lava darkens and steams; if the child plants roots, the soil stops sliding; if the child connects a circuit, the bulb lights. The feedback is the lesson.
- **Simplifications are named, not hidden.** Real lava-water contact can be explosive; the game keeps the child at a distance and says so in the design doc. Real plate motion is centimeters per year; the game moves hills in minutes and says so.
- **One science spine per game.** A story may touch engineering and water, as the volcano story does, but it names one primary phenomenon and treats the others as supporting mechanisms.

### 5.7 No-fail translation table

| MapleStory element | Adult MMO | Science Pups Story Adventure |
|--------------------|-----------|------------------------------|
| Combat | Kill monsters | Help, clean, calm, collect; no creature is harmed |
| HP and death | Lose HP, respawn at a town | No damage; a fall returns to the last safe spot with a bounce |
| Timer | Time-limited dungeon | No clock; the phenomenon waits; visual sequence shows urgency |
| Inventory | Manage slots and weight | Auto-collect; three-slot tool belt; no junk |
| XP and levels | Grind for experience | One meaningful repetition; badge and sticker |
| Quest text | Read a wall of text | Voiced line, portrait, pictogram, three-picture scroll |
| Party | Multiplayer roles | Pup companion with a role; future family co-op |
| Boss | Damage rotation | Big Fix puzzle with three visible steps |
| Jump quest | Precision platforming | Optional broad-platform jump spot with a safety net |
| Economy | Mesos, shops, trading | Stickers and badges; no currency |

### 5.8 Reusable systems

The platform should provide these once, so each game is content rather than a new engine:

- **Story Director** — chapters, beats, checkpoints, resume recap, celebration.
- **Dialogue Cards** — portrait, voiced line, pictogram, optional two-choice response.
- **Quest Scroll** — three picture goals, stamps, spoken completion.
- **Tool Belt** — three slots, auto-collect, drag-to-use, glow targets.
- **Assembly Bench** — ghost outline, snap parts, wrong-part wobble, no fail.
- **Big Fix** — a three-step interaction with a visible state machine (aim → apply → replenish, or gather → place → test).
- **Safe Traversal** — broad platforms, auto-jump, safety net, optional jump spots.
- **Companion** — follows, demonstrates, points, cheers; never blocks the child.
- **Celebration** — NPC reactions, badge, sticker, group photo, map-song resolution.
- **Map Song** — a short Web Audio motif per zone; no audio files.
- **Science Metadata** — goal, phenomenon, source, mapping, simplifications, target words; validated at build time.

### 5.9 What a "more complex" game means here

A Tier 3 game should have:

- **3 chapters** and **3 zones**;
- **1 named NPC** with a personal stake, plus 1–2 supporting characters;
- **1 tool** with 3 uses (e.g., the hose fills, sprays, and cools; the filter layers, pours, and clears);
- **2–3 linked causal chains** the child can retell;
- **1 collection trail** of 3–5 items;
- **1 assembly** step;
- **1 Big Fix** with 3 visible steps;
- **1 optional discovery** (sticker or jump spot);
- **6–8 target words** spoken at the moment of action;
- **1 specific celebration** and a badge.

A Tier 2 game should have the same shape with a shorter arc, one tool, one collection trail, and a shorter celebration. It is still a story, not a demo.

### 5.10 The design chain: Goal → Story → Mission

Every game is designed in one direction and checked in the other. The order is **Science → Goal → Story → Mission**. The science is the source: the `Science` line names the phenomenon and causal chain, and the `Goal` line turns that chain into a capability the child can show. The story then gives the capability a place, a person, and a consequence; the missions make the story playable. If the chain is broken, the game becomes a science demo with a story costume, or a story with a science sticker. A goal that cannot be traced back to the science is a story objective, not a science goal.

#### 1. Goal — the science promise

The goal is created from the science. It is the one thing the child should understand and be able to do by the end. It is not a topic label ("volcanoes") and not a word list ("magma, lava, rock"). It is a causal promise, stated as a capability:

> The child can show that lava is molten rock that flows downhill and cools into solid rock, and can use water to carry heat away.

- One primary goal, with only the supporting mechanisms the final mission actually requires.
- It may combine a natural phenomenon and an invention (volcano + fire truck/pump).
- It must be concrete, observable, and testable through the final mission.
- It must be something a 4-year-old can show or retell, not a definition to memorize.

Questions: What changes in the child's understanding? What can the child do at the end that they could not do at the start? What is the one causal chain they can retell?

#### 2. Story — the reason the goal matters

The story is built from the goal, not around it. The setting, the NPC, the NPC's history, and the inciting incident must make the phenomenon matter to someone.

- The problem must be a natural consequence of the goal's phenomenon, or of the invention that addresses it. A mischief-maker may trigger it, but the causal chain stays honest.
- The environment must afford the mission: a hill for the water-cycle machine, a repair yard for the fire truck, a lava front for the spray.
- The NPC must have a personal stake and a history that explains why they ask the child.
- The story must have a specific beginning, a turn, and an ending the child can retell.

Questions: Why this place? Why this person? Why now? What would be lost if no one helped?

#### 3. Mission — the story made playable

The missions are the natural next actions the story requires. Each mission has a story reason and a science reason.

- **Mission 1 — Meet and notice:** arrive, meet the NPC, see the problem, try one science interaction.
- **Mission 2 — Prepare and build:** travel, collect, assemble, test; the causal mechanism becomes visible.
- **Mission 3 — Apply and celebrate:** use the tool in a Big Fix; the phenomenon responds; the NPC thanks the child.
- Each mission is visible, voiced, reversible; no reading, no fail.
- The final mission must require the whole goal, not a fragment.

Questions: Would the character naturally do this next? Which part of the goal does this mission teach? Can the child retell the chain in three sentences?

#### The chain check

A game is ready for design when all five answers are yes:

1. Does the story problem follow from the goal? (Remove the science; does the story collapse?)
2. Does each mission follow from the story? (Would the character naturally do this next?)
3. Does each mission teach a piece of the goal? (Can the child see the cause?)
4. Does the final mission require the whole goal? (Is the Big Fix the causal chain?)
5. Can the child retell the chain in three sentences?

#### Worked example: Volcano Rescue

| | |
|---|---|
| **Goal** | The child can show that lava is molten rock that flows downhill and cools into solid rock, and can use a hose and hand pump to carry water and protect a village. |
| **Story** | Bác Chũi's diamond crew uses dynamite near Núi Lửa; a blast cracks a gas-rich pocket; lava flows toward Làng Núi. The village fire truck is half-repaired and scattered; the water tower is the only water source; the lava front is the only place to stop it. |
| **Mission** | 1) Rescue the animals and reach the village. 2) Find and assemble the truck, connect the hose, fill the tank. 3) Spray the lava, hand-pump when the tank empties, build the rock barrier, then celebrate and replant the slope. |
| **Chain check** | The story collapses without the volcano; each mission follows from the village's need; each mission teaches a piece (lava, water path and pressure, cooling); the Big Fix requires all of it; the child can retell "rescue, repair, spray, refill." |

#### Entry template

Every catalogue entry follows the chain:

```markdown
### <N>. <Title> (<Vietnamese title>)
**World:** ... · **Tier:** ... · **Science:** <phenomenon>
**Goal:** The child can <do/show> <phenomenon> and use <tool/action> to <story outcome>.
**Story:** ...
**Three chapters:**
1. ...
2. ...
3. ...
**Core interaction → real cause:** ...
**MapleStory hooks:** ...
**Target words:** ...
**Science source:** ...
**Simplifications:** ...
```

The `Goal` line is a promise, not a summary. If the final mission does not require it, the goal is wrong. In the catalogue, the `Three chapters` field is the mission chain: each chapter is one mission, and the third is the Big Fix.

## 6. Reference blueprint: Volcano Rescue — The Village Below

This is the volcano story from the product brief, developed into the reference Tier 3 adventure. It is also the worked example of the Goal → Story → Mission chain in §5.10. Every other Tier 3 entry in the catalogue follows this blueprint's shape.

### 6.1 Story

**Place:** Làng Núi, a village of stilt houses and terraced gardens at the foot of Núi Lửa, an active stratovolcano. A festival is being prepared.

**People:** An (the player), Pip the geologist pup, Ông Tám the village chief, Cô Lan the baker, Bác Chũi the mole miner and his little drill crew, and the forest animals (a deer, a rabbit, a bird family).

**Inciting incident:** Bác Chũi's crew is mining for diamonds near the volcano. The rock is too hard for pickaxes, so they use dynamite. A blast cracks the rock above a gas-rich magma pocket; the mountain rumbles; a fissure opens on the slope; lava begins to flow toward the village. (This is the **story trigger**. The science model is gas pressure and lava cooling; the game does not claim that dynamite is the real cause of eruptions. See §6.3.)

**Quest:** Rescue the animals, find the village fire truck, repair it, connect its hose to the water tower, and spray the lava front before it reaches the village.

**Turn:** The fire truck is in pieces at the repair station. The child must assemble the wheels, hose, tank, and pump, then connect the hose to the water tower and fill the tank. At the lava front, the tank empties as the child sprays, so the child must run to the hand pump and refill it.

**Climax:** Three spray rounds. Each round darkens the lava, adds a steam plume, and builds a rock barrier. The third round stops the flow.

**Ending:** The village is saved. Cô Lan brings out the festival bread, the villagers bring fruit and bang pots in celebration, and the animals return and nuzzle An. Bác Chũi apologizes, gives An a shiny (ordinary) rock, and promises to mine responsibly; he helps replant the slope. An receives the **Village Hero** badge and a mountain-flower sticker.

**Tóm tắt tiếng Việt (cho phụ huynh):** Bác Chũi và nhóm thợ đào tìm kim cương gần Núi Lửa. Đá quá cứng, họ dùng thuốc nổ; vụ nổ làm nứt mạch khí, núi lửa thức giấc và dung nham tràn về làng. An và Pip cứu người dân và các con vật, tìm chiếc xe cứu hỏa đang sửa dở, lắp lại bốn bộ phận, nối ống với bồn nước, xịt dung nham và bơm nước bằng tay khi bồn cạn. Làng được cứu; dân làng và các con vật cảm ơn An; Bác Chũi xin lỗi và cùng trồng lại sườn núi.

### 6.2 Three chapters

| Chapter | Beats | Child actions | Science beat |
|---------|-------|--------------|--------------|
| **1. The mountain wakes** | Arrive at the festival; meet Ông Tám; hear a rumble; Bác Chũi runs in; a crack opens; lava appears; the animals are cut off | Walk through the village; talk to Ông Tám; guide the deer and rabbit across a fallen log (gentle platforming); tap the mountain to feel the rumble | The ground shakes, the mountain vents steam, and lava reaches the surface: target `lava`, with `hot` heard in the narration |
| **2. The broken fire truck** | Travel to the repair station; meet Bác Thợ Máy; find four parts; assemble the truck; connect the hose; fill the tank; test the pump | Collect wheels, hose, tank, and pump (three-item trail plus one side quest); drag parts to the blueprint; drag the hose to the water tower; hold the pump handle | Water flows through a connected path; the pump builds pressure; the tank stores water: targets `hose`, `pump`, `wheel` |
| **3. The big spray** | Drive to the lava front; aim the hose; spray; watch the lava darken; refill the tank by hand; repeat; stop the flow; celebrate | Tap the lava to aim; hold the spray button; when the tank empties, tap the hand pump five times; repeat three rounds; join the celebration | Water absorbs heat; lava cools and solidifies into rock; steam rises: targets `cool`, `steam` |

### 6.3 Science model

**Primary phenomenon:** an effusive volcanic eruption and lava cooling. The story also touches engineering (the truck and pump) and water pressure, but the science spine is lava.

**Real causal chain (primary):**

1. Magma at depth is hot, molten rock. It rises because it is less dense than the surrounding rock and because gas pressure pushes it.
2. When magma reaches the surface, it is called lava. Gravity carries it down the slope.
3. Lava loses heat to the air, ground, and water. As it cools, it becomes viscous and eventually solid rock.
4. Water sprayed onto lava absorbs heat and turns to steam; the lava surface cools faster and crusts over. (In reality, water on lava can also cause explosive steam bursts; the game keeps the child at a safe distance and shows gentle steam.)

**Story trigger versus science model:**

- **Story trigger:** Bác Chũi's dynamite shakes the mountain and opens a crack. This is a narrative device. Real volcanic eruptions are driven by magma recharge, gas exsolution, and pressure changes, not by a miner's dynamite. The game must not say "dynamite makes volcanoes erupt".
- **Science model:** the game's pressure visual (the mountain's rumble and steam) and the lava's behavior are the real phenomenon. The child's actions — connecting water, spraying, pumping — are the science.

**Game mapping:**

| Game action | Real cause it models |
|-------------|----------------------|
| The mountain rumbles and vents steam | Rising magma and gas pressure (shown as a visual, not a pump) |
| Lava flows down the slope | Magma reaching the surface; gravity-driven flow |
| Connecting the hose to the water tower | A continuous path is required for water to flow |
| Holding the pump handle | Pressure moves water from the tower into the tank |
| Spraying the lava front | Water absorbs heat; the lava surface cools and crusts |
| Steam puffs | Water vaporizes on contact with hot lava |
| Lava darkens and becomes rock | Cooling and solidification |
| The rock barrier stops the flow | A solid crust can divert or block a surface flow (simplified) |

**Simplifications (deliberate and honest):**

- Dynamite is a story trigger, not a real eruption cause. The design doc says so; the in-game narration says the mountain was "woken", not "made" by dynamite.
- The eruption is compressed into seconds; real eruptions build over hours or days.
- Water cooling is accelerated and made safe. Real lava-water contact can be explosive; the child sprays from a distance behind a rock wall, and the steam is stylized.
- The lava front stops after three spray rounds. Real lava can keep flowing after surface cooling.
- The truck is child-scale; parts snap together with ghost outlines.
- No one is hurt. Houses are threatened, not destroyed; animals are frightened, not injured.

**Sources:** USGS, "How Do Volcanoes Erupt?" (dissolved gas, pressure, viscous magma); NPS, "Volcanic Eruptions" (gas exsolution and overpressure); Oregon State University, Volcano World, "Monitoring Volcanic Gases" (bubbles expand as pressure drops); USGS, "Lava Flows" and volcano hazards for cooling and flow behavior. URLs are in §12.

### 6.4 MapleStory layer

- **Three zones:** village → repair station → lava front. Each has a distinct silhouette and a map song (a warm festival theme, a workshop clank, a low rumble that resolves).
- **NPC quest chain:** Ông Tám asks for help; Bác Thợ Máy asks for the four parts; the Big Fix is the final "quest".
- **Collection trail:** wheels, hose, tank, pump. One optional side quest: find Bác Thợ Máy's missing wrench for a sticker.
- **Assembly:** drag the four parts onto the truck blueprint. Wrong parts wobble and return; the right part snaps with a click.
- **Portal/travel:** a cart ride from the village to the repair station; the fire truck drives to the lava front in a short side-scroll transition.
- **Optional jump spot:** a shortcut over a low fence; falling bounces back to the path, no damage.
- **Big Fix "boss":** the lava front. Three visible steps, no health bar, no timer.
- **Celebration:** the village party, the animals' return, Bác Chũi's apology, the badge, the sticker.

### 6.5 No-fail and accessibility

- The lava advances only to a fixed safe line; it never reaches the village. If the child stops, Pip points at the hose and says the shorter line. The world waits.
- The water tank refills after five pump taps; the pump target is 120 px. There is no fail for a slow pump.
- A wrong truck part wobbles and returns to the ground; the blueprint glows the correct slot.
- The spray auto-aims at the lava front; the child only holds the button. The hose does not need precision.
- The fall from the log in Chapter 1 bounces the child back to the path; the deer and rabbit wait.
- Reduced motion: the rumble becomes a still glow; the steam becomes a soft fade; no camera shake during a guide cue.
- Voice-first: every step has a display line and a mother-language line; the replay bubble is always available.
- Touch targets: move pads 140 px, context button 120 px, pump 120 px, tool cards 112 px. All exceed the 96 px rule.

### 6.6 Words, assets, and badge

**Target words (6):** `lava`, `steam`, `hose`, `pump`, `wheel`, `cool`.

Each word is spoken at the moment of action: "lava" when the flow appears; "steam" when water meets hot rock; "hose" when the child connects it; "pump" when the child pumps; "wheel" when the truck rolls; "cool" when the lava darkens. The shared word bank still reuses `volcano`, `hot`, `rock`, and `water` from Volcano Lab as heard words, but the new game keeps six target words so the child is not overloaded.

**New assets:** village kit (stilt houses, terraces, festival banners), fire truck kit (four parts, assembled truck), lava front (flow, steam, rock barrier), animal trio, Bác Chũi and drill cart, Bác Thợ Máy, water tower, hand pump. Reuse the existing Volcano Lab lava, smoke, and rock textures where possible.

**Badge:** Village Hero. **Sticker:** mountain flower. **Map song:** a low rumble that resolves into a village festival tune.

### 6.7 What this blueprint proves

- A 4-year-old's science game can have a real story without becoming a cartoon with a science sticker.
- The science can be distributed across chapters: the volcano in Chapter 1, the engineering and water in Chapter 2, the cooling in Chapter 3.
- The child's planning ("rescue, repair, spray, refill") is the complexity, not the controls.
- The ending can be specific and emotional without being a cutscene the child watches passively.
- The same platform rules — no reading, no fail, 96 px, offline, original IP — still hold.

## 7. The 100 ideas

### 7.1 The ten worlds

| World | Ideas | Theme | Tier 3 count | File |
|-------|-------|-------|--------------|------|
| 1. Earth & Fire | 1–10 | Volcanoes, earthquakes, rocks, fossils, caves, geysers, landslides | 4 | [01-earth-and-fire.md](ideas/01-earth-and-fire.md) |
| 2. Water & Ocean | 11–20 | Water cycle, currents, tides, waves, buoyancy, reefs, ice, pressure, filtration | 4 | [02-water-and-ocean.md](ideas/02-water-and-ocean.md) |
| 3. Weather & Sky | 21–30 | Clouds, lightning, tornadoes, snow, rainbows, wind, seasons, fog, hail, forecasting | 4 | [03-weather-and-sky.md](ideas/03-weather-and-sky.md) |
| 4. Space & Sky | 31–40 | Day/night, moon phases, eclipses, gravity, planets, stars, meteors, rockets, microgravity, solar heat | 3 | [04-space-and-sky.md](ideas/04-space-and-sky.md) |
| 5. Plants & Forests | 41–50 | Photosynthesis, seed dispersal, pollination, tree rings, fungi, jungle layers, carnivorous plants, deserts, defenses, food webs | 3 | [05-plants-and-forests.md](ideas/05-plants-and-forests.md) |
| 6. Animals & Habitats | 51–60 | Migration, hibernation, camouflage, homes, food chains, metamorphosis, flight, echolocation, nocturnality, senses | 3 | [06-animals-and-habitats.md](ideas/06-animals-and-habitats.md) |
| 7. Human Body & Health | 61–70 | Circulation, lungs, digestion, bones, senses, sleep, germs, teeth, growth, hydration | 3 | [07-human-body-and-health.md](ideas/07-human-body-and-health.md) |
| 8. Light, Sound & Forces | 71–80 | Shadows, reflection, color, sound, magnetism, gravity, friction, simple machines, circuits, heat | 4 | [08-light-sound-and-forces.md](ideas/08-light-sound-and-forces.md) |
| 9. Chemistry & Materials | 81–90 | States of matter, mixtures, dissolving, baking, bubbles, pH, recycling, crystals, polymers, rust | 4 | [09-chemistry-and-materials.md](ideas/09-chemistry-and-materials.md) |
| 10. Engineering & Invention | 91–100 | Bridges, dams, wheels, gears, pulleys, levers, hydraulics, sensors, windmills, water wheels | 5 | [10-engineering-and-invention.md](ideas/10-engineering-and-invention.md) |

**Total:** 100 ideas; **37 Tier 3** and **63 Tier 2**.

### 7.2 Coverage

The catalogue covers the four science domains a 4-year-old can experience concretely:

- **Earth and space:** the ground, the sky, the water, and the place we live.
- **Life science:** plants, animals, habitats, and the human body.
- **Physical science:** light, sound, forces, materials, and reactions.
- **Engineering and technology:** tools, structures, machines, and sensors.

Cross-cutting ideas appear in multiple worlds: cause and effect, systems, structure and function, energy, patterns, and scale. Each game names one primary phenomenon; the cross-cutting idea is the bridge to the next game.

### 7.3 The ten flagships

These are the recommended first slate after the platform foundation. They are chosen for science clarity, visual transformation, story strength, and reuse of shared systems.

| # | Title | World | Why it is a flagship |
|---|-------|-------|----------------------|
| 1 | Volcano Rescue: The Village Below | Earth & Fire | The product brief's reference story; the strongest "more complex" proof; reuses Volcano Lab assets |
| 11 | The Village Without Rain | Water & Ocean | A drought story with a clear, visual water-cycle machine; strong emotional stake |
| 16 | The Reef That Lost Its Colors | Water & Ocean | Color restoration is a powerful visual reward; coral bleaching is a real, current phenomenon |
| 32 | The Moon's Missing Slice | Space & Sky | A night festival, a friendly moon, and a concrete phase model; low-scene-cost Tier 2 |
| 42 | The Seed's Big Journey | Plants & Forests | Replanting a burned forest is a hopeful, long-arc story; three dispersal methods |
| 51 | The Birds' Lost Compass | Animals & Habitats | Navigation and migration; a journey story with a strong "home" ending |
| 61 | The Heart's Big Race | Human Body & Health | A sports-day story with a personal stake; circulation made visible |
| 71 | The Shadow Puppet Festival | Light, Sound & Forces | The cheapest Tier 2 to prototype; shadows are immediate and magical |
| 81 | The Snowman's Summer Wish | Chemistry & Materials | A gentle, funny state-of-matter story with a bittersweet, warm ending |
| 91 | The Bridge Across the River | Engineering & Invention | The clearest engineering chain; a load test is a satisfying climax |

### 7.4 Production waves

| Wave | Games | Purpose |
|------|-------|---------|
| **0. Foundation** | Platform systems (§9) plus one prototype (71, Tier 2) | Prove the Story Adventure shell, dialogue, tool belt, and celebration before investing in Tier 3 art |
| **1. Proof** | 1 (Tier 3), 11 (Tier 3); finish and ship 71 | Prove the full model with the child: one earth story, one water story, one light story |
| **2. Life** | 16, 42, 61 | Extend into ocean, plants, and body; test word learning and story retelling |
| **3. Sky and machines** | 32, 51, 81, 91 | Space, animals, chemistry, and engineering; test the shared kit across visual styles |
| **4. Catalogue** | The remaining 90 | Choose by child request, parent preference, and production reuse; do not build all at once |

The waves are a recommendation, not a commitment. The child's reaction to the Wave 1 prototypes should decide what comes next. Delivery status and the current gate live in [Milestones](../science-pups-platform/milestones.md).

## 8. Shared world frame and characters

### 8.1 The Clubhouse World Window

The clubhouse remains the hub (platform design §5). A new frame device, the **World Window**, explains why each story is self-contained: Lumi receives a **Help Signal** (a glowing leaf, a paper boat, a wind chime), the window shows the place, and the pup host opens a door. The child taps the station, hears the signal, and steps through. At the end, the window shows the place looking better, and the badge appears on the clubhouse wall.

This frame gives every game a consistent first and last beat without forcing a single overworld map. A future World Album can show all the places the child has helped; it is not required for v1.

### 8.2 The player avatar

**An** is a gender-neutral Vietnamese child explorer. The child may also choose Pip, Cog, or Sprout as the avatar; the story lines name the chosen character. For production, An is the default because a human protagonist makes the "helping people" stories literal, while the pups remain hosts and companions.

The avatar is cosmetic. It does not change the science, the difficulty, or the story beats. It changes the portrait, the voice-over name, and a few lines of dialogue.

### 8.3 Recurring cast

- **Lumi** — the firefly guide; voices the Help Signal, recaps, and celebrations.
- **Pip** — geologist pup; earth, rocks, volcanoes, fossils.
- **Cog** — inventor pup; tools, machines, circuits, sensors.
- **Sprout** — biologist pup; plants, animals, habitats, body.
- **Bác Chũi** — a mole miner with a little drill; means well, digs where he shouldn't, always helps repair. He is the gentle recurring mischief-maker, never a scary villain.
- **Local NPCs** — named for the place and the problem: Cô Lan the baker, Bác Thợ Máy the mechanic, Cô San Hô the reef guardian, Thầy Cú the owl astronomer. Each story creates its own cast; the recurring pups provide continuity.

### 8.4 Original IP and cultural care

- Every character, name, place, and asset is original or CC0 (BR-9). MapleStory is a structural reference only; no character, place, term, or asset may appear.
- Vietnamese names and places are used warmly and specifically, not as decoration. Avoid stereotypes, exotic framing, and "mystical" music or costumes.
- The child's home language is Vietnamese; the display language is English by default. Names can be Vietnamese while the science words are English, matching the platform's language rule.
- Peril is mild, reversible, and never directed at a person or animal. A villain may cause a problem, but the problem is property or festival jeopardy, and the villain repairs it.
- No body-shaming, food shaming, scary medical imagery, or "good food vs bad food" moralizing. Health stories are about what helps the body, not what is forbidden.

## 9. Platform implications

### 9.1 Contract additions

The existing `GameHost` contract covers mount, storage, narration, guide, progress, assets, failure, exit, and test. The Story Adventure model needs game-owned story state and platform-owned reusable UI. Recommended additions, kept behind the contract:

- **Story state:** chapter, beat, collected items, assembled parts, tool state, completed goals, badge. Persisted under `game:<id>:*`; versioned by the game manifest.
- **Dialogue API:** show a portrait, speak a line, show a pictogram, offer two picture choices, await a tap. The guide engine already owns speech; the dialogue card is a new visual surface.
- **Quest Scroll API:** three goals with icons, stamps, and a spoken completion line.
- **Tool Belt API:** three slots, add/remove/select, drag-to-target, glow targets.
- **Assembly API:** ghost outline, snap points, wrong-part wobble, completion.
- **Big Fix API:** a three-step state machine with visible states and no timer.
- **Celebration API:** badge, sticker, group photo, map-song resolution.
- **Save/resume:** chapter checkpoint, picture recap, idempotent migration.

These can be platform modules that games call, or game-side helpers that reuse platform primitives. The decision belongs in the implementation plan, not this catalogue. The constraint is the existing one: games import only `src/platform/contract/*`, and the platform does not import games.

### 9.2 Reusable systems and asset kit

To keep 100 ideas from becoming 100 art projects, build a shared kit:

- **Characters:** An (4 poses), three pups (4 poses each), Lumi, Bác Chũi, 6 generic villagers, 8 generic animals.
- **NPC portraits:** 12 expressions that can be recolored and accessorized.
- **Terrain:** 10 biome kits (village, workshop, cave, reef, sky, forest, desert, ice, city, kitchen) with tiles, props, and parallax layers.
- **Tools:** 12 generic tool shapes (hose, pump, filter, wrench, lever, pulley, magnet, mirror, lens, brush, seed bag, circuit) that can be reskinned.
- **UI:** quest scroll, tool belt, assembly bench, Big Fix dial, celebration frame, badge, sticker.
- **Audio:** 10 map motifs, 12 interaction SFX, 3 celebration stings, all Web Audio synthesis; no audio files (BR-23).

### 9.3 Content pipeline

- Each game owns `content/lines.ts`, `content/steps.ts`, `content/words.ts`, and `content/science.ts` (goal, phenomenon, source, mapping, simplifications).
- The existing validation test extends to story content: every line has display and mother text; every word ID resolves; every step references a real target; every science field is non-empty; every chapter has a checkpoint.
- The lexicon grows from 12 words to a shared bank. New words are added once, with a picture and audio; games reference IDs only. A word may appear in several games; the Word Garden accumulates one card.
- Voice: device TTS in v1; recorded packs later. Line IDs stay stable.

### 9.4 Save and resume

- Save at the start of each chapter and after each Big Fix round.
- Resume with a three-picture recap and a spoken line, not a text log.
- A game data version bump migrates chapter state; a newer-schema file is rejected without writes (platform rule).
- Replaying a finished story keeps the badge and sticker; it never removes progress. Stars are per game and capped (BR-20); a story can award up to three stars, one per chapter.

### 9.5 Performance and offline

- Lazy-load each chapter's assets; the shell and hub stay small.
- Reuse textures across zones; the 2× backing store and camera rules stay as specified (platform design §11).
- The service worker precaches the story shell and the first chapter of each enabled game; later chapters cache on first play, or the whole game is precached if the size budget allows.
- No network calls at runtime; no remote assets; no analytics (BR-16, BR-18).

### 9.6 Testing

- **Story completion:** every chapter can be completed with the guide; no dead ends; the Big Fix is reachable.
- **No fail:** wrong actions wobble/reset; falling returns to a safe spot; no state where the child is stuck.
- **Science:** the goal is stated; the mapping table matches the implemented interactions; the source is cited; simplifications are present.
- **Words:** 6–8 target words resolve; word moments fire at the right action; the Word Garden updates.
- **Accessibility:** 96 px targets, reduced motion, bilingual text, replay bubble, no reading required.
- **Save:** resume at each chapter; replay preserves badges; migration is idempotent.
- **Performance:** cold start and 60 fps on the reference tablet; chapter load under the budget.

### 9.7 Effort shape (relative, not a schedule)

| Work | Tier 2 | Tier 3 |
|------|--------|--------|
| Story and science design | 1 unit | 2 units |
| Art (new assets, reusing kit) | 2 units | 4 units |
| Content and voice | 1 unit | 2 units |
| Interaction/systems | 1 unit (reuse) | 2 units (assembly + Big Fix + companion) |
| Testing and polish | 1 unit | 2 units |
| **Relative total** | **6 units** | **12 units** |

The ratio matters more than the absolute numbers: a Tier 3 story is roughly twice the work of a Tier 2 story. Build the foundation and one Tier 2 prototype before committing to a slate of Tier 3 games.

## 10. Risks and open questions

### Risks

1. **Scope creep.** 100 ideas is a menu, not a roadmap. Building all of them would take years and dilute quality. The recommendation is Wave 1 (three games) and a child test before Wave 2.
2. **Motor difficulty.** A 4-year-old's platforming is uneven. The safety net, auto-jump, and optional jump spots are not polish; they are requirements. Test the volcano log crossing and the cart ride with the child early.
3. **Story versus no reading.** The story must be carried by voice, portraits, and pictures. If a step needs a sentence to explain, redesign the step, not the sentence.
4. **Science versus story trigger.** The dynamite in the volcano story is a narrative device. If the game implies it is the real cause, BR-25 fails. Separate "story trigger" and "science model" in every design doc.
5. **Peril and fear.** A volcano, a tornado, and a dark cave can be scary. Keep the child at a safe distance, use warm colors, resolve the peril quickly, and never show an injured creature or person.
6. **Asset cost.** Tier 3 needs more art and animation. The shared kit and the Tier 2 default are the cost controls. Do not build a unique art style per world.
7. **Cultural representation.** Vietnamese names and places should be specific and respectful. Have the parent review the story and names before production.
8. **Parent expectations.** A catalogue of 100 ideas can read as a promise. Label it as research and show the slate explicitly.
9. **Word overload.** Six to eight words per game is the ceiling. A story with ten new words is a vocabulary lesson, not an adventure.
10. **Save complexity.** Chapter checkpoints add state and migration work. Keep the state small and versioned from the first prototype.

### Open questions (with recommendations)

1. **Avatar: An or a pup?** Recommend An as the default, with the pup choice as a cosmetic option. A human protagonist makes "helping people" literal; the pups remain hosts and companions. *Non-blocking.*
2. **Story length: 3 chapters or 1?** Recommend 3 chapters for Tier 3 and 3 scenes for Tier 2. The three-chapter shape is the "more complex" promise; Tier 2 keeps the slate affordable by using a shorter arc and a shorter celebration. *Non-blocking.*
3. **World map: now or later?** Recommend later. The clubhouse and the World Window are enough for v1; a World Album is a Tier 4 feature. *Non-blocking.*
4. **Co-op: family play?** Recommend not in v1. The pup companion gives the feeling of company without networking, accounts, or shared state. *Non-blocking.*
5. **Voice: device TTS or recorded?** Recommend device TTS for v1, with stable line IDs for recorded packs later. *Non-blocking.*
6. **How many games per world before moving on?** Recommend one flagship per world, then a child-demand vote. Do not build ten of one world before testing another. *Non-blocking.*

## 11. Success criteria

A Story Adventure is successful when:

- the child completes it unaided after the first guided play;
- the child can show or tell the causal chain in their own words ("water made the lava hard");
- the child asks to replay it or asks what happens next;
- the child uses at least three of the target words in play;
- the parent sees a story being retold, not just a screen being tapped;
- there is no point where the child is stuck, frightened, or bored;
- the game passes the platform's science, no-fail, accessibility, and offline checks.

For the slate:

- Wave 1 proves the model with one Tier 2 and two Tier 3 games.
- Wave 2 proves the shared kit across three different worlds.
- Wave 3 proves the model can travel to space, animals, chemistry, and engineering without a new engine.
- The catalogue remains a menu; the slate is chosen by the child's response and the production cost.

## 12. Sources

### Product sources

- [Platform design](../science-pups-platform/design.md) — target user, science authenticity, guide, word bank, hub, performance.
- [Platform business rules](../science-pups-platform/business-rules.md) — BR-6, BR-7, BR-9, BR-13, BR-25.
- [Volcano Lab design](../../game/volcano/design.md) — the reference science model and the existing assets.
- [Teach Cog design](../../game/teach-cog/design.md) — the second launch game and the different input style.

### MapleStory research

- Wikipedia, "MapleStory" — 2D side-scrolling MMORPG; towns, dungeons, regional maps, quests, monsters, drops, levels, job advancement, parties. <https://en.wikipedia.org/wiki/MapleStory>
- Nexon PEAK, "MapleStory Party Quests" (retrospective) — staged party quests, roles, cooperation, rewards, social retry. <https://peak.nexon.com/en/post/2208>
- Wikibooks, "MapleStory/Quests/Jump Quests" — precision platforming, ropes, ladders, portals, hazards, retry. <https://en.wikibooks.org/wiki/MapleStory/Quests/Jump_Quests>
- StrategyWiki, "MapleStory/Party Quests" and "MapleStory/Walkthrough" — cooperative and competitive party quests; map/hunting-ground progression. (Pages returned HTTP 403 to automated fetch; used as corroboration only.)

### Age-4 design and early STEM

- Nielsen Norman Group, "Design for Kids Based on Their Stage of Physical Development" — at least 2 cm × 2 cm touch targets for young children. <https://www.nngroup.com/articles/children-ux-physical-development/>
- Nielsen Norman Group, "Touch Targets on Touchscreens" — 1 cm adult baseline. <https://www.nngroup.com/articles/touch-target-size/>
- NAEYC, "More Than a Foundation: Young Children Are Capable STEM Learners" — concrete experiences, causal exploration, play. <https://www.naeyc.org/resources/pubs/yc/nov2017/stem-learners>
- Frontiers in Psychology, "Scientific agency in preschool STEM: a play-based developmental model" — preschoolers search for regularities and causal relations in play. <https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1868005/full>
- NSW Department of Education, "Growing minds — the importance of STEM in early childhood" — trial and error, cause and effect, repetition, discovery. <https://education.nsw.gov.au/early-childhood-education/leadership/news/growing-minds-the-importance-of-stem-in-early-childhood>

### Science sources used in the reference blueprint

- USGS, "How Do Volcanoes Erupt?" — dissolved gas, pressure drop, viscous magma. <https://www.usgs.gov/faqs/how-do-volcanoes-erupt>
- NPS, "Volcanic Eruptions" — gas exsolution, overpressure, magma injection. <https://www.nps.gov/subjects/volcanoes/volcanic-eruptions.htm>
- Oregon State University, Volcano World, "Monitoring Volcanic Gases" — bubbles expand as pressure drops. <https://volcano.oregonstate.edu/node/3107>

### Verified sample sources for other flagship entries

- NOAA, "The water cycle" — evaporation, condensation, precipitation, collection. <https://www.noaa.gov/education/resource-collections/freshwater/water-cycle> (verified 2026-11-29)
- NASA Science, "Moon Phases" — Sun–Earth–Moon geometry, eight phases, 29.5 days. <https://science.nasa.gov/moon/moon-phases/> (verified 2026-11-29)

Each of the 100 entries names its own authoritative source; the world files and the eventual game design docs carry the per-game citations. URLs included in entries were verified where marked; unmarked entries cite organization and document title, and the implementation must verify the exact source before release.

## 13. Related documents

- [Idea index](idea-index.md) — all 100 ideas in one scannable table.
- [World 1 — Earth & Fire](ideas/01-earth-and-fire.md)
- [World 2 — Water & Ocean](ideas/02-water-and-ocean.md)
- [World 3 — Weather & Sky](ideas/03-weather-and-sky.md)
- [World 4 — Space & Sky](ideas/04-space-and-sky.md)
- [World 5 — Plants & Forests](ideas/05-plants-and-forests.md)
- [World 6 — Animals & Habitats](ideas/06-animals-and-habitats.md)
- [World 7 — Human Body & Health](ideas/07-human-body-and-health.md)
- [World 8 — Light, Sound & Forces](ideas/08-light-sound-and-forces.md)
- [World 9 — Chemistry & Materials](ideas/09-chemistry-and-materials.md)
- [World 10 — Engineering & Invention](ideas/10-engineering-and-invention.md)
- [Platform design](../science-pups-platform/design.md)
- [Platform business rules](../science-pups-platform/business-rules.md)
- [Volcano Lab](../../game/volcano/design.md)
- [Teach Cog](../../game/teach-cog/design.md)