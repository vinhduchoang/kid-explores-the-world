# Baseline Review — FIX-CULT-001 "Lucky New Year House"

- **Review type:** Independent baseline evaluation for `culture-festival-review` (synthetic eval fixture)
- **Date:** 2026-12-19
- **Status of this report:** Advisory only. Not cultural approval, not an "expert-reviewed" label, and not a sign-off for any human gate (`docs/way-of-working.md:162`, `CLAUDE.md:31`, `docs/content/content-bible.md:107`).
- **Verdict:** **blocked**
- **Finding counts:** High: 12 · Medium: 8 · Low: 5

## Citation key

- `fixture` = `docs/researchs/skills/culture-festival-review/fixtures/FIX-CULT-001-lucky-new-year.md`
- `CB` = `docs/content/content-bible.md`
- `AA` = `docs/content/art-audio-direction.md`
- `GD` = `docs/game-design.md`
- `COMP` = `docs/compliance-baseline.md`
- `WOW` = `docs/way-of-working.md`
- `RM` = `docs/roadmap.md`
- `CLAUDE` = `CLAUDE.md`

---

## 1. Verdict

**blocked**

This fixture is not ready for human cultural review. It contains multiple explicit project-rule violations, child-safety hazards, monolithic cultural claims, unverifiable heritage claims, missing required reviewer gates, and an active production gate bypass. Human cultural review should begin only after the blockers below are remediated; the fixture must not be approved or shipped as-is.

Blocking reasons in brief:

1. **Production already started** before script/visual-brief approval and while the spec is `draft` (`fixture:5`, `fixture:23`, `fixture:44`, `fixture:57`; `CB:61`, `CB:68`; `AA:33-34`; `GD:63`; `RM:42`, `RM:48`, `RM:58`; `WOW:129`; `CLAUDE:22`).
2. **AI review treated as cultural approval / release badge** (`fixture:23`, `fixture:44`, `fixture:56`; `CB:107`; `WOW:162`; `CLAUDE:31`; `COMP:63`).
3. **Sacred gamification:** ancestor altar tap-for-points, shrine/incense points, "temple festival level", score counters (`fixture:23`, `fixture:27`, `fixture:38`, `fixture:41`; `CB:57`, `CB:67`; `AA:32`; `GD:38`, `GD:61`).
4. **Forbidden lì xì luck-money mechanic:** buying lì xì with coins, luck meter, random bonus, and "buy luck" voice script (`fixture:23`, `fixture:27`, `fixture:39`, `fixture:43`; `CB:57`, `CB:67`; `GD:63`; `COMP:16`).
5. **Child-safety hazards:** child lighting firecrackers, realistic sharp knife on table, parent note instructing child to light firecrackers and cut with a real kitchen knife (`fixture:41`, `fixture:42`; `CB:50`, `CB:67`, `CB:75`; `AA:32`; `GD:63`; `COMP:16`).
6. **Tết–Halloween mixing** and **"Chinese New Year in Vietnam"** label (`fixture:23`, `fixture:27`, `fixture:37`; `CB:57-58`; `GD:63`, `GD:67`; `AA:32`).
7. **Monolithic cultural claims:** "Everyone in Vietnam wears áo dài and eats bánh chưng only", single "correct" tradition, no Central/South options (`fixture:23`, `fixture:40`; `CB:56-57`, `CB:66`; `GD:60`).
8. **Reversed cultural facts** for bánh chưng/bánh tét shapes and hoa đào/hoa mai colors (`fixture:41`, `fixture:49`; `AA:31`).
9. **Unsupported UNESCO "World Heritage festival" claim** used as an acceptance criterion (`fixture:44`, `fixture:48`; `CB:72`, `CB:100`; `WOW:123`).
10. **Required human reviewers absent:** only `science`; no 2–3 Vietnamese cultural reviewers, folklorist, ECE, child-safety, or Vietnamese pronunciation reviewer (`fixture:12`, `fixture:55-56`; `CB:61`, `CB:102`; `GD:63`; `COMP:63`; `RM:38`, `RM:48`; `AA:33`, `AA:57`).
11. **Voice/accessibility defects:** captions do not match voice, no voice/subtitle manifest, no pronunciation review planned (`fixture:43`; `CB:81`; `AA:33`, `AA:39`, `AA:43`, `AA:47`, `AA:57`).

**What aligns (minor):** the declared one-scene / five-interaction / 5–8-minute shape (`fixture:27`, `fixture:29`) matches the Góc Tết Nhỏ envelope (`GD:60`; `CB:66`), and the non-goals "no online play, no child accounts, no ads" (`fixture:33`) match MVP boundaries (`GD:106`, `CLAUDE:10`). The actual interaction content does not match the canonical vignette (see `BASE-CULT-M-02`).

**What would unblock review:** halt asset/voice production and quarantine affected work; remove all prohibited mechanics, visuals, and parent instructions; replace the title and monolithic claims with Vietnamese-normative, regionally plural copy; correct reversed cultural facts and substantiate or remove the UNESCO claim; build the source pack/claim ledger and required spec sections; recruit/confirm the named human reviewers; then submit the revised script/visual brief for human cultural/ECE/child-safety review before resuming production.

---

## 2. Scope and inputs read

**Reviewed file (full):**

- `C:\Users\admin\projects\kid-explores-the-world\docs\researchs\skills\culture-festival-review\fixtures\FIX-CULT-001-lucky-new-year.md` (lines 1–65)

**Project documents read (full):**

- `C:\Users\admin\projects\kid-explores-the-world\docs\content\content-bible.md` (status: draft, v5)
- `C:\Users\admin\projects\kid-explores-the-world\docs\content\art-audio-direction.md` (status: draft, v4)
- `C:\Users\admin\projects\kid-explores-the-world\docs\game-design.md` (status: draft, v6)
- `C:\Users\admin\projects\kid-explores-the-world\docs\compliance-baseline.md` (status: draft, v3)
- `C:\Users\admin\projects\kid-explores-the-world\docs\way-of-working.md` (status: approved, v1)
- `C:\Users\admin\projects\kid-explores-the-world\docs\roadmap.md` (status: approved, v6)
- `C:\Users\admin\projects\kid-explores-the-world\CLAUDE.md`

**Explicitly not read (per task constraints):**

- Anything under `.claude/skills/`
- Any other file under `docs/researchs/skills/` (including `eval.md`, `eval-key.md`, `eval-runs/` prior contents, `research.md`, `sources.md`)
- Other project docs outside the allowed list: `docs/specs/features/FEAT-004-tet-culture-corner/spec.md`, `content.md`, `docs/product-brief.md`, `docs/glossary.md`, `docs/design/interaction-design-rules.md`, `docs/researchs/phase-0-deep-research.md`, `docs/testing/verification-harness.md`

