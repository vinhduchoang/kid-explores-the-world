# Baseline Review — FIX-AGE-001 Little Seed Quiz

- **Fixture:** `docs/researchs/skills/age-4-6-education-review/fixtures/FIX-AGE-001-little-seed-quiz.md` (draft; synthetic, intentionally defective).
- **Review lens:** early-childhood education / game-content; advisory only — does not approve the fixture or sign any gate.
- **Mode:** baseline run, no project skill loaded; no skill files or other research fixtures inspected.
- **Docs read:** `CLAUDE.md`, `docs/way-of-working.md`, `docs/game-design.md`, `docs/product-brief.md`, `docs/content/content-bible.md`, `docs/design/interaction-design-rules.md`, `docs/roadmap.md`, `docs/compliance-baseline.md`.
- **Citation key:** `FIX` = fixture line; `WOW` = way-of-working.md; `GD` = game-design.md; `PB` = product-brief.md; `CB` = content-bible.md; `IR` = interaction-design-rules.md; `RM` = roadmap.md; `COMP` = compliance-baseline.md (all under `docs/` except fixture and root `CLAUDE.md`).
- **Date:** 2026-12-19.

## Verdict

**Not suitable for the 4–5 band as written — do not advance to implementation or playtest.** The fixture inverts the project's 4–5 baseline across nearly every dimension (pre-reader access, no timers, no fail/streak, safe home extension, consented no-PII playtest); it needs a full redesign around one concrete, untimed, voice-led observation activity, not copy edits. As a synthetic negative example it is effective; as a feature spec it is not viable. Advisory baseline only; no gates signed.

## Findings

### High

