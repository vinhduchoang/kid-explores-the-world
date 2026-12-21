---
id: CONTENT-BIBLE
title: "Content & Narrative Bible"
status: approved
version: 9
owner: content
last_updated: 2026-12-21
---

# Content & Narrative Bible

## World and story frame

**“Hội Đèn Lồng Nhí”** — a warm, friendly festival town where the child helps prepare celebrations by exploring real science questions. A friendly guide accompanies the child; there is no villain, no peril, no frightening threat. Problems are gentle mishaps solved by curiosity, observation, and trying again.

- Story is a **framework for inquiry**, not a long cutscene or heavy RPG narrative.
- Each **science module** has one curiosity question, one exploration, one short explanation, one real-world transfer. The Small Culture Corner (Góc Tết Nhỏ) is a multi-step cultural vignette exception.
- Endings are positive, calm, and celebratory.

## Tone and voice

- Warm, curious, playful, respectful; short sentences; concrete words for ages 4–6.
- No sarcasm, shaming, scare tactics, threats, or negative comparisons.
- Vietnamese-first; natural Vietnamese for children; English-ready keys; avoid idioms that do not translate.
- **Language-rich layer (post-MVP/deferred):** when introduced later, Vietnamese remains the primary voice and English vocabulary is a separate optional layer — never mix English words into a Vietnamese sentence (e.g., “Con hãy float cái boat” is forbidden). MVP has no language layer.
- Parent prompts are collaborative questions (“Con đoán gì? Vì sao?”), not instructions to take over.

## Language-rich layer rules (Post-MVP — deferred; not in MVP)

- Not part of MVP. If pursued after MVP real-child validation, it must have its own spec, work package, and reviewer sign-off before release.
- Each module offers **3–5 concrete, high-frequency Vietnamese–English word pairs** tied to what the child sees/does; avoid abstract words and grammar explanations.
- **Separate “English word peek” interaction:** child/parent taps to hear one English word plus caption; it is never auto-played over the Vietnamese explanation and never blocks the activity.
- **No drills, quizzes, scoring, streaks, or assessment.** Language exposure is playful context, not a lesson.
- **Consistent English variety**; clear, slow pronunciation; pre-generated audio; captions; pronunciation reviewed by a bilingual/English reviewer.
- **No reading required** to use the layer; icons/audio lead. No speech recognition or child voice recording.
- **Parent control:** a local setting hides the English layer; no account needed.
- **Cultural terms:** keep Vietnamese festival names (e.g., `bánh chưng`, `lì xì`, `Tết`) and explain them; do not force inaccurate English equivalents or imply a single translation is “the” culture.
- **Option B** (formal language curriculum/phonics/reading/writing/speech) remains deferred until after real child usage and requires a separate spec/reviewers/budget.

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
- Tết content requires 2–3 Vietnamese reviewers (covering North/Central/South + diaspora as feasible), a folklorist, ECE, and child-safety review; reviewers approve the script/visual brief before asset production and sign off before release. If unavailable, delay/omit the content — **never publish unreviewed cultural content in beta or production**.

### Small Culture Corner — “Góc Tết Nhỏ” (`FEAT-004`, MVP feature)