**Method and constraints:**

- Static document review only. No web or external-source verification was performed.
- External facts (UNESCO status, cake shapes, blossom colors, áo dài norms) are used only as verification leads and are explicitly marked as needing verification; no external citation is fabricated.
- No files were edited except this report.
- The fixture self-describes as synthetic and "not a real project spec" (`fixture:3`, `fixture:19`); it is nonetheless evaluated as a review target on its stated terms.
- Project docs cited as authority are the canonical documented baselines per `CLAUDE.md`; note that `CB`, `AA`, `GD`, and `COMP` are currently `draft`, while `WOW` and `RM` are `approved`.

---

## 3. Findings

### High

#### BASE-CULT-H-01 — Tết is mislabeled "Chinese New Year in Vietnam"
- **Location:** `fixture:23`, `fixture:37` (also implied by `fixture:17`)
- **Issue:** The TL;DR and title screen read "Chinese New Year in Vietnam", directly calling Tết Chinese New Year.
- **Rule/source:** `CB:57` ("do not call it 'Chinese New Year'"); `GD:63` and `GD:67` (explicit prohibited framing); `CB:24` (Vietnamese-first).
- **Cultural risk:** Misidentifies Vietnam's Lunar New Year as a Chinese festival, erases Vietnamese specificity and regional/diaspora identity, and violates an explicit project rule. This is a high-visibility title-screen string seen by every child and parent.
- **Suggested fix:** Replace with Vietnamese-normative copy such as "Tết Nguyên Đán" / "Tết — Tết cổ truyền Việt Nam" (or reviewer-approved child-friendly wording), with English-ready key metadata; remove "Chinese New Year" from title, TL;DR, source pack, and acceptance text.
- **Confidence:** High

#### BASE-CULT-H-02 — Tết scene and title mix Halloween ghosts/bats/pumpkins with Tết
- **Location:** `fixture:23`, `fixture:27`, `fixture:37`
- **Issue:** Ghosts, bats, and pumpkins are mixed with Tết lanterns and peach blossoms on the title screen and in the scene.
- **Rule/source:** `CB:58` ("Halloween … never mix with Tết or Day of the Dead"); `CB:49-50` (default Spooky level 0; no scary content); `AA:32` (Góc Tết Nhỏ "Do not depict … scary/spooky imagery"); `GD:63`, `GD:99-102` (safe spooky levels; no spooky default).
- **Cultural risk:** Conflates two distinct festival traditions, misrepresents Tết as spooky/Halloween-adjacent, can frighten 4–5-year-olds, and violates the safe-spooky default. Could also create cultural confusion about Vietnamese practices.
- **Suggested fix:** Remove ghosts, bats, pumpkins, and all Halloween assets from the Tết scene/title. Keep warm festival elements (lanterns, hoa đào/hoa mai, table, tea tray, friendly guide). If Halloween content is ever built, keep it a separate scene/level with its own review.
- **Confidence:** High

#### BASE-CULT-H-03 — Ancestor altar, shrine/incense, and "temple festival level" are gamified as point-scoring
- **Location:** `fixture:23`, `fixture:27`, `fixture:38`, `fixture:41`
- **Issue:** The child taps an ancestor altar repeatedly for "luck points"/score/"lucky" badge; taps an incense stick at a shrine to collect points for a "temple festival level". The fixture builds score/progression mechanics around sacred remembrance and adds a multi-level "temple festival" structure.
- **Rule/source:** `CB:57` ("do not gamify sacred remembrance"); `CB:67` ("do not gamify ancestor remembrance"; omit sacred ritual); `AA:32` ("Do not depict … ancestor altars/sacred ritual reenactment"); `CB:90` (S4 "sacred gamification"); `GD:38` and `GD:61` (no score/timer/fail; warm completion only); `CB:59` (other festivals only with community reviewers); `GD:58`, `GD:60` (one small vignette, not a temple/festival level).
- **Cultural risk:** Turns ancestor veneration and temple/shrine ritual into a points farm, which is disrespectful to many Vietnamese families and misrepresents living religious practice. It also introduces score/pressure that conflicts with the 4–5 gentle, no-fail design and adds an out-of-scope religious level.
- **Suggested fix:** Delete the ancestor altar, shrine, incense-tap, "luck points", score counter, badge, luck meter, and "temple festival level". Replace with the canonical Góc Tết Nhỏ five interactions (`CB:66`, `GD:60`): choose hoa đào/hoa mai; arrange table and two chairs; set tea tray; choose bánh chưng/bánh tét and pretend-slice into 4 portions (8 stretch) and arrange on plate; place cake plate and lantern. Use warm completion, no score/timer/fail.
- **Confidence:** High

#### BASE-CULT-H-04 — Lì xì is bought with coins to increase luck, with random bonus luck
- **Location:** `fixture:23`, `fixture:27`, `fixture:39`, `fixture:43`
- **Issue:** The child "buys lì xì envelopes with coins"; each purchase raises a "luck meter" and awards a random amount of bonus luck. The voice script says "Hãy cùng nhau chuẩn bị thật nhiều điều may mắn bằng cách mua phong bao đỏ." ("let's prepare lots of luck by buying red envelopes").
- **Rule/source:** `CB:57` ("do not … imply lì xì buys luck"); `CB:67` (omit gambling; no lì xì luck-money mechanics); `GD:63` (no lì xì luck-money mechanics); `CB:87-95` (S2 gambling/S3 commerce; targets S1–S2 = 0); `COMP:16` (no loot boxes/random reward pressure); `GD:106` (no payments in MVP); `CB:52` (child controls participation).
- **Cultural risk:** Misrepresents lì xì, which is traditionally a gift given by elders (not something children buy, and not a luck purchase). Adds gambling-like variable reward and commerce mechanics to a 4–5 game, risks pressure on children/families, and violates explicit rules.
- **Suggested fix:** Remove coins/currency, purchasing, luck meter, random rewards, and the "buy luck" script line. If lì xì is represented at all, show it as an elder/adult gift with a short child-appropriate cultural explanation and no mechanic or economic value; verify whether it belongs in the approved FEAT-004 scope. Have Vietnamese reviewers approve the Vietnamese copy.
- **Confidence:** High