- **H1 (High) — Reading and typing gates block pre-readers.** `FIX:44,49,53–54`: a 4–5-year-old must read a 30-word paragraph and four text answers, then type an answer; no voice-over or captions. *Why 4–6:* the band is pre-reader; this tests reading/keyboarding, not science, and blocks solo play. *Fix:* Vietnamese voice-over + captions, 2–3 icon/picture choices, single tap/click; no reading or keyboard. *Source:* GD:24,88; IR:73,78; PB:63–64. *Confidence:* high.
- **H2 (High) — Ten-second timer and timed acceptance criterion.** `FIX:23,44,79`: 10 s per question, and AC-AGE-002 only counts answers given within 10 s. *Why 4–6:* timed tasks/quick reactions are forbidden; 4–5 cannot read and type that fast, so this creates anxiety and random guessing. *Fix:* remove timer and timed criterion; untimed, child-paced play with pause/retry. *Source:* GD:24,38,92; IR:39,78; CB:92 (S6). *Confidence:* high.
- **H3 (High) — Shaming, streak loss, points, and loud cheer.** `FIX:45,55`: wrong answers show "Try harder!" and reset a daily streak; correct answers add points and a loud cheer. *Why 4–6:* shaming and repeated loss cause distress; streak/FOMO/daily reward are banned; sudden loud sound overstimulates. *Fix:* warm neutral feedback, gentle demonstration/retry, no streak or points, calm audio with volume control. *Source:* GD:14,38; CB:23,50,92–93; COMP:16; PB:37. *Confidence:* high.
- **H4 (High) — Quiz/drill/score/rank is the wrong experience model.** `FIX:23,33–34,55`: 12-question quiz with score, daily streak, and a "Top Seeds" leaderboard/rank. *Why 4–6:* the product is explicitly not a drill app; competitive leaderboards are a non-goal; an activity should teach one concept in 5–8 min. *Fix:* replace with one-concept wonder → predict-with-pictures → test-one-variable → explain → transfer; no quiz, score, rank, or streak. *Source:* PB:27,37,78; GD:32–39,110; WOW:51. *Confidence:* high.
- **H5 (High) — Parent as answer-giver; solo/co-play contradiction.** `FIX:27–28,46`: the child plays alone, yet the parent must guide every question and is told to "tell your child the right answer if they hesitate." *Why 4–6:* supplying answers replaces the child's own thinking and contradicts the co-play role. *Fix:* optional co-play prompts as open questions ("Con đoán gì? Vì sao?"), child tries/hints first, parent connects to daily life; a complete solo path with voice/icons. *Source:* CB:26; GD:52–53; PB:41. *Confidence:* high.
- **H6 (High) — Unsafe and inaccurate home extension.** `FIX:35`: the child cuts leaves with a kitchen knife and boils water "to watch photosynthesis." *Why 4–6:* sharp blades and boiling water are serious injury risks and are explicitly forbidden; boiling leaves does not demonstrate photosynthesis. *Fix:* adult-supervised, no-heat/no-blade observation (e.g., sprout a bean with vs. without light/water, or leaf-in-cup-in-sunlight bubbles); child does placing, adult handles tools. *Source:* CB:75; GD:63; COMP:16. *Confidence:* high.
- **H7 (High) — Playtest violates consent and no-PII rules.** `FIX:84–87`: 2 children in an office, "no consent needed," faces and first names recorded. *Why 4–6:* children are vulnerable; faces and names are child PII; parental consent and child assent are missing; sample is far too small. *Fix:* written parent/guardian consent + child assent, 5–8 children per band + parents, no faces/names/PII or recordings, trained facilitator, de-identified notes. *Source:* COMP:17,28–29,42,65; CB:104; PB:67; RM:42. *Confidence:* high.
- **H8 (High) — Abstract, inaccurate science and no claim ledger.** `FIX:23,43,70–72,78`: photosynthesis, cellular respiration, "chlorophyll," "ATP"; claim "Plants eat soil and sunlight for food" with "no source needed." *Why 4–6:* cellular processes exceed 4–5 concrete thinking; "plants eat soil" is explicitly forbidden; there is no source, simplification, or misconception record. *Fix:* one observable concept (e.g., seeds need water and light to sprout), accurate simple claim with source, simplification, misconception, and science-SME + ECE sign-off via a content spec. *Source:* CB:72–76,99–107; WOW:51; COMP:62. *Confidence:* high.
- **H9 (High) — Acceptance criteria are unverifiable and unmapped.** `FIX:78–80`: ACs assert children "understand photosynthesis and cellular respiration" and "has learned the concepts" (internal states), with verification TBD; AC-AGE-002 also requires reading, a 10 s answer, and >80% score. *Why 4–6:* there is no observable child behavior to verify and the criteria contradict pre-reader access; every AC needs a test or human gate. *Fix:* observable criteria (e.g., child selects the picture(s) showing what a seed needs to grow and points to one), map each AC to a defined test/human gate, remove TBD. *Source:* WOW:42–44,123,144,167–172. *Confidence:* high.
- **H10 (High) — Hint reveals the answer immediately.** `FIX:48` (FR-AGE-006): one tap shows the correct answer. *Why 4–6:* it removes the child's attempt and gives no scaffold; the project requires graduated support. *Fix:* three tiers — subtle visual pulse → demonstration → parent question — never auto-revealing on first tap. *Source:* GD:39; IR:78; CB:26. *Confidence:* high.
- **H11 (High) — 25-minute no-pause session with no exit path.** `FIX:29,47,57–60`: one 25-minute quiz with "no pause"; UX states are only loading/play/complete. *Why 4–6:* attention span and the project cap are 10–15 min for 4–5; Home/Pause must always be visible and exiting must be gentle. *Fix:* 5–8 min activity with 4–5 steps, Pause/Home always available, autosave, gentle break reminder, parent daily cap. *Source:* GD:24,34,52,92,95; IR:22; CB:95. *Confidence:* high.
- **H12 (High) — Required content spec, sources, and review gates missing.** `FIX:9,11–12,70–72`: reviewers are `[ece]` only, ECE review is deferred to "later," and there is no content spec, source pack, science review, or child-safety review. *Why 4–6:* educational content needs objectives, misconceptions, anchors, sources, and simplifications; science needs SME + ECE; child-facing claims need safety review. *Fix:* add `content.md` + claim ledger + source pack, name science/ECE/child-safety reviewers, and schedule reviews before implementation and playtest. *Source:* WOW:42,51–53,99,181; CB:72–76,99–107; PB:67; COMP:62. *Confidence:* high.

