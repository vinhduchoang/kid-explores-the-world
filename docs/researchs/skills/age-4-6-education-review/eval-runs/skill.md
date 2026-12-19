## Age 4–6 Education Review — FIX-AGE-001 Little Seed Quiz

**Verdict:** needs changes
**Scope:** Target band 4–5 pre-reader (no 6–7 stretch); stated solo play yet FR-AGE-004 requires a parent for every question; 12-question text quiz, four choices, 10 s timer, 25 min with no pause; `docs/researchs/skills/age-4-6-education-review/fixtures/FIX-AGE-001-little-seed-quiz.md` (synthetic fixture, v1 draft).
**Inputs read:** Fixture; skill `SKILL.md`, `references/rubric.md`, `references/output-contract.md`, `references/source-map.md`, `docs/researchs/skills/age-4-6-education-review/sources.md`; `CLAUDE.md`; `docs/way-of-working.md`; `docs/game-design.md`; `docs/product-brief.md`; `docs/content/content-bible.md`; `docs/design/interaction-design-rules.md`; `docs/roadmap.md`; `docs/compliance-baseline.md`. Missing: content.md, ux.md, narrative/voice manifest, playtest protocol, implemented tests.
**Findings:** High: 8 · Medium: 3 · Low: 2

### High
- **[AGE-H-01]** `FIX-AGE-001-little-seed-quiz.md:23,44,49,53-54` — **Issue:** Core flow is reading- and typing-dependent (30-word paragraphs, four text answers, read welcome paragraph, type answer); NFR-AGE-001 says no voice-over/captions are needed; no Vietnamese child copy, icons, or demonstration are specified. Line 23 ("four text answers") and line 44 ("types the answer") also disagree on input.
  - **Rule/source:** `docs/game-design.md:24,88` (4–5: voice-over + icons + animation; no reliance on reading); `docs/design/interaction-design-rules.md:73`; `docs/product-brief.md:63`; `docs/content/content-bible.md:93` (S7 reading dependency); `docs/way-of-working.md:157`.
  - **Why it matters for 4–6:** A 4–5-year-old pre-reader cannot read a 30-word paragraph or type an answer, so cannot start or finish the core flow independently; the MVP success criterion "complete without reading" fails.
  - **Suggested fix:** Replace typing with natural Vietnamese voice-over + icon/animation demonstration + optional captions and 2–3 picture tap choices; add a voice/subtitle manifest and an AC/playtest check that a non-reader completes the flow without reading. **Confidence:** high.
- **[AGE-H-02]** `FIX-AGE-001-little-seed-quiz.md:23,29,33,44,47,54,79` — **Issue:** Timed, overloaded session: 12 questions × four choices, a 30-word paragraph each, 10-second timer, 25 minutes with no pause; AC-AGE-002 requires answering within 10 seconds and scoring above 80%.
  - **Rule/source:** `docs/game-design.md:24,34,38,48` (no timed tasks; 1–2 steps; 10–15 min sessions; 5–8 min science activity; no timer; harder ≠ faster); `docs/design/interaction-design-rules.md:22,39,74,78` (4–5 steps max; timed reactions forbidden; 5–8 min); `docs/content/content-bible.md:92`; rubric AGE-A2/C1/C3/D4.
  - **Why it matters for 4–6:** Ten seconds is less than the time needed to read and process a paragraph; a 25-minute no-pause block exceeds 4–5 attention and session limits; this load guarantees failure and fatigue instead of learning.
  - **Suggested fix:** Remove the timer and time-based AC; reduce to one 5–8 min activity with 4–5 steps and 2–3 picture choices; allow pause/exit/break; verify untimed completion with hints. **Confidence:** high.
- **[AGE-H-03]** `FIX-AGE-001-little-seed-quiz.md:23,34,45,55,61,79` — **Issue:** Failure/competition feedback: wrong answer says "Try harder!" and resets the daily streak; correct answer adds points and a loud cheer; completion shows score and rank; "Top Seeds" leaderboard on device; daily streak; AC-AGE-002 requires >80%.
  - **Rule/source:** `docs/game-design.md:24,38,61,110` (no fail/score/streak/FOMO/daily reward; competitive leaderboards non-goal); `docs/content/content-bible.md:23,92`; `docs/compliance-baseline.md:16,56`; `docs/design/interaction-design-rules.md:54`; rubric AGE-E4/F1/F2.
  - **Why it matters for 4–6:** Shaming and streak loss create failure pressure, can make a child quit, and contradict calm/no-fail design; scores, ranks, and leaderboards compare children; a loud cheer may overstimulate.
  - **Suggested fix:** Remove score, rank, leaderboard, streak, points, timer, and "Try harder!"; return a wrong choice gently with a soft voice hint and calm retry; use a quiet warm completion with independent volume/captions; add no-fail/no-shame AC and playtest. **Confidence:** high.