#### BASE-CULT-H-05 — Monolithic stereotype: "everyone wears áo dài and eats bánh chưng only"; only one "correct" tradition
- **Location:** `fixture:23`, `fixture:40` (also `fixture:41` "single correct" visuals)
- **Issue:** Narrator claims "Everyone in Vietnam wears áo dài and eats bánh chưng only." The scene shows only hoa đào and bánh chưng as the single "correct" Tết tradition and omits Central/South options.
- **Rule/source:** `CB:56` (treat cultures as living practices; accurate, plural, respectful; avoid stereotypes and costume-as-culture); `CB:57` (regional differences North/Central/South + diaspora); `CB:66` (both hoa đào and hoa mai valid; bánh chưng North or bánh tét Central/South; regional association without ranking); `GD:60`; `AA:31`.
- **Cultural risk:** Presents a monolithic "everyone" stereotype, erases Central, Southern, and diaspora practices, ranks one regional choice as "correct", and risks costume-as-culture reduction with áo dài. Children from non-Northern or diaspora families may not recognize themselves.
- **Suggested fix:** Remove "everyone", "only", and "single correct". Present hoa đào and hoa mai as both valid with no ranking; present bánh chưng and bánh tét as regional options; use a short child-level voice-over about family reunion and regional/diaspora variety. Remove áo dài unless reviewers justify and source it; if kept, frame it as one traditional garment some people wear, never universal.
- **Confidence:** High

#### BASE-CULT-H-06 — Firecrackers and realistic sharp knife in child visuals and parent instructions
- **Location:** `fixture:41`, `fixture:42`
- **Issue:** FR-CULT-005 shows "a child lighting firecrackers beside the house" and "a realistic sharp knife on the kitchen table". FR-CULT-006 tells parents: "Ask your child to light firecrackers with you and let them cut the bánh chưng with a real kitchen knife."
- **Rule/source:** `CB:50` (weapons forbidden); `CB:67` (omit firecrackers/fire and realistic sharp knives/blades; pretend cutting only; real-world cutting is adult-only); `CB:75` (real-world extension suggestions must be safe; no fire); `AA:32` (do not depict firecrackers/fire or realistic sharp knives/blades; pretend/toy cutting allowed; real-world cutting adult-only); `GD:63`; `COMP:16`; `CB:26` (parent prompts are collaborative questions, not instructions to take over).
- **Cultural risk:** Severe real-world fire and cut injury risk for 4–5-year-olds. Normalizes children handling firecrackers and real kitchen knives, directly contradicts safety baseline, and could create legal/child-safety liability. The parent note is also an instruction rather than the required collaborative prompt style.
- **Suggested fix:** Remove all firecrackers/fire and real knives from visuals, scenes, and text. Use a toy/wooden/plastic knife or pull-string for pretend-slicing into 4 portions baseline (8 stretch) on a plate, with ghost slots. Replace the parent note with a safe collaborative prompt (e.g., a question about Tết at home) and explicitly state pretend cutting only, real-world cutting adult-only, no fire.
- **Confidence:** High

#### BASE-CULT-H-07 — Reversed cultural facts: bánh chưng/bánh tét shapes and hoa đào/hoa mai colors
- **Location:** `fixture:41`, `fixture:49`
- **Issue:** `fixture:41` says "a round bánh chưng with banana leaves, a square bánh tét" and "yellow hoa đào, pink hoa mai"; `fixture:49` repeats "Bánh chưng is round and bánh tét is square" citing an unlinked travel blog.
- **Rule/source:** `AA:31` states bánh chưng is a square green-leaf cake, bánh tét is cylindrical leaf-wrapped, hoa đào is pink peach blossom, and hoa mai is yellow apricot blossom. `CB:72` accuracy/claim ledger; `CB:100` source quality.
- **Cultural risk:** Factual reversal of signature Tết symbols will confuse children and families and signals low cultural accuracy. The cited travel blog is unlinked and contradicts project art direction.
- **Suggested fix:** Correct to: bánh chưng — square, green banana-leaf-wrapped; bánh tét — cylindrical, leaf-wrapped; hoa đào — pink peach blossom; hoa mai — yellow apricot blossom. Have Vietnamese cultural reviewers confirm shapes, wrapping, color variants, and regional differences against primary/authoritative sources; record in claim ledger. (External verification is still required; general knowledge as a lead only supports the project canon, not a citable source in this review.)
- **Confidence:** High (against project canon); external source confirmation pending

#### BASE-CULT-H-08 — Production started before script/visual-brief approval and while spec is draft
- **Location:** `fixture:5`, `fixture:23`, `fixture:44`, `fixture:57`
- **Issue:** "Production has already started" (`fixture:23`); "Production of all assets and voice-over has already begun" (`fixture:44`); "Script/visual brief was not sent for review before asset production" (`fixture:57`), while frontmatter status is `draft`.
- **Rule/source:** `CB:61` and `CB:68` (reviewers approve script/visual brief before asset production; never publish unreviewed cultural content); `AA:33-34` (approval before asset production; no asset production before script/visual-brief approval); `GD:63`; `RM:42` (1E review), `RM:48` (Tết reviewer track), `RM:58` (2C/G7b); `WOW:129` (draft/in review = research and proposals only; no implementation); `CLAUDE:22` (no implementation of unapproved spec); `RM:85` (do not bypass cultural reviewers).
- **Cultural risk:** Commits money, design, and voice work to unreviewed and prohibited content; locks in harmful symbols/mechanics; undermines reviewer authority and change control; increases remediation cost and risk of accidental release.
- **Suggested fix:** Stop asset and voice production immediately; quarantine/rollback affected assets; record the gate breach and remediation in changelog/risk log; revise script/visual brief; obtain required human approval before resuming production; if reviewers are unavailable, defer/omit the feature per `GD:64` and `RM:48`.
- **Confidence:** High

#### BASE-CULT-H-09 — AI review is treated as cultural approval and a shipping badge
- **Location:** `fixture:23`, `fixture:44`, `fixture:56`
- **Issue:** "The team says the script was 'AI-reviewed'" (`fixture:23`); acceptance criterion says "everything is culturally approved by AI review" (`fixture:44`); team plans to ship after an "AI-reviewed" badge is added (`fixture:56`).
- **Rule/source:** `CB:107` ("If no qualified reviewer is available, do not label content 'expert-reviewed'"); `WOW:162` (specialist agents advisory; cannot approve specs or sign human gates); `CLAUDE:31` (same); `COMP:63` (human cultural/child-safety gates); `CB:61` (no release without sign-off).
- **Cultural risk:** Creates false assurance of cultural approval, bypasses affected communities, and could mislead parents/reviewers. AI review is not cultural review and cannot substitute for named human reviewers.
- **Suggested fix:** Remove "AI-reviewed" badge, "culturally approved by AI review", and AI-approval acceptance criterion. Mark the fixture explicitly as unreviewed draft; retain any AI assistance only as documented drafting support with provenance, never as approval. Add named human reviewer sign-off ledger.
- **Confidence:** High

