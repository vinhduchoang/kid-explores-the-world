---
id: CONTENT-BIBLE
title: "Content & Narrative Bible"
status: draft
version: 2
owner: content
last_updated: 2026-12-19
---

# Content & Narrative Bible

## World and story frame

**“Hội Đèn Lồng Nhí”** — a warm, friendly festival town where the child helps prepare celebrations by exploring real science questions. A friendly guide accompanies the child; there is no villain, no peril, no frightening threat. Problems are gentle mishaps solved by curiosity, observation, and trying again.

- Story is a **framework for inquiry**, not a long cutscene or heavy RPG narrative.
- Each module has one curiosity question, one exploration, one short explanation, one real-world transfer.
- Endings are positive, calm, and celebratory.

## Tone and voice

- Warm, curious, playful, respectful; short sentences; concrete words for ages 4–6.
- No sarcasm, shaming, scare tactics, threats, or negative comparisons.
- Vietnamese-first; natural Vietnamese for children; English-ready keys; avoid idioms that do not translate.
- **Language-rich layer:** Vietnamese remains the primary narrative/instruction voice. English vocabulary is a **separate optional layer** — never mix English words into a Vietnamese sentence (e.g., “Con hãy float cái boat” is forbidden).
- Parent prompts are collaborative questions (“Con đoán gì? Vì sao?”), not instructions to take over.

## Language-rich layer rules (MVP — Option A)

- Each module offers **3–5 concrete, high-frequency Vietnamese–English word pairs** tied to what the child sees/does; avoid abstract words and grammar explanations.
- **Separate “English word peek” interaction:** child/parent taps to hear one English word plus caption; it is never auto-played over the Vietnamese explanation and never blocks the activity.
- **No drills, quizzes, scoring, streaks, or assessment.** Language exposure is playful context, not a lesson.
- **Consistent English variety** (choose one, e.g., en-US, in Phase 1E); clear, slow pronunciation; pre-generated audio; captions; pronunciation reviewed by a bilingual/English reviewer.
- **No reading required** to use the layer; icons/audio lead. No speech recognition or child voice recording.
- **Parent control:** a local setting hides the English layer; no account needed.
- **Cultural terms:** keep Vietnamese festival names (e.g., `bánh chưng`, `lì xì`, `Tết`) and explain them; do not force inaccurate English equivalents or imply a single translation is “the” culture.
- **Validation:** test with/without the layer in Phase 1E; if children are overloaded/confused or parents see no value, reduce or defer. Dedicated language-learning expansion (Option B: curriculum/phonics/reading/speech) is deferred until after real usage and requires a separate spec/reviewers/budget.
- **Review:** language reviewer (bilingual/English pronunciation) + ECE; voice/subtitle manifest records `language` and separate IDs for Vietnamese vs English lines.

## Characters

- **Child explorer:** the player; customizable avatar from curated options; no personal data.
- **Friendly guide:** a gentle festival companion (e.g., a lantern/pumpkin-cat character); curious, encouraging, never mocking.
- **Parent co-play role:** co-predictor/storyteller/real-world connector; not a competing player.
- **Safe-spooky characters:** friendly ghosts, sleepy bats, smiling pumpkins, kind witches; visible expressive faces; comedic, never threatening.

## Safe spooky rules

- Default **Spooky level 0**; level 1 gentle costumes/lanterns; level 2 opt-in mild spooky visuals.
- Forbidden: gore, blood, corpses, graves, weapons, injury, jump scares, sudden loud sounds, dark isolation, abandonment/lost-child peril, real occult ritual, body horror, permanent haunting, threatening child characters.
- Always: safe adult/light presence, child controls participation, positive resolution, no “be brave” pressure.
- PBS-style rule: pretend play puts the child in control; let the child choose observe/participate step by step.

## Cultural guidelines

- Treat cultures and festivals as living practices: accurate, plural, respectful; avoid stereotypes and costume-as-culture.
- **Tết:** Lunar New Year in Vietnam; family reunion, remembering ancestors, lì xì, bánh chưng/bánh tét, hoa đào/hoa mai; regional differences (North/Central/South + diaspora); do not call it “Chinese New Year”; do not gamify sacred remembrance or imply lì xì buys luck.
- **Halloween:** origins mixed (Samhain/All Saints/All Souls/commercial US traditions); present as dress-up/community/pretend; never mix with Tết or Day of the Dead.
- **Other festivals:** only with community reviewers and verified sources; do not include Diwali/Eid/Hanukkah/Day of the Dead in MVP without review.
- Follow UNESCO free, prior and informed consent principles for community cultural material.
- Tết module requires 2–3 Vietnamese reviewers (North/Central/South + diaspora), folklorist, and ECE; if unavailable, delay or limit to beta.

## Science and accuracy rules

- Each learning module has a **claim ledger**: claim, source, simplification, misconception, reviewer sign-off.
- Teach observable cause-effect accurately; label simplified models; avoid misleading anthropomorphism (“objects want to float”, “plants eat soil”).
- Do not teach “heavy = sinks”, “light = floats”, “bigger = heavier”, “dark = evil”, “sound to = pitch high”.
- Real-world extension suggestions must be safe (no fire, boiling water, hot oil, button batteries, lasers, dangerous chemicals).
- Science SME and ECE review are required before module approval.

## Narrative/dialogue data conventions

- Store story/dialogue as data with stable node IDs, variables, choices/conditions, endings; validate reachability, dead ends, variable constraints.
- Every spoken line has a voice/subtitle manifest entry; Vietnamese voice script + captions.
- Language-rich layer entries are separate manifest rows with `language` (`vi`/`en`), stable IDs, and captions; they must not be interleaved into Vietnamese lines without an explicit separate trigger.
- Keep dialogue short; voice-over is primary for pre-readers.

## Content safety taxonomy (S1–S7)

- **S1** fear/violence: blood, corpses, weapons, jump scares, explosions
- **S2** words/substances: profanity, alcohol, tobacco, gambling, sexual content
- **S3** online/privacy/commerce: chat, PII, ads, IAP pressure, strangers
- **S4** culture/religion: stereotypes, misrepresentation, sacred gamification
- **S5** science: misconceptions, wrong causality
- **S6** emotion/friction: timers, repeated losing, shaming
- **S7** sensory/accessibility: flashing, loudness, reading dependency, color-only info

Targets: S1–S2 = 0; S3 private-by-default; S4 reviewed; S5 anchor cases; S6 gentle exit; S7 tested with children.

## Review workflow

1. Content brief (objectives, anchors, misconceptions, sources).
2. Source pack (URL, access date, license, secondary/primary flag).
3. Simulation spec + anchor cases.
4. Two independent reviews: science SME + ECE; add cultural reviewers for Tết/global culture; add a bilingual/English reviewer for any language-rich layer content (word choice, pronunciation, captions).
5. Safety review against taxonomy.
6. Kid-level validation with 5–8 children per band + parents (consent, no PII); for language layer, compare with/without and check overload/confusion/parent value.
7. Sign-off ledger; re-review when simulation/assets/voice/word list change.

If no qualified reviewer is available, **do not label content “expert-reviewed.”**