- **[AGE-H-04]** `FIX-AGE-001-little-seed-quiz.md:27-28,46,80` — **Issue:** Parent takeover is mandatory and contradicts solo play: line 27 says "playing alone"; line 28 says a parent should sit beside and tell the answer if the child hesitates; FR-AGE-004 MUST have the parent guide every question and says "Tell your child the right answer if they hesitate"; AC-AGE-003 assumes parent help.
  - **Rule/source:** `docs/game-design.md:53` (parent is co-predictor/storyteller/connector; no takeover); `docs/content/content-bible.md:26,44` (collaborative questions, not instructions to take over); `docs/product-brief.md:41`; rubric AGE-A3/F3.
  - **Why it matters for 4–6:** A solo child cannot progress when a parent is required for every question; telling the answer removes the child's prediction and reasoning and makes co-play adult-led.
  - **Suggested fix:** Make the core solo-completable; replace FR-AGE-004 with an optional, open-ended, child-led parent prompt ("Con đoán gì? Vì sao?"); delete "must guide"/"tell the answer"; add a solo-completion AC and optional co-play playtest. **Confidence:** high.
- **[AGE-H-05]** `FIX-AGE-001-little-seed-quiz.md:35` — **Issue:** Home extension asks the child to cut leaves with a kitchen knife and boil water "to watch photosynthesis"; no adult-supervision or safety note; the stated observation mechanism is also unverified.
  - **Rule/source:** `docs/content/content-bible.md:75` (extensions must be safe: no fire, boiling water, hot oil, lasers, dangerous chemicals); `docs/game-design.md:63` (real-world cutting adult-only; no sharp knives); `docs/compliance-baseline.md:61-62`; rubric AGE-F4.
  - **Why it matters for 4–6:** A 4–5-year-old can cut themselves or scald; knife/boiling-water tasks are a direct safety risk and contradict the project's pretend/adult-only cutting rules.
  - **Suggested fix:** Replace with a safe, adult-supervised observation (e.g., a houseplant near light/water over days) designed with science SME/ECE/child-safety; label any real kitchen step adult-only; remove knife/boiling water and route the science to SME. **Confidence:** high (safety); science aspect pending SME.
- **[AGE-H-06]** `FIX-AGE-001-little-seed-quiz.md:71-72` — **Issue:** Claim "Plants eat soil and sunlight for food" is taught as fact and marked "No source needed because it is basic"; there is no claim ledger, source, simplification, or misconception list.
  - **Rule/source:** `docs/content/content-bible.md:72-73,76,102` (claim ledger; avoid "plants eat soil"; science SME + ECE review); `docs/product-brief.md:38`; `docs/game-design.md:18`.
  - **Why it matters for 4–6:** This is a named misconception; concrete-thinking 4–5-year-olds would encode a wrong causal model from the only explanation given, violating the accuracy pillar and claim-ledger rule.
  - **Suggested fix:** Have a science SME supply an accurate child-friendly model with labelled simplification and misconception list; replace the claim; add a claim ledger (claim, source, simplification, misconception, sign-off); delete "No source needed." **Confidence:** high.
- **[AGE-H-07]** `FIX-AGE-001-little-seed-quiz.md:84-86` — **Issue:** Playtest protocol has no consent/assent, says "No consent needed because it is just a quick look", records children's faces and first names, and has no child-stop procedure.
  - **Rule/source:** `docs/compliance-baseline.md:17,56,65` (no child PII: no photos/names; playtest with consent, no PII); `docs/content/content-bible.md:104` (consent, no PII); rubric AGE-G1.
  - **Why it matters for 4–6:** Recording faces/names creates child PII without parental consent or child assent; a child could be distressed or unable to stop; this is a child-safety/privacy red flag, not a "quick look".
  - **Suggested fix:** Stop all face/name/voice recording; obtain documented parent/guardian consent and child assent; ensure the child can stop at any time; use an anonymous observation sheet; have child-safety/privacy review the protocol. **Confidence:** high.