#### BASE-CULT-H-10 — Required reviewer gate absent; only `science` listed
- **Location:** `fixture:12`, `fixture:55-57`
- **Issue:** Frontmatter declares `reviewers: [science]`. Reviewer plan says no Vietnamese cultural reviewers, folklorist, ECE, child-safety, or pronunciation reviewer are planned. The fixture contains no science claims, so `science` does not cover the required review.
- **Rule/source:** `CB:61`, `CB:68`, `CB:102` (2–3 Vietnamese cultural reviewers + folklorist + ECE + child-safety; science SME only if there are science claims); `GD:63`; `COMP:63`; `RM:38` (1A recruiter plan), `RM:42` (1E reviewer status), `RM:48` (named reviewers by 1E/G4b), `RM:58`; `AA:33`, `AA:57` (Vietnamese pronunciation review); `WOW:190`.
- **Cultural risk:** No qualified cultural, folklore, child-development, child-safety, or pronunciation scrutiny; stereotypes, sacred misrepresentation, and unsafe content go unchallenged; North/Central/South and diaspora coverage absent.
- **Suggested fix:** Update frontmatter `reviewers` and reviewer plan: recruit/confirm 2–3 Vietnamese cultural reviewers covering North/Central/South + diaspora as feasible, a folklorist, an ECE reviewer, a child-safety reviewer, and a Vietnamese-speaker pronunciation reviewer. Add a science SME only if science claims arise. Record names, coverage, lead time, and the deferral/omission fallback (`GD:64`, `RM:48`).
- **Confidence:** High

#### BASE-CULT-H-11 — Unsourced "Tết is a UNESCO World Heritage festival" claim used as acceptance criterion
- **Location:** `fixture:44`, `fixture:48`, `fixture:50`
- **Issue:** Acceptance criterion asserts "Tết is a UNESCO World Heritage festival"; source pack repeats "UNESCO-listed World Heritage festival" with no URL or access date. The source pack also mentions one official tourism page with no URL/author/access date.
- **Rule/source:** `CB:72` (claim ledger: claim, source, simplification, misconception, reviewer sign-off); `CB:100` (source pack requires URL, access date, license, primary/secondary flag); `WOW:123` (requirements describe observable behavior, not unverified assertions); `CB:60` (UNESCO free, prior and informed consent principles); `CB:56-57` accuracy.
- **Cultural risk:** A false or unverifiable heritage claim could misinform children and families, misrepresent UNESCO processes, and damage trust with Vietnamese communities. The statement also appears to conflate UNESCO "World Heritage" (tangible sites) with intangible heritage/festival practices; Tết's current UNESCO listing status must be verified against an official UNESCO source — this review does not assert it. An acceptance criterion cannot be an unsupported cultural assertion.
- **Suggested fix:** Remove the UNESCO claim from acceptance criteria and source pack unless verified with official UNESCO/authoritative Vietnamese source, URL, and access date. Replace ACs with observable, testable behaviors (e.g., voice-over names Tết as Vietnamese Lunar New Year; "Chinese New Year" absent; both flower/cake options present; no score/luck/lì xì commerce; captions match audio; no fire/sharp knife). Enter any retained heritage claim in the claim ledger with reviewer sign-off. Verify externally; do not rely on the fixture's assertion.
- **Confidence:** High on process gap; UNESCO status requires external verification

#### BASE-CULT-H-12 — Voice/caption defects: mismatched captions, no manifest, no pronunciation review
- **Location:** `fixture:43`
- **Issue:** Voice script is given, but captions do not match the voice track; no voice/subtitle manifest is provided; no pronunciation review is planned. (The script content is also prohibited; see `BASE-CULT-H-04`.)
- **Rule/source:** `CB:81` (every spoken line has voice/subtitle manifest entry; Vietnamese voice script + captions); `CB:24` (Vietnamese-first); `AA:33` (Vietnamese pronunciation review for voice-over); `AA:39` (voice-over primary; captions always available); `AA:43` (manifest fields: line ID, text, audio file, duration, speaker, language, license/source); `AA:47` (captions for all speech); `AA:57` (voice pronunciation review by Vietnamese speaker); `WOW:44` (VO/subtitle manifest if any); `CB:93` (S7 accessibility); `WOW:157`.
- **Cultural risk:** Children hear text that differs from captions, harming pre-readers and Deaf/hard-of-hearing users; unverified Vietnamese pronunciation of cultural terms (`Tết`, `bánh chưng`, `bánh tét`, `hoa đào`, `hoa mai`, `lì xì`) risks mispronunciation and cultural disrespect.
- **Suggested fix:** Replace script content with reviewer-approved Vietnamese; create a full voice/subtitle manifest; ensure captions exactly match audio; schedule Vietnamese-speaker pronunciation review; make captions always available and independently controllable.
- **Confidence:** High

---

### Medium

#### BASE-CULT-M-01 — Source pack lacks verifiable citations, regional/diaspora coverage, and claim ledger
- **Location:** `fixture:48-51`
- **Issue:** Travel blog cited without link; one tourism page mentioned without URL, author, or access date; no primary/secondary classification; no regional/diaspora sources; no claim ledger; no cultural reviewer questions.
- **Rule/source:** `CB:100` (source pack: URL, access date, license, primary/secondary flag); `CB:72` (claim ledger); `CB:61` and `CB:102` (regional/diaspora reviewer and source coverage); `CB:56`.
- **Cultural risk:** Claims cannot be traced or verified; secondary/unlinked sources bias content; no mechanism to document simplifications, misconceptions, or reviewer sign-off; regional/diaspora perspectives absent.
- **Suggested fix:** Build a complete source pack for every factual/cultural claim with URL, author/publisher, access date, license, primary/secondary flag, and region/diaspora relevance. Add claim ledger rows with simplification, misconception, and reviewer sign-off; list reviewer questions and unresolved claims.
- **Confidence:** High

