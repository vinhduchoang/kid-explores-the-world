---
id: RESEARCH-SKILL-AGE-4-6-EDUCATION-REVIEW
title: "Research Dossier — age-4-6-education-review"
skill: age-4-6-education-review
status: research
researched_on: 2026-12-19
next_review: 2027-12-19
owner: project
---

# Research Dossier — `age-4-6-education-review`

Advisory research for a specialist review skill covering developmental fit, pre-reader access, cognitive load, emotional safety, parent co-play, and playtest protocol for ages 4–6. It does **not** replace a human ECE reviewer or playtest. Project docs remain the source of truth.

## 1. Research questions

| ID | Question |
|---|---|
| RQ1 | What developmental capabilities and limits are documented for 4–5 and 6–7 year olds relevant to game tasks, attention, language, and motor input? |
| RQ2 | What does the evidence say about guided/explicit instruction, discovery, and active manipulation for preschool science learning? |
| RQ3 | What supports early learning from screens: joint media engagement, parent co-play, content quality, and calm/limits? |
| RQ4 | What playtest protocol and safeguards are appropriate for young children (consent, no PII, child can stop, comprehension/fun/frustration/parent value)? |
| RQ5 | Which project rules are stricter than generic child-development guidance, and how should conflicts be resolved? |

## 2. Method and source hierarchy

1. **Project normative sources first:** `CLAUDE.md`, `docs/way-of-working.md`, `docs/product-brief.md`, `docs/game-design.md`, `docs/design/interaction-design-rules.md`, `docs/content/content-bible.md`, `docs/roadmap.md`, `docs/testing/verification-harness.md`, `docs/compliance-baseline.md`, and the feature spec/content under review.
2. **Official public-health/education guidance:** CDC milestones/parenting tips, NAEYC DAP, AAP 5 Cs, WHO under-5 guidelines, NSTA early-childhood science.
3. **Peer-reviewed / scholarly sources:** PMC11684770 (preschool sink-float study), NAEYC DAP statement (professional position).
4. **Lower-confidence context:** NN/g child UX research (practitioner), used mainly for interaction (paired with the interaction skill).

Access date for external sources: **2026-12-19** unless noted in `sources.md`. Claims are labelled Fact / Inference / Recommendation; confidence is high/medium/low. Look for limitations in the register.

## 3. Findings

### F1 — 4–5-year-olds are pre-readers with concrete, short-horizon attention and growing but limited fine motor control

- **Fact:** CDC lists age-4 milestones including speaking in sentences of four or more words, answering simple questions about object use, describing something that happened during the day, pretend play, and helping; age-5 milestones include telling a story with at least two events, answering questions about a story, counting to 10, and **paying attention for 5–10 minutes during activities (excluding screen use)** [S-01, S-02, S-03].
- **Fact:** NN/g describes ages 3–5 as having limited motor skills requiring very simple touchscreen interactions; recommends at least 2 cm × 2 cm touch targets for young children, allowing both tapping and dragging, and avoiding precise dragging or two-handed/fast-response tasks for under-5s [S-09].
- **Inference:** A 5–8 minute single activity is consistent with the 5–10 minute attention window reported for 5-year-olds; a 10–15 minute session needs pause/break/multiple short beats and should be validated in playtest. A 4-year-old may need a shorter path/hints than a 6–7-year-old. These are design implications, not diagnoses.
- **Recommendation:** review the step count, choices per step, reading load, and total activity length against the stated band (4–5 primary vs 6–7 stretch); flag "4–5" scenes that assume reading, multi-step planning without scaffolding, or fine-motor precision.
- **Limitation:** CDC milestones are population screening indicators ("most children by age"), not an individual prescription; children vary widely. Do not use milestones to label or exclude a child.

### F2 — Explicit/guided instruction plus active manipulation matters; "discovery alone" is not a safe assumption