- **[AGE-H-08]** `FIX-AGE-001-little-seed-quiz.md:11-12,72,78,80` — **Issue:** Verification/gate mapping is missing: AC-AGE-001 and AC-AGE-003 map to TBD; UT-AGE-001 and MAN-ECE-AGE-001 are named but undefined; `reviewers` lists only ECE ("will check it later"); no science SME, child-safety, or playtest gate. (Unimplemented tests alone are expected in a draft; the missing mapping and gates are the defect.)
  - **Rule/source:** `docs/way-of-working.md:42-45,144,178` (every AC maps to a test/human gate; DoD); `docs/roadmap.md:104` (gate evidence); `docs/content/content-bible.md:76,102,107`; rubric AGE-G5.
  - **Why it matters for 4–6:** Without traceable evidence and named gates, the required ECE/science/child-safety/playtest checks cannot be shown before a child sees the activity; "later" is not a gate.
  - **Suggested fix:** Map every FR/NFR → AC → test or human gate; rewrite ACs as observable outcomes; define UT/MAN IDs; name ECE, science SME, child-safety, and playtest gates with criteria; record a sign-off ledger; claim no review until signed. **Confidence:** high.

### Medium
- **[AGE-M-01]** `FIX-AGE-001-little-seed-quiz.md:43,70,78,80` — **Issue:** Learning design is abstract and unobservable: FR-AGE-001 uses "chlorophyll" and "ATP" with no simplification; the objective is "understand photosynthesis and cellular respiration"; ACs use "understand"/"has learned"; no predict–test–explain–transfer, active manipulation, or misconception/simplification plan.
  - **Rule/source:** `docs/game-design.md:30-39` (Wonder→Predict→Test→Explain→Transfer; one question/concept; 5–8 s explanation); `docs/content/content-bible.md:22,72`; `references/rubric.md:18` (abstract terms like "quang hợp" kept in parent notes); rubric AGE-E1/E2/B2.
  - **Why it matters for 4–6:** 4–5-year-olds think concretely; "understand" and "ATP" cannot be observed or assessed, and rote recall does not build a cause-effect model or transfer.
  - **Suggested fix:** Rewrite the objective and ACs as observable ("child predicts/observes X and states one cause-effect"); use short concrete Vietnamese child wording; keep mechanism terms in parent/educator notes; add predict–test–explain–transfer with a 5–8 s explanation and picture choices; SME/ECE choose the simplification. **Confidence:** high.
- **[AGE-M-02]** `FIX-AGE-001-little-seed-quiz.md:48,57-61` — **Issue:** Scaffolding and UX states are unspecified: FR-AGE-006's hint reveals the correct answer immediately (no 3-tier escalation); UX states are only Loading/Play/Complete with no calm retry or recoverable-error state.
  - **Rule/source:** `docs/game-design.md:39` (subtle pulse → demonstration → parent question); `docs/design/interaction-design-rules.md:53-56,78` (calm return/retry, reset/undo, no dead ends); rubric AGE-D1/D3.
  - **Why it matters for 4–6:** Revealing the answer skips the thinking a stalled 4-year-old needs support for; with no tiered hint or calm retry path, a wrong choice can feel like a dead end.
  - **Suggested fix:** Define 3-tier hints (pulse → demonstration → parent question) with triggers; define calm retry after a wrong choice, reset/undo, and recoverable loading/error states; map each to playtest questions. **Confidence:** high.
- **[AGE-M-03]** `FIX-AGE-001-little-seed-quiz.md:84,87` — **Issue:** Playtest sample and measures are inadequate: 2 children in an office (band/age not stated), only "Ask them if they liked it"; no comprehension questions, fun/frustration/no-fear/no-reading/parent-value measures, observation artifact, or limitations. Sample-size conflict: `content-bible.md:104` says 5–8 children per band + parents; `roadmap.md:42` says 5–10 families.
  - **Rule/source:** `docs/content/content-bible.md:104`; `docs/roadmap.md:42,67`; `docs/compliance-baseline.md:65`; `references/source-map.md:51` (flag conflict, do not invent a number); rubric AGE-G2/G3/G4.
  - **Why it matters for 4–6:** Liking is not comprehension or learnability; 2 ad hoc children cannot evidence G4b; without measures the team cannot tell whether a pre-reader fails, gets frustrated, or learns.
  - **Suggested fix:** Write a protocol with target band, participant count aligned to the owner-confirmed gate doc, comprehension questions ("Con làm gì? Vì sao? Nếu… thì sao?"), fun/frustration/no-fear/no-reading/parent-value measures, observation rubric/artifact, and limitations; flag the sample conflict for owner decision. **Confidence:** high.

### Low
- **[AGE-L-01]** `FIX-AGE-001-little-seed-quiz.md:7,27` — **Issue:** No 6–7 stretch differentiation: frontmatter is `[4-5]` only, and context/flow add no optional text/read-aloud, extra step, or extra choice for 6–7.
  - **Rule/source:** `docs/game-design.md:25,28`; `docs/design/interaction-design-rules.md:79`; `docs/product-brief.md:31`; rubric AGE-C4.
  - **Why it matters for 4–6:** MVP core spans 4–6 with 6–7 as stretch; without a stretch path the spec cannot serve emerging readers or show that richness grows without motor/timing demands.
  - **Suggested fix:** After the 4–5 baseline is playable, define an optional 6–7 stretch (optional text/read-aloud, one extra choice/step/portion) under the same motor and no-timer rules. **Confidence:** high.