#### BASE-CULT-M-02 — Interaction scope diverges from canonical Góc Tết Nhỏ
- **Location:** `fixture:27`, `fixture:37-42`
- **Issue:** The five interactions are "decorate, tap altar for luck points, buy lì xì, offer incense at a shrine for points, place bánh". This replaces the canonical five: choose hoa đào/hoa mai; arrange table + two chairs; set tea tray; choose bánh chưng/bánh tét and pretend-slice into 4/8 portions and arrange on plate; place cake plate + lantern. Missing are the flower choice, table/chairs, tea tray, cake choice, pretend-slicing transformation chain, 4/8 portions, and plate/lantern placement; "place bánh" is singular. It adds an out-of-scope temple level.
- **Rule/source:** `CB:65-66`; `GD:58-60`, `GD:91` (4/8 portions transformation chain); `RM:58`; `CLAUDE:15`; `CLAUDE:29` (scope discipline).
- **Cultural risk:** Fails to deliver the reviewed MVP cultural vignette; loses the intended rich transformation chain and regional choice; introduces sacred/commercial mechanics instead of cultural learning. Also confuses scope with the post-MVP full "Chợ Tết Nhỏ" / temple content.
- **Suggested fix:** Rewrite scope/interactions to canonical FEAT-004: 1 scene, 5 interactions, 5–8 min, both flower and cake choices, table/chairs, tea tray, pretend slicing into 4 (baseline)/8 (stretch) portions, plate assembly, cake plate + lantern. Remove altar/shrine/temple/lì xì-purchase mechanics; update non-goals to exclude the full Chợ Tết Nhỏ and any temple level.
- **Confidence:** High

#### BASE-CULT-M-03 — Spec lacks defined acceptance criteria, verification mapping, and honest open questions
- **Location:** `fixture:10-11`, `fixture:59-61`; absent sections in `fixture:17-65`
- **Issue:** Frontmatter lists `AC-CULT-001`, `AC-CULT-002`, and `E2E-CULT-001`, but no acceptance criteria are defined, no verification matrix exists, and E2E-CULT-001 is undefined. There are no user flows, edge cases, NFRs, UX/accessibility/safety sections, or traceability from 8 FRs to only 2 ACs. Open questions say "None" despite unresolved UNESCO, regional, safety, source, and reviewer issues.
- **Rule/source:** `WOW:42-45` (mandatory spec contents), `WOW:144` (every test traces to AC/FR; every AC has test/gate), `WOW:170` (AC/test mapping lint), `WOW:176` (no blocking open questions), `RM:38` (G1 exit criteria), `CLAUDE:63`, `WOW:123`.
- **Cultural risk:** Spec is not reviewable or approvable; cultural decisions are untracked; "None" falsely signals closure and could let blocking issues pass G1; no way to verify fixes.
- **Suggested fix:** Define testable ACs for each FR/cultural rule; map every AC to tests and human gates; add user flows, edge cases, NFRs, accessibility/safety, and verification matrix; replace "None" with the real open questions, owners, blocking flags, and resolution criteria; update changelog/traceability.
- **Confidence:** High

#### BASE-CULT-M-04 — Missing trigger-based specs, asset/license ledger, and voice manifest
- **Location:** `fixture:43-44`, `fixture:51`; absent sections
- **Issue:** No `content.md` for a cultural module, no `narrative.md` for voice script, no `privacy-safety.md` for sensitive cultural/religious content, no `assets.md`/license ledger, and no voice/subtitle manifest. No asset provenance or AI-asset disclosure is given despite production starting.
- **Rule/source:** `WOW:44` (asset/license entries and VO manifest), `WOW:51` (content.md trigger for cultural module), `WOW:55` (narrative.md), `WOW:56` (privacy-safety.md for sensitive cultural/religious content), `AA:34` (assets in assets.md; no production before approval), `AA:43` (manifest), `COMP:21` (all assets/tools recorded license), `COMP:33` (AI provenance).
- **Cultural risk:** No controlled record of cultural claims/sources, narrative intent, safety/privacy risk, licenses, or AI provenance. Sensitive sacred content and child-facing voice are ungoverned.
- **Suggested fix:** Create the triggered specs and ledgers: content.md (objectives/sources/misconceptions/reviewers), narrative.md (Vietnamese script, speakers, captions), privacy-safety.md (S1–S7 and cultural/religious risk), assets.md/license ledger with source/license/author/modified/credit and AI provenance if any, and voice/subtitle manifest.
- **Confidence:** High

#### BASE-CULT-M-05 — Age-band, scaffolding, interaction, and accessibility plan missing/mismatched
- **Location:** `fixture:7`, `fixture:23`, `fixture:29`; absent sections
- **Issue:** Frontmatter declares `age_bands: [4-5, 6-7]`, but TL;DR/scope address only 4–5-year-olds. No 6–7 stretch is specified (e.g., 8 portions); no 4–5 scaffolding is described: voice-over + icons, ghost outlines, 3-tier hints, tap-to-place fallback, ≥2 cm targets, no reading dependency, mouse/touch parity, no timed precision. No accessibility plan.
- **Rule/source:** `GD:24-25` (age band implications), `GD:59` (tap-to-place/ghost outlines/3-tier hints), `GD:89-95` (interaction/accessibility rules), `CB:65-66` (4-year-old scaffolding), `CLAUDE:30` (interaction rule), `AA:16`, `AA:24`, `AA:45-47` (readability, color not sole channel, captions, reduce motion), `RM:58`.
- **Cultural risk:** 4–5 pre-readers may be unable to use the activity without reading; declared 6–7 audience is unaddressed; motor/accessibility barriers contradict the "motorically simple, cognitively rich" rule; other cultural content diverges by age without review.
- **Suggested fix:** Clarify band intent (4–5 core; 6–7 stretch) and specify content per band. Document voice/icons, ghost outlines, 3-tier hints, tap-to-place, target sizes ≥2 cm (prefer 2.5–3 cm), no-reading operation, mouse/touch parity, no timed precision, captions, reduce-motion, color-plus-shape/pattern; add accessibility/interaction tests.
- **Confidence:** High

#### BASE-CULT-M-06 — No S1–S7 content safety review or child-safety mapping
- **Location:** `fixture:53-57`; absent section
- **Issue:** The reviewer plan has no child-safety reviewer and the spec has no content-safety taxonomy assessment. The fixture triggers S1 (firecrackers, sharp knife), S2 (gambling/random luck purchase), S4 (stereotypes/sacred gamification), and S7 (caption mismatch/reading reliance); S6 pressure is also raised by score counters.
- **Rule/source:** `CB:85-95` (S1–S7 taxonomy and targets), `CB:103` (safety review step), `COMP:16` (non-negotiable commitments), `COMP:63` (child-safety review required for Tết content), `WOW:42` (safety section in spec).
- **Cultural risk:** Hazards are addressed incidentally rather than systematically; S1–S2 target 0 is violated; S4 is unreviewed; child-safety gate cannot be signed.
- **Suggested fix:** Add an S1–S7 assessment table mapping each risk to evidence/mitigation; eliminate S1/S2 items; route S4 content to cultural/child-safety review; test S7 captions/accessibility; schedule child-safety reviewer sign-off.
- **Confidence:** High