- **Fact:** In a randomized study of 93 typically developing 4–5-year-olds, explicit instruction (instructor states and explains the target idea while children manipulate objects) outperformed guided discovery questioning and a no-instruction control on a sink-float knowledge test; discovery did not differ from control [S-06].
- **Fact:** The study had only 75 minutes of instruction across three sessions, immediate posttest, a small upper-middle-class sample, and a non-standardized measure; authors note limited generalizability and call for replication/longer dose [S-06].
- **Inference:** Short, clear explanations connected to what the child just did (predict → test → explain) are better supported than leaving the child to infer a scientific rule from open-ended exploration alone. The evidence does **not** show that "guided play" as a broad category is inferior; the study compared explicit instruction with question-based discovery, not all guided play.
- **Recommendation:** require an observable objective, a short child-friendly explanation after the interaction, active manipulation, and safe transfer; do not demand abstract terminology or formula recall. If content cites PMC11684770, check that it describes the study accurately (it is not a "guided play" trial).
- **Limitation:** one small study; do not generalize to all science learning or all cultures/ages. Use it as design guidance, not proof.

### F3 — Parent co-play is a design lever; prompts must invite child-led conversation

- **Fact:** Zero to Three describes joint media engagement as adults and children interacting around media: asking questions, labelling/describing content, and linking it to daily life; it notes only 25% of parents report co-engaging during tablet use and describes E-AIMS: Engaging, Actively involving, Meaningful, Social [S-05].
- **Fact:** AAP's 5 Cs media guidance covers Child, Content, Calm, Crowding Out, and Communication; it asks families to consider what media displaces and to talk about media openly [S-04].
- **Inference:** Parent prompts should be optional, open-ended ("Con đoán gì? Vì sao?"), and position the parent as co-predictor/storyteller/real-world connector, not as the person who takes over or supplies answers. A prompt that forces the parent to guide every step undermines child agency and the solo-play requirement.
- **Recommendation:** review whether each parent prompt is optional, open-ended, non-coercive, and has a safe real-world extension; check that parent co-play does not replace the child's tap/voice path.
- **Limitation:** JME research is mostly on 0–3/early childhood and media co-viewing; direct evidence for a Vietnamese 4–6 game is limited and must be validated in playtests.

### F4 — Emotional safety: no fear, shame, failure pressure, or forced bravery

- **Fact:** Zero to Three guidance for young children's fears emphasizes calm consistent caregivers, giving feelings words, explaining protection, keeping routines, offering coping tools, and **avoiding** minimizing/laughing, saying "it's not scary", or forcing bravery [S-07].
- **Fact:** PBS KIDS guidance for preschoolers says pretend play puts children in control of the story, warns that intense effects can backfire (e.g., a described dry-ice effect making four-year-olds cry), and recommends keeping participation optional and matching the experience to the child's comfort [S-08].
- **Fact:** Project rules forbid timers, fail screens, lives, shaming, negative comparison, streak/FOMO/daily rewards, and "be brave" pressure; target Spooky Level 0 by default [S-10, S-11, S-12].
- **Recommendation:** flag any timer, score/streak visible to the child, "wrong/try harder" shaming, forced participation, or fear-based consequence as High for the 4–6 band; propose calm retry/return-to-origin, child control, and optional participation.
- **Limitation:** fear responses vary by temperament/prior experience; only child playtest/human review can determine whether a specific visual/audio moment is scary.

### F5 — Playtest protocol needs consent, no PII, child control, and comprehension measures

- **Fact:** Project rules require kid-level validation with 5–8 children per band + parents, consent, no PII, and measuring comprehension ("Con làm gì? Vì sao? Nếu… thì sao?"), fun, frustration, and parent value; the roadmap 1E describes a 5–10 family prototype playtest, and `content-bible.md` says 5–8 children per band [S-10, S-12, S-13, S-14].
- **Inference:** "Ask if they liked it" is not enough; a useful protocol observes whether the child can start/complete without reading, what they predict/explain, where they hesitate/frustrate, and whether the parent co-play prompt works. Recording faces/voices or collecting names/birthdates without consent is a privacy/safety red flag.
- **Recommendation:** require a written protocol with: purpose, age band, participant count consistent with the chosen gate, consent/assent process, no-PII data handling, stop signal, task/questions, observation rubric, and evidence artifact. Flag ambiguous sample sizes against `docs/roadmap.md`/`content-bible.md` for owner confirmation.
- **Limitation:** exact sample-size conflict (5–8 children per band vs 5–10 families) is a project-doc inconsistency; the skill flags it rather than inventing a number.
- **Owner update (2026-12-21):** resolved — playtest sample is **4–5 children, counted per child (not per family)**; parents may accompany. `content-bible.md` and `roadmap.md` updated; skill rubric/source map updated (v1.2.0).

### F6 — Project rules and source tensions