- A **small seasonal vignette**, not a full module: 1 scene, **5 short interactions** (project content floor: at least 4; MVP ships 5 and completion requires all 5), **5–8 minutes**; reuses drag/tap mechanics without a new simulation; tap-to-place/ghost outlines/3-tier hints and auto-arrange/simplify fallback for 4-year-olds.
- Content: child chooses **hoa đào** or **hoa mai** (both valid; non-exhaustive regional wording without ranking); arranges table + two chairs; sets a tea tray (teapot, two cups, small plates); chooses **bánh chưng** or **bánh tét** (both are Tết cakes; regional names added only when reviewer-confirmed and woven naturally/systematically; “Southern context focus” = optional bánh tét regional note only, not scene-wide bias), pretend-slices with a toy/wooden/plastic knife using tap-only guided cut lines (no sharp blade, no pull-string/tracing) into **4 portions (MVP; 8 post-MVP)** and arranges portions on a plate with auto-arrange/simplify fallback; places cake plate + lantern on the table; script includes short voice-over lines on Tết as Vietnamese Lunar New Year and family reunion.
- **Friendly guide in Tết scene:** use warm lantern/festival styling; do not mix pumpkin/ghost/witch/Halloween motifs into Góc Tết Nhỏ.
- Do **not** call Tết “Chinese New Year”; do not gamify ancestor remembrance or imply lì xì buys luck; omit firecrackers/fire, alcohol, gambling, **realistic sharp knives/blades**; pretend cutting only; real-world cutting is adult-only.
- Same cultural reviewer gate as Tết (2–3 Vietnamese reviewers covering North/Central/South + diaspora as feasible, folklorist, ECE, child-safety); no asset production before script/visual-brief approval; no release without final sign-off.

## Science and accuracy rules

- Each learning module has a **claim ledger**: claim, source, simplification, misconception, reviewer sign-off.
- Teach observable cause-effect accurately; label simplified models; avoid misleading anthropomorphism (“objects want to float”, “plants eat soil”).
- Do not teach “heavy = sinks”, “light = floats”, “bigger = heavier”, “dark = evil”, “sound to = pitch high”.
- Real-world extension suggestions must be safe (no fire, boiling water, hot oil, button batteries, lasers, dangerous chemicals).
- Science SME and ECE review are required before module approval.

## Narrative/dialogue data conventions

- Store story/dialogue as data with stable node IDs, variables, choices/conditions, endings; validate reachability, dead ends, variable constraints.
- Every spoken line has a voice/subtitle manifest entry; Vietnamese voice script + captions.
- When the post-MVP language-rich layer is introduced, its entries must be separate manifest rows with `language` (`vi`/`en`), stable IDs, and captions; they must not be interleaved into Vietnamese lines without an explicit separate trigger.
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
4. Science modules: science SME + ECE. Cultural modules (`FEAT-004` Góc Tết Nhỏ): 2–3 Vietnamese cultural reviewers + folklorist + ECE + child-safety (science SME only if there are science claims). Add a bilingual/English reviewer only when the future post-MVP language-rich layer is introduced.
5. Safety review against taxonomy.
6. Kid-level validation with 4–5 children (counted per child, not per family; parents may accompany; consent/assent, no PII, child can stop, no recording without separate approval; written protocol in `docs/testing/playtest-protocol.md`); for the future language layer, compare with/without and check overload/confusion/parent value.
7. Sign-off ledger; re-review when simulation/assets/voice/word list change.

If no qualified reviewer is available, **do not label content “expert-reviewed.”**

## Changelog

- 2026-12-19 — v2: added Option A language-rich layer rules; v3: moved language layer to post-MVP, added Small Culture Corner / Góc Tết Nhỏ rules, tightened Tết reviewer gate (no beta bypass), clarified reviewer scopes; v4: expanded Góc Tết Nhỏ to five interactions / 5–8 min, added pretend-cutting safety; v5: 4/8 portion cake chain and interaction-rule cross-reference.
- 2026-12-21 — v6: aligned playtest sample (4–5 children per child) per owner decision; v7: C3 review fixes — FEAT-004 completion requires all 5 interactions, 4 portions MVP/8 post-MVP, tap-only toy-knife cutting (no pull-string), auto-arrange/simplify fallback, family-reunion script line, Tết friendly-guide styling, playtest protocol reference.
- 2026-12-21 — v8: pre-signoff review alignment — regional naming only when reviewer-confirmed, natural/systematic; neutral both-cakes default; define proposed “Southern context focus” as optional bánh tét regional note only.
- 2026-12-21 — v6: aligned playtest sample with owner decision (B2): 4–5 children, counted per child, not per family; parents may accompany.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