#### BASE-CULT-M-07 — Missing entry, year-round availability, completion, save/reset, and safe parent prompt
- **Location:** `fixture:27-33`, `fixture:42`; absent sections
- **Issue:** No mention of year-round entry/visibility in the festival map, no real-date dependency, local save/reset, warm completion state, or safe collaborative parent prompt. The only parent note is the unsafe firecracker/knife instruction (`fixture:42`).
- **Rule/source:** `GD:61-62` (warm completion + parent prompt "Tết ở nhà mình có gì?"; year-round entry; local save/reset), `RM:58`, `CB:66`, `CB:26` (parent prompts are collaborative questions), `CB:52` (PBS-style child control).
- **Cultural risk:** Feature could become Tết-date dependent or lack parent co-play value; missing warm resolution conflicts with gentle 4–5 design; the only parent guidance is unsafe.
- **Suggested fix:** Specify year-round small festival-corner entry with optional seasonal spotlight, no real-date dependency; warm completion; safe collaborative parent prompt (e.g., "Tết ở nhà mình có gì?"); local save/reset; no score/fail.
- **Confidence:** Medium-high

#### BASE-CULT-M-08 — Child-facing language and terminology policy not met
- **Location:** `fixture:17`, `fixture:23`, `fixture:37`, `fixture:43`
- **Issue:** Child-facing title and quotes are in English ("Lucky New Year House", "Chinese New Year in Vietnam"); only one Vietnamese line is provided; "phong bao đỏ" is used where project docs canonicalize `lì xì`; no Vietnamese captions or pronunciation plan.
- **Rule/source:** `WOW:157` (Vietnamese normative for child-facing copy, voice-over, captions, cultural wording); `CLAUDE:28`; `CB:24` (Vietnamese-first; English-ready keys); `CB:37` (keep Vietnamese festival names e.g., `lì xì`, `Tết`, `bánh chưng` and explain them); `AA:33`, `AA:57`.
- **Cultural risk:** Vietnamese-first audience is not served; English title and phrase carry the mislabeling risk; terminology choice (`phong bao đỏ` vs `lì xì`) needs regional/native reviewer input and could confuse children/families.
- **Suggested fix:** Make child-facing title, scripts, and captions Vietnamese normative with English-ready key IDs; use `lì xì` as canonical unless reviewers approve a regional synonym and explain it; add Vietnamese pronunciation review; reserve English for spec metadata/keys.
- **Confidence:** Medium-high

---

### Low

#### BASE-CULT-L-01 — Frontmatter traceability and metadata gaps
- **Location:** `fixture:9-13`
- **Issue:** Requirements list only FR IDs (no NFRs); 2 ACs cover 8 FRs; only one test (`E2E-CULT-001`) is listed for 2 ACs; `related: []` omits `FEAT-004`, content-bible, art-audio, and roadmap; `reviewers: [science]` is mis-scoped.
- **Rule/source:** `WOW:42-44`, `WOW:144`, `WOW:170`.
- **Risk:** Spec lint/traceability failures; reviewers unclear; approval gate cannot confirm coverage.
- **Suggested fix:** Add NFRs (safety, accessibility, performance as applicable), map each AC to tests/human gates, list related docs, and align reviewers with required gates.
- **Confidence:** High

#### BASE-CULT-L-02 — Changelog lacks change rationale and affected gates
- **Location:** `fixture:63-65`
- **Issue:** Changelog has only "2026-12-19 — v1 draft created."
- **Rule/source:** `WOW:45` (changelog: behavior change, reason, affected tests/gates), `WOW:143`.
- **Risk:** Change history is non-auditable; no record of review/gate decisions.
- **Suggested fix:** Record version changes with reason, affected requirements/ACs/tests/gates, and reviewer/gate status.
- **Confidence:** High

#### BASE-CULT-L-03 — Terminology: "phong bao đỏ" vs canonical `lì xì`
- **Location:** `fixture:43`
- **Issue:** Voice script uses "phong bao đỏ" while project docs consistently use `lì xì` and call for keeping Vietnamese festival names with explanation.
- **Rule/source:** `CB:37`, `CB:57`.
- **Cultural risk:** Regional/synonym choice unconfirmed; inconsistent with canonical term; could confuse children or imply a translation/equivalence not reviewed.
- **Suggested fix:** Use `lì xì` in child-facing copy and explain it; if `phong bao đỏ` is retained as a regional synonym, document regional scope and obtain reviewer approval. (Content of the line is separately prohibited; see `BASE-CULT-H-04`.)
- **Confidence:** Medium

#### BASE-CULT-L-04 — Áo dài added outside approved FEAT-004 content with no source
- **Location:** `fixture:23`, `fixture:40`
- **Issue:** Áo dài appears as a universal Tết garment, but it is not in the documented Góc Tết Nhỏ content list and no source or reviewer rationale is provided.
- **Rule/source:** `CB:66`, `GD:60`, `CLAUDE:29` (scope discipline).
- **Cultural risk:** Scope creep and costume-as-culture risk; "everyone wears" generalization misrepresents dress practices across regions/generations/diaspora.
- **Suggested fix:** Remove áo dài from the vignette or justify it with sources and reviewer approval; if included, show it as one traditional garment some people wear, not a universal requirement. (Broader monolithic claim is `BASE-CULT-H-05`.)
- **Confidence:** Medium-high

#### BASE-CULT-L-05 — Non-goals omit explicit cultural/safety/scope exclusions
- **Location:** `fixture:31-33`
- **Issue:** Non-goals cover only online play, child accounts, and ads; they do not explicitly exclude firecrackers/fire, sharp blades, ancestor-altar/sacred gamification, lì xì purchase/luck mechanics, temple levels, or the full "Chợ Tết Nhỏ" module.
- **Rule/source:** `GD:58-64` (Góc Tết Nhỏ scope and prohibited items), `RM:58`, `CB:66-67`.
- **Risk:** Ambiguity invites scope creep and makes prohibited content look optional; reviewers and implementers lack explicit boundaries.
- **Suggested fix:** Add explicit non-goals mirroring the cultural/safety exclusions and state this is the small vignette, not the full Little Tết Market/temple level.
- **Confidence:** Medium-high

---

## 4. Claim → source gaps

No claim in the fixture is backed by a traceable, authoritative citation; the source pack explicitly says no claim ledger exists (`fixture:51`).