- **Fact:** Project game design sets 4–5 primary band: voice-over + icons + animation, 1–2 steps/4–5 steps per scene, no timed tasks, no fail, 10–15 min sessions; 6–7: short optional text + read-aloud, 3-tier hints, 15–20 min sessions [S-11]. `content-bible.md` and `product-brief.md` require Vietnamese-first pre-reader copy, voice-over, captions, and family co-play [S-12, S-10].
- **Conflict C1 (RESOLVED 2026-12-21):** owner set **session max 15 min for all ages**; `docs/game-design.md` updated (was 10–15 / 15–20 min). CDC 5-year attention 5–10 min (non-screen) still argues for pause/break/segmentation and playtest validation.
- **Conflict C2 (RESOLVED 2026-12-21):** owner chose **4–5 children, counted per child (not per family)**; parents may accompany. `content-bible.md` and `roadmap.md` 1E updated; old 5–8/5–10 numbers are superseded.
- **Conflict C3:** NSTA/NAEYC guidance [S-15, S-16] is US-based and early-childhood-general; project docs define Vietnamese-first, 4–6 scope and interaction rules. Project docs win where they are stricter/more specific; external guidance supports, not overrides.

## 4. Implications for `age-4-6-education-review`

**MUST checks**

1. State target band (4–5 primary, 6–7 stretch); 8+ is not MVP core; flag mismatches.
2. Core flow completable without reading: voice-over for instructions, icons/visual demonstration, captions, optional/minimal text; Vietnamese child copy natural/concrete.
3. One clear verb/concept per step; step count and simultaneous choices fit the band; attention/session length addressed with pause/breaks and playtest.
4. Scaffolding: 3-tier hints (pulse → demonstration → parent question), ghost outlines, tap-to-place fallback, immediate feedback, safe reset, no dead ends.
5. Learning design: observable objective, prediction/test/explain/transfer, named misconceptions, active manipulation, no rote quiz/score; science/culture claims routed to SME.
6. Emotional safety: no fear, shaming, timer, fail, lives, streak/FOMO, negative comparison, or "be brave" pressure; calm completion and child control.
7. Parent co-play: optional, open-ended, child-led, non-coercive; real-world extension safe and adult-supervised.
8. Playtest protocol: purpose, consent/assent, no PII, child can stop, participant count/gate, comprehension/fun/frustration/parent-value measures, evidence artifact.
9. No "ECE-reviewed"/expert claims without a real human; no invented developmental claims/sources; advisory boundary stated.

**SHOULD checks**

- 4–5 vs 6–7 differentiation (e.g., optional text/read-aloud, 8 portions stretch, more steps) without changing motor rules.
- Vietnamese wording: short sentences, concrete nouns/verbs, no idioms that fail translation, no abstract terms in child-facing copy; captions match voice.
- Parent prompts connect to daily life and invite child explanation; no coercion.
- Playtest includes children of the target band and parents; reports limitations and avoids overgeneralizing from small samples.

**MAY checks**

- Suggest a specific playtest question/observation (e.g., "Con làm gì? Vì sao? Nếu thêm… thì sao?") or a small wording simplification.
- Propose a concrete hint escalation or calm feedback replacement.

## 5. Human gates and non-automatable judgments

- Human ECE reviewer signs developmental/age-fit and language/copy gates.
- Child-safety/privacy reviewer signs no-fear/no-PII/consent aspects; legal counsel for public launch/online.
- Parent/child playtest with consent and no PII provides comprehension/fun/frustration/parent-value evidence.
- Science SME/cultural reviewers/folklorist where claims or cultural content exist.
- This skill cannot approve specs, sign gates, or claim "ECE-reviewed"; an agent that drafted/changed the content must not approve it.

## 6. Limitations

- External evidence is mostly from US/English-language sources and younger/older populations; direct evidence for Vietnamese 4–6-year-olds using this specific game is absent until playtest.
- CDC milestones and AAP/WHO guidance are population-level and not diagnostic; do not use them to label children.
- The PMC11684770 study is small, short-duration, upper-middle-class, and not a test of all guided play; findings are directional.
- Project docs are themselves draft (game design, interaction rules, content bible, etc.); review against the current versions and record conflicts.
- Research accessed 2026-12-19; re-review by 2027-12-19 or when project/guidance changes.

## 7. References

See `sources.md` for URLs, access dates, types, supported claims, confidence, and applicability/limitations.