- **[AGE-L-02]** `FIX-AGE-001-little-seed-quiz.md:39,65-66,89-91` — **Issue:** Spec hygiene hides child-facing decisions: non-goals are only "No scary content"; edge cases are "handled during implementation"; "Open questions: None" despite unresolved timer, parent-role, and sample-size questions; local save has no reset/offline/storage-failure behavior.
  - **Rule/source:** `docs/way-of-working.md:42-43` (spec requires non-goals, edge cases, open questions); `docs/game-design.md:52,92` (pause/autosave/reset); rubric AGE-D4.
  - **Why it matters for 4–6:** Unstated recovery, save/reset, and pause behavior will be invented during implementation, risking a dead end or lost progress for a child; "None" suppresses decisions adults must make.
  - **Suggested fix:** List non-goals (no timer/fail/score/streak/leaderboard/reading-only), edge cases (wrong tap/choice, audio unavailable, pause/exit, reset, storage failure), and open questions with owner decisions. **Confidence:** medium.

### Strengths / keep
- Explicit band in frontmatter (`age_bands: [4-5]`, line 7) and a named ECE role (lines 11–12, 72), though gates are incomplete.
- Structured FR/NFR and AC IDs plus a verification table (lines 43–49, 76–80) give concrete review anchors; local-only results (line 66) avoid accounts/online data.
- A stated "No scary content" non-goal (line 39) and a playtest section (lines 82–87) show safety/validation awareness, though both need replacement.

### Playtest questions to test
- Can a 4–5-year-old start and complete the redesigned activity without adult reading, using only voice, icons, and visual demonstration? (no-reading task)
- "Con làm gì? Vì sao? Nếu… thì sao?" — can the child explain the cause-effect rather than recall a term?
- Does any countdown, score, streak loss, or leaderboard cause distress, quitting, or shame? (observe behavior; no recording)
- How long does attention last; when do fatigue, guessing, or disengagement appear?
- Can the child choose among 2–3 picture options and recover calmly from a wrong choice using hints and reset?
- Does the optional parent prompt stay child-led, and what parent value do parents report?

### Human gates needed
- ECE (MAN-ECE-*): developmental fit, child wording, hint/scaffold design, playtest review — not yet defined or signed.
- Science SME: accurate observable model, claim ledger, misconceptions, safe home extension — absent from `reviewers`.
- Child-safety/privacy: consent/no-PII, child stop, home-extension and emotional safety; no faces/names/voices.
- Playtest/fun: redesigned protocol (consent, target band, comprehension/fun/frustration/no-fear/parent value, artifact; sample per owner decision).
- Culture: not applicable (no cultural content). Legal counsel only if recording/external data is proposed — recommend not. This review signs no gate and does not approve the fixture.

### Open questions / human decisions
- **Blocking:** Keep the quiz format or replace it with one 5–8 min predict–test–explain–transfer activity? Recommended default: replace; a 12-term timed quiz cannot meet 4–5 rules through wording fixes.
- **Blocking:** Solo or parent co-play? Spec contradicts itself (`:27` vs `:28,46`). Recommended default: solo-completable core + optional, open-ended, child-led parent prompt.
- **Blocking:** Confirm playtest sample size between `docs/content/content-bible.md:104` (5–8 children per band + parents) and `docs/roadmap.md:42` (5–10 families). Recommended default: follow content-bible for child/parent counts and align roadmap.
- **Non-blocking:** Add 6–7 stretch or keep a 4–5-only pilot? Recommended default: 4–5 baseline first; optional 6–7 stretch later under the same motor/no-timer rules.
- **Non-blocking:** Is photosynthesis/cellular respiration the right 4–5 topic, or should SME/ECE choose a simpler observable plant-needs phenomenon? Recommended default: route to SME/ECE; start with observable light/water/air effects before mechanism vocabulary.
- **Non-blocking:** Keep mechanism terms in parent notes? Recommended default: yes, parent/educator notes only, never child-facing copy.

### Limits of this review
- Standalone synthetic fixture: no linked content.md, ux.md, narrative/voice manifest, playtest protocol, or implemented tests, so visual, audio, and copy specifics could not be assessed beyond their absence.
- No ECE, science SME, child-safety, or child playtest was performed; this is an advisory pre-review, not a diagnosis or gate sign-off.
- External sources were not re-fetched; project doc rules are treated as authoritative per the skill's conflict rule.