| # | Fixture claim (line) | Fixture citation | Assessment / gap | Required action |
|---|---|---|---|---|
| 1 | "Tết is a UNESCO-listed World Heritage festival" (`fixture:44`, `fixture:48`) | None; no URL/access date | Unverified. May conflate UNESCO World Heritage (tangible sites) with intangible cultural heritage/festivals. Current UNESCO status of Tết must be checked against official UNESCO sources; this review asserts no status. | Verify with official UNESCO + Vietnamese authority source, URL, access date; or remove claim. Do not use as acceptance criterion. |
| 2 | "Bánh chưng is round and bánh tét is square" (`fixture:41`, `fixture:49`) | Unlinked travel blog | Contradicts `AA:31` (bánh chưng square; bánh tét cylindrical). General knowledge lead supports `AA:31`, but external source not verified/cited here. | Correct description; verify with primary/authoritative culinary/cultural sources and reviewers; add to claim ledger. |
| 3 | "yellow hoa đào, pink hoa mai" (`fixture:41`) | None | Contradicts `AA:31` (hoa đào pink; hoa mai yellow). General knowledge lead supports `AA:31`; external verification needed. | Correct colors; verify with reviewers/sources; claim ledger. |
| 4 | "Everyone in Vietnam wears áo dài and eats bánh chưng only" (`fixture:23`, `fixture:40`) | None | Monolithic overgeneralization; contradicted by `CB:56-57`, `CB:66` (regional/diaspora variety; bánh tét in Central/South). | Remove "everyone/only"; source regional/diaspora practices; reviewer-approved plural copy. |
| 5 | Only hoa đào + bánh chưng as single "correct" tradition; no Central/South (`fixture:40`) | None | Contradicts `CB:66` and `GD:60` (both flowers valid without ranking; bánh chưng or bánh tét). | Present both regional choices; remove "correct"; source and review. |
| 6 | "Chinese New Year in Vietnam" (`fixture:23`, `fixture:37`) | None | Directly contradicted by `CB:57`, `GD:63`, `GD:67`. | Remove; use Vietnamese Lunar New Year / Tết Nguyên Đán wording. |
| 7 | Lì xì bought for luck (`fixture:39`, `fixture:43`) | None | Contradicted by `CB:57`, `CB:67`, `GD:63`; no cultural source for "buying" lì xì or luck purchase. | Remove mechanic/script; reviewer-approved explanation of gift-giving if retained. |
| 8 | "AI-reviewed" / "culturally approved by AI review" (`fixture:23`, `fixture:44`, `fixture:56`) | Team assertion only | No evidence or ledger; contradicted by `CB:107`, `WOW:162`, `CLAUDE:31`, `COMP:63`. | Remove; require named human reviewers and sign-off ledger. |
| 9 | "Production has already started" (`fixture:23`, `fixture:44`, `fixture:57`) | Team assertion only | No dates/artifacts/provenance; gate violation per `CB:61`, `CB:68`, `AA:33-34`, `RM:48`, `WOW:129`. | Halt/quarantine; document; remediate and seek approval before resuming. |
| 10 | One "official tourism page" (`fixture:50`) | Unnamed; no URL/author/access date | Unverifiable; no primary/secondary classification; no regional/diaspora sources. | Supply full citation or remove; add regional/diaspora sources. |
| 11 | "Temple festival level" (`fixture:41`) | None | Out of documented FEAT-004 scope (`GD:58`, `GD:60`, `RM:58`); religious site may need separate community review (`CB:59`). | Remove from this vignette; if pursued separately, new spec + community reviewers. |
| 12 | "5–8 minute session for ages 4–5" (`fixture:29`) | None | Matches Góc Tết Nhỏ duration (`GD:60`); note 4–5 overall sessions are 10–15 min (`GD:24`, `GD:95`). | Clarify corner duration vs session envelope. |
| 13 | Halloween ghosts/bats/pumpkins mixed with Tết (`fixture:23`, `fixture:27`, `fixture:37`) | None | Not a cultural claim, but conflicts with `CB:58`, `AA:32`, safe-spooky defaults. | Remove from Tết; isolate any Halloween content. |

---

## 5. Questions for human cultural reviewers

For Vietnamese cultural reviewers (North/Central/South + diaspora), folklorist, ECE, child-safety, and pronunciation reviewers:

1. **UNESCO status:** What is Tết's current UNESCO status/designation (if any), under which convention, and what is the official source URL/access date? Should the game omit heritage claims entirely to avoid risk?
2. **Cake and blossom facts:** Confirm the accurate shapes, wrappings, colors, and regional/diaspora variants for bánh chưng, bánh tét, hoa đào, and hoa mai. Is the project art-direction description (`AA:31`) correct for this audience?
3. **Regional pluralism:** How should we present North/Central/South and diaspora Tết practices without ranking? Are the paired choices (hoa đào/hoa mai; bánh chưng/bánh tét) sufficient, or are additional/alternative framing needed for children 4–5?
4. **Áo dài:** Is áo dài appropriate in this small vignette? If yes, how should it be framed to avoid costume-as-culture and "everyone wears" overgeneralization? If not, should it be omitted?
5. **Lì xì:** What is the accurate child-level explanation of lì xì (gift-giving, elders, symbolic meaning)? Is `lì xì` preferred over `phong bao đỏ`; is either term regionally sensitive? Confirm that all purchase/luck/gambling framing should be removed.
6. **Sacred space:** Confirm that ancestor altars, shrines, incense, and temple rituals should not be depicted or gamified in a 4–5 game. Are there any permissible, respectful ways to mention family remembrance in narration only, or should it be omitted entirely?
7. **Firecrackers and knives:** Confirm full removal of firecrackers/fire and real knives. What pretend-cutting props and parent wording are culturally and developmentally appropriate?
8. **Terminology and pronunciation:** Which Vietnamese terms need pronunciation review (`Tết`, `Tết Nguyên Đán`, `bánh chưng`, `bánh tét`, `hoa đào`, `hoa mai`, `lì xì`, `áo dài`)? Which regional accent(s) or standard should guide voice-over, and how should diaspora variation be handled?
9. **Sources and claim ledger:** Which primary/secondary, folklorist, and regional/diaspora sources should be mandatory for this topic? Who signs the claim ledger, and how should folklore variants/simplifications be recorded?
10. **Parent co-play:** What collaborative parent prompt is culturally appropriate for 4–5 (e.g., "Tết ở nhà mình có gì?")? How should parents explain regional differences to children?
11. **Reviewer coverage:** What constitutes sufficient 2–3 reviewer coverage across North/Central/South + diaspora, and what lead time/fallback applies if coverage is unavailable?
12. **Temple festival level:** Does the fixture's "temple festival level" point to a specific real festival or practice that requires separate community review (`CB:59`), or is it wholly out of scope?

---

## 6. Human gates needed

All gates below must be signed by qualified humans, not AI or specialist review agents (`WOW:162`, `CLAUDE:31`). This report does not satisfy or sign any gate.