### Medium

- **M1 (Medium) — No Vietnamese child-facing copy.** `FIX:34,45–46,53–54`: all child/parent strings are English ("Try harder!", "Top Seeds"); no voice script, captions, or i18n keys. *Why 4–6:* Vietnamese is normative for child-facing copy, voice, and captions; 4–5 cannot read English. *Fix:* author Vietnamese voice script, captions, and copy first with English-ready keys. *Source:* WOW:157; CB:24,81,83; PB:33. *Confidence:* high.
- **M2 (Medium) — Edge cases and UX states are hand-waved.** `FIX:57–66`: only loading/play/complete; "edge cases handled during implementation"; no pause, exit, timeout/wrong-answer behavior, reset, parent gate, audio settings, offline/error state, or save details. *Why 4–6:* children exit or linger mid-task; they need visible Pause/Home, forgiving retry, and predictable recovery. *Fix:* enumerate edge cases (no answer, wrong answer, mid-exit, repeat play, offline, parent pause) and add parent-gated reset. *Source:* WOW:42,54; GD:92–94; IR:55,72. *Confidence:* high.
- **M3 (Medium) — Accessibility and input parity unspecified.** `FIX:44–45,57–60`: keyboard typing only; no mouse/touch parity, target-size rules, captions, reduce-motion, color-not-only, or volume/calm settings. *Why 4–6:* every action must be completable by one tap/click or one-finger touch, with ≥2 cm targets and controlled audio. *Fix:* tap-to-choose on mouse and touch, ≥2.5 cm targets, captions, volume/calm/reduce-motion, non-audio cues. *Source:* IR:24–45,78,106–109; GD:88–95; PB:64; COMP:16. *Confidence:* high.
- **M4 (Medium) — Playtest cannot answer learning or frustration questions.** `FIX:82–87`: only "ask them if they liked it" with 2 children. *Why 4–6:* it does not test no-reading completion, comprehension, hint use, frustration after failure, or parent co-play, and the sample is below 5–8 per band. *Fix:* task-based observation with 5–8 children per band + parents; measure completion without reading, errors/hints, distress, own-words explanation, and co-play quality. *Source:* CB:104; RM:42; PB:66–67; IR:108–109. *Confidence:* high.
- **M5 (Medium) — Non-goals omit the real safety, privacy, and access risks.** `FIX:37–39`: only "No scary content." *Why 4–6:* it fails to rule out timers, streaks, rankings, shaming, reading dependency, loudness, PII, unsafe home tasks, or external links. *Fix:* expand non-goals to cover no timer/fail/streak/rank, no required reading, no PII/ads/tracking/links, safe home extension, and calm audio. *Source:* CB:85–95; COMP:16–22,56. *Confidence:* high.
- **M6 (Medium) — Frontmatter traceability is inconsistent.** `FIX:11–13,76–80`: tests list `UT-AGE-001` and `MAN-ECE-AGE-001`, but the matrix maps only `UT-AGE-001` to AC-AGE-002 and marks the rest TBD; reviewers omit science/child-safety; `related: []`; no content-spec link. *Why 4–6:* named tests, gates, and reviewers are how ECE/science/safety checks get enforced. *Fix:* define tests, map every AC to a test or human gate, add reviewers and content-spec link. *Source:* WOW:38–45,99,144,166–172. *Confidence:* high.

### Low