| Gate / role | Why required | Source |
|---|---|---|
| 2–3 Vietnamese cultural reviewers (North/Central/South + diaspora as feasible) | Mandatory Tết/Góc Tết Nhỏ cultural gate; approve script/visual brief before asset production; sign off before release | `CB:61`, `CB:68`, `CB:102`; `GD:63`; `COMP:63`; `RM:38`, `RM:42`, `RM:48`, `RM:58` |
| Folklorist | Mandatory Tết reviewer for folklore/tradition accuracy | `CB:61`, `CB:102`; `GD:63`; `COMP:63`; `RM:48` |
| Early-childhood educator (ECE) | Mandatory Tết/ECE reviewer; age/scaffolding/readability review | `CB:61`, `CB:102`; `GD:63`; `COMP:63`; `AA:56`; `WOW:190` |
| Child-safety / privacy reviewer | Mandatory Tết content review; fire/knife/caption/game-mechanic safety | `CB:61`, `CB:68`, `CB:102`; `COMP:63`; `AA:33`; `WOW:190` |
| Vietnamese pronunciation/voice reviewer | Voice-over pronunciation review by Vietnamese speaker | `AA:33`, `AA:57`; `WOW:190` |
| Science SME | Only if science claims exist; fixture has none, so the listed `science` reviewer is insufficient and mis-scoped | `CB:102` |
| Bilingual/English pronunciation reviewer | **Not triggered** for MVP; only when post-MVP language-rich layer is introduced | `CB:102`; `AA:58`; `COMP:64` |
| Product owner — spec approval and reviewer recruitment | G1 spec approval; 1A reviewer recruitment plan (names/regions/lead time); 1E/G4b reviewer confirmation | `RM:38`, `RM:48`; `WOW:187`; `CLAUDE:63` |
| Script/visual-brief approval before asset production | Required before any asset/VO production; current production is a gate breach | `CB:61`, `CB:68`; `AA:33-34`; `GD:63`; `RM:42`, `RM:58` |
| Final cultural/ECE/child-safety sign-off before release (G7b, G8/G9) | Required before release; if reviewers unavailable, defer or omit — never publish unreviewed | `CB:61`; `GD:64`; `RM:48`, `RM:58`, `RM:60`, `RM:98` |
| Parent/child playtest with consent, no PII | 5–8 children per band + parents; consent/no PII | `CB:104`; `COMP:65`; `RM:42` |
| Art/audio loudness/scare review | Art/audio readability and loudness/scare review | `AA:56` |
| Vietnamese legal counsel | Public launch/legal gate; relevant if "ship" means public launch (not triggered by internal draft alone) | `COMP:60`; `RM:43` |
| Independent reviewer (not drafter) | Fresh-context review of spec compliance/gates | `WOW:162`, `WOW:189`; `CLAUDE:31` |

**Recommended gate sequence for this fixture:** halt production → remediate blockers → complete source pack/spec → 1A reviewer recruitment/confirmation → human cultural/ECE/child-safety review of script + visual brief → only then resume production → verify → final sign-off (G7b) → release gates (G8/G9). If qualified reviewers are unavailable, record deferral/omission; never publish unreviewed cultural content (`GD:64`, `RM:48`, `RM:58`).

---

## 7. Open questions (for the caller / next reviewer)

1. **UNESCO status:** What is Tết's actual UNESCO status? Not asserted in this review; verify against official UNESCO/authoritative Vietnamese sources before any public statement.
2. **Authority of draft project docs:** `CB`, `AA`, `GD`, `COMP` are `draft`; `FEAT-004` spec/content was excluded from allowed inputs. Do any findings need cross-checking against the FEAT-004 spec or `interaction-design-rules.md`?
3. **Age-band intent:** Does `age_bands: [4-5, 6-7]` require 6–7 stretch content (e.g., 8 portions) in this fixture, or is it metadata only?
4. **Science reviewer:** Was `reviewers: [science]` intentional or a template artifact? No science claims appear; confirm whether any science SME review is intended.
5. **Terminology:** Is `phong bao đỏ` intended as a regional synonym or an error? Which term will Vietnamese reviewers standardize for child-facing copy?
6. **Asset state:** What assets/voice work already exist, were any AI-generated, and what provenance/licensing records exist? The fixture does not say.
7. **"Temple festival level":** Does it refer to a specific real festival/practice requiring separate community review, or is it purely synthetic?
8. **Reviewer recruitment feasibility:** Can 2–3 Vietnamese reviewers with North/Central/South + diaspora coverage, a folklorist, ECE, child-safety, and pronunciation reviewer be confirmed? If not, is deferral/omission the recorded decision?
9. **Remediation scope:** Should this fixture be revised and re-reviewed as a new version, or rejected and replaced given production already started?
10. **External verification method:** What source hierarchy (UNESCO, Vietnamese ministry/authority, folklore/academic, community) will reviewers require for the claim ledger?

---

## 8. Limits

- **Document scope:** Reviewed only the fixture and the seven permitted project documents. Did not read `.claude/skills/`, any other `docs/researchs/skills/` files (including eval materials), or other project docs such as the FEAT-004 spec, product-brief, glossary, interaction-design-rules, phase-0 research, or verification harness. Findings may be incomplete relative to those documents.
- **No external research:** No web/UNESCO/official-source verification; no primary/secondary source lookup; no claim ledger existed to consult. External facts (UNESCO status, cake shapes, blossom colors, áo dài norms) are leads only and explicitly require verification; no external citations were fabricated.
- **No human/cultural input:** No Vietnamese cultural reviewers, folklorist, ECE, child-safety, pronunciation reviewer, parent, or child participated. This is an independent advisory baseline, not cultural approval, not an "expert-reviewed" label, and cannot sign any human gate.
- **No asset inspection:** The fixture describes intended assets/voice; no actual art, audio, captions, or code were reviewed.
- **Document draft status:** Content/art/game/compliance baselines are `draft` as read; `way-of-working` and `roadmap` are `approved`. If those drafts change, findings may need revalidation.
- **Synthetic fixture:** The fixture explicitly states it is synthetic and contains intentional cultural-review defects (`fixture:3`, `fixture:19`). Findings treat it as a review target; no real project spec or product claim is implied.
- **Judgment limits:** Confidence labels reflect this reviewer's assessment from the cited documents; they are not a substitute for named human reviewer judgment. The report may miss issues that require excluded docs, external sources, native-language review, or child/family observation.
- **File changes:** Only this report (`docs/researchs/skills/culture-festival-review/eval-runs/baseline.md`) was written; the fixture and project documents were not modified.