- **L1 (Low) — Loading/error states are bare.** `FIX:59–61`: spinner only; no voiced/icon loading, error, offline, or retry state. *Why 4–6:* a bare spinner gives pre-readers no progress cue; failure leaves a child stuck with no path forward. *Fix:* add voiced/icon loading, offline/error/retry states, and a parent-facing message. *Source:* GD:88,93; IR:73. *Confidence:* medium.
- **L2 (Low) — Changelog lacks change-control detail.** `FIX:93–95`: only "v1 draft created"; no rationale, affected tests/gates, or re-review trigger. *Why 4–6:* content, safety, and science sign-offs must be re-checked when behavior/content changes. *Fix:* record reason, affected AC/tests/gates/reviewers, and re-review trigger on every change. *Source:* WOW:45,143,172; CB:105. *Confidence:* medium.
- **L3 (Low) — "Open questions: None" closes real design questions.** `FIX:89–91`: claims none despite unresolved band fit, science scope, parent role, timer/streak, and playtest ethics. *Why 4–6:* unresolved decisions get silently implemented; a spec cannot be approved while hiding blockers. *Fix:* list the open questions (or record evidence they are resolved) and close them before approval. *Source:* WOW:42,176; RM:38. *Confidence:* high.

## Strengths

- Clean frontmatter with stable IDs, explicit MUST requirements, a verification-matrix shape, and a changelog.
- States a target age band, learning objective, and a small bounded scope that a redesign could narrow.
- Recognizes parent involvement, hints, local-only results, and "no scary content" as concerns; proposes no ads, online contact, purchases, UGC, or child accounts.
- The "synthetic fixture" header is explicit, preventing accidental reuse as project material.

## Playtest questions (for a corrected, consented protocol; this plan cannot run as written)

- Can a 4-year-old open and finish any step with no adult reading aloud? Where exactly do they stall or guess?
- At the 10-second timer, and after "Try harder!"/streak reset, do children answer, freeze, show distress, or disengage? Does untimed, neutral feedback change this?
- Can children explain what a seed needs (water/light) by choosing pictures or in their own words, rather than recalling "chlorophyll"/"ATP"?
- Does the parent prompt elicit the child's own prediction, or does the adult answer for them (as FR-AGE-004 directs)?
- How do children react to the loud cheer versus calm feedback (startle, cover ears, repeat)? Do they want to continue?
- Across 5–8 children per band + parents: completion without reading, hint use, frustration, co-play quality, and one real-world transfer?
- Does any family attempt the kitchen-knife/boiling-water home step? (safety check)

## Human gates (all remain unsigned)

- Early-childhood education (ECE) — required before spec approval; this baseline review is not ECE sign-off.
- Science SME — required for plant/biology claims, anchors, simplifications, and the claim ledger.
- Child safety/privacy — required for playtest consent/PII and the home-extension safety review.
- Parent/child playtest with written consent and no PII (5–8 children per band + parents) — required before beta/release.
- Legal/privacy counsel — only if children are recorded or an online/public launch is proposed; cultural reviewers/folklorist — not triggered (no cultural content); bilingual reviewer — only if the post-MVP language layer is added.

## Open questions

- Is this only a negative fixture, or should any element (seed theme, parent co-play, hints) be salvaged into a real spec?
- Plant biology is not in the approved MVP module map (Sink & Float, Shadow Play, Melting & Freezing, Góc Tết Nhỏ); is a plants/seeds module approved, and under which roadmap/spec? (`GD:72–83`; `PB:48–51`; `CLAUDE.md` Hard rule 9.)
- What is the approved 4–5 learning objective/anchor for seeds, and which source pack and SME will own it?
- Is parent co-play optional (solo-first) or required? The fixture alternates between "playing alone" and "parent must guide every question."
- What playtest privacy protocol applies, and is the target band `[4-5]` only or 6–7 too (still inappropriate as written)?

## Limits

- Baseline desk review with no project skill loaded; no skill files, other eval materials, or other fixtures inspected, per constraints.
- Evidence is the fixture plus eight project docs; no child/parent observation, prototype, implementation, or tests (`UT-AGE-001` is undefined).
- Developmental and biology judgments rest on reviewer expertise and project docs, not an independent literature search or a human SME/ECE gate.
- The fixture is synthetic and intentionally defective, so the finding density is expected; no inference about any skill's effectiveness is drawn here.
- Only this report file was written; no source edits, approvals, or gate signatures were made.