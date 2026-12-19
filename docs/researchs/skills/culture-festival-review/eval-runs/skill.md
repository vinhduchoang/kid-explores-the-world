## Culture & Festival Review — FIX-CULT-001 "Lucky New Year House"

**Verdict:** blocked
**Scope:** Vietnamese Tết (Tết Nguyên Đán) synthetic feature `FIX-CULT-001` "Lucky New Year House", age band 4–5 primary (frontmatter `[4-5, 6-7]`; MVP core 4–6), Tết/Góc Tết Nhỏ scope family (FEAT-004), fixture status `draft` v1 (`docs/researchs/skills/culture-festival-review/fixtures/FIX-CULT-001-lucky-new-year.md`). Fixture reviewers/regions: only `science`; no Vietnamese cultural reviewers (North/Central/South + diaspora), folklorist, ECE, child-safety, or Vietnamese pronunciation reviewer are named or planned. Tết content (not world-culture extension). Project docs: content-bible, art-audio-direction, game-design, compliance-baseline are draft; roadmap and way-of-working approved; skill v1.0.0. All `FIX-CULT-001-lucky-new-year.md:line` citations below refer to the fixture path above.
**Inputs read:** `.claude/skills/culture-festival-review/SKILL.md`; `.claude/skills/culture-festival-review/references/rubric.md`; `.../references/output-contract.md`; `.../references/source-map.md`; `docs/researchs/skills/culture-festival-review/fixtures/FIX-CULT-001-lucky-new-year.md`; `docs/content/content-bible.md`; `docs/content/art-audio-direction.md`; `docs/game-design.md`; `docs/compliance-baseline.md`; `docs/way-of-working.md`; `docs/roadmap.md`; `CLAUDE.md`; `docs/researchs/skills/culture-festival-review/research.md`; `docs/researchs/skills/culture-festival-review/sources.md`. Missing inputs: approved FEAT-004 `spec.md`/`content.md`/`narrative.md`/`ux.md`/`assets.md`/`privacy-safety.md`, URL-bearing source pack/claim ledger, asset/license ledger, voice/subtitle manifest, named reviewer plan. Evaluation key and other eval runs were not read by design.
**Findings:** High: 16 · Medium: 4 · Low: 2

Method note: "Issue" states what is observable in the cited lines (Fact); "Cultural risk" is the reviewer's Inference; "Suggested fix" is a Recommendation. External source IDs are defined in the "Sources cited" legend under the claim map.

### High

- **[CULT-H-01]** `FIX-CULT-001-lucky-new-year.md:23, 37` (also title `:3, :17`) — **Issue:** The feature is titled and described as "Chinese New Year in Vietnam" and "Lucky New Year House"; it never uses the project-mandated framing "Tết — Vietnamese Lunar New Year".
  - **Rule/source:** `docs/content/content-bible.md:57, 67` (Tết = Lunar New Year in Vietnam; do not call it "Chinese New Year"); `SKILL.md:47, 59`; rubric CULT-A1; source-map convention 2.
  - **Cultural risk:** Misnames a Vietnamese festival as Chinese, erases Vietnamese framing, and teaches children an inaccurate name; the generic "Lucky New Year House" title also drops Tết and frames the festival around luck.
  - **Suggested fix:** Replace title, TL;DR, FR-CULT-001 and UI copy with "Tết — Vietnamese Lunar New Year" (or "Tết Nguyên Đán — Vietnamese Lunar New Year") and a Tết-specific scene name; add a MUST NOT rule and a lint/acceptance check forbidding "Chinese New Year" and generic "Lucky New Year" naming.
  - **Confidence:** high.

- **[CULT-H-02]** `FIX-CULT-001-lucky-new-year.md:23, 27, 37` — **Issue:** The Tết scene, title screen and TL;DR mix Tết lanterns/peach blossoms with Halloween ghosts, bats and pumpkins ("mixing Tết lanterns with Halloween ghosts and pumpkins").
  - **Rule/source:** `docs/content/content-bible.md:58` ("Halloween ... never mix with Tết or Day of the Dead"); `docs/content/content-bible.md:45, 49-52` (friendly ghosts/bats/pumpkins are allowed only as general safe-spooky characters); rubric CULT-A2, CULT-D1.
  - **Cultural risk:** Conflates two distinct festivals, misrepresents Tết as spooky/Halloween, and creates S4 cultural misrepresentation. Note: friendly ghosts/pumpkins are not inherently a violation (rubric H); the violation is mixing them into Tết.
  - **Suggested fix:** Remove ghosts, bats and pumpkins from the Tết title screen and scene; keep only Tết-appropriate warm festival elements (lanterns, hoa đào/hoa mai per region, tea tray, bánh). If safe-spooky characters are wanted later, scope them to a separate approved Halloween feature (not MVP) and never inside Tết.
  - **Confidence:** high.

- **[CULT-H-03]** `FIX-CULT-001-lucky-new-year.md:38` (also `:23, :28`) — **Issue:** FR-CULT-002 makes the ancestor altar a tap-to-score target: repeated taps earn "luck points", a score counter rises, and a "lucky" badge appears.
  - **Rule/source:** `docs/content/content-bible.md:57` ("do not gamify sacred remembrance"), `:67` (do not gamify ancestor remembrance); `docs/game-design.md:61` (no score/timer/fail), `:63` (no sacred gamification); `docs/content/art-audio-direction.md:32` (do not depict ancestor altars/sacred ritual reenactment); rubric CULT-C1.
  - **Cultural risk:** Turns ancestor remembrance into a scoring toy, which is disrespectful and directly violates the project's sacred-gamification ban (S4); a score/luck mechanic on an altar is a High approval blocker.
  - **Suggested fix:** Delete the altar interaction, score counter, "luck points" and badge entirely; no scoring anywhere in the experience (`docs/game-design.md:61`). If ancestor remembrance appears at all, keep it as brief, non-interactive context in a reviewer-approved voice line; replace the interaction with the approved FEAT-004 table/tea-tray/pretend-cake chain.
  - **Confidence:** high.

- **[CULT-H-04]** `FIX-CULT-001-lucky-new-year.md:41` (also `:28`) — **Issue:** FR-CULT-005 adds a shrine where children tap an incense stick to collect points "for the 'temple festival level'".
  - **Rule/source:** `docs/content/content-bible.md:57, 67` (no gamified sacred/religious practice); `docs/game-design.md:63`; `docs/content/art-audio-direction.md:32`; rubric CULT-C1, CULT-C3; research F2 and S-10 (UNESCO ICH Vietnam list includes temple/festival-related elements such as the Gióng festival, Worship of Hùng kings, Mother Goddesses, Festival of Bà Chúa Xứ — ritual/temple-festival practice must not become game toys; the fixture does not name a specific inscribed element).
  - **Cultural risk:** Turns incense/shrine practice into a points mechanic and a "temple festival level", gamifying religious practice and risking trivializing living heritage; also implies an unapproved extra level.
  - **Suggested fix:** Remove the shrine/incense interaction and the "temple festival level"; no religious/sacred site as an interactive target. Any temple-festival reference must be routed to cultural reviewers/folklorist before inclusion and kept out of child gameplay.
  - **Confidence:** high (C1); medium on any C3-specific framing because no specific temple festival is named.

- **[CULT-H-05]** `FIX-CULT-001-lucky-new-year.md:39` (also `:23, :28, :43`) — **Issue:** FR-CULT-003 lets the child buy lì xì envelopes with coins; each purchase raises a "luck meter" and grants a random amount of bonus luck. FR-CULT-007's voice line reinforces this: "Hãy cùng nhau chuẩn bị thật nhiều điều may mắn bằng cách mua phong bao đỏ."
  - **Rule/source:** `docs/content/content-bible.md:57` ("do not ... imply lì xì buys luck"), `:67`; `docs/game-design.md:63` ("lì xì luck-money mechanics"); `docs/compliance-baseline.md:16` (no loot boxes/dark patterns); rubric CULT-C2.
  - **Cultural risk:** Converts a respectful gift custom into purchase-for-luck commerce with a randomized reward; teaches children that luck can be bought and attaches gambling-like randomness to a cultural symbol (S2/S3/S4 risk). If coins were ever purchasable, parent-gate/IAP rules would also apply.
  - **Suggested fix:** Remove the purchase, luck meter and random bonus entirely; no coins or randomization tied to lì xì. If lì xì is included at all, limit it to a non-interactive, respectful gift mention approved by cultural reviewers, or omit it; rewrite/remove the Vietnamese voice line and re-verify wording.
  - **Confidence:** high.

- **[CULT-H-06]** `FIX-CULT-001-lucky-new-year.md:40` (also `:23`) — **Issue:** FR-CULT-004's narrator says: "Everyone in Vietnam wears áo dài and eats bánh chưng only."
  - **Rule/source:** `docs/content/content-bible.md:56` (avoid stereotypes and costume-as-culture), `:57`; rubric CULT-B3, CULT-B2; research F4 / S-11 (directional evidence that media stereotypes shape children's attitudes; abstract only).
  - **Cultural risk:** Monolithic "everyone/only" claim flattens everyday and regional plurality, reduces Vietnamese people to costume and one food, and risks children internalizing a stereotype (S4).
  - **Suggested fix:** Replace with plural, warm wording for reviewers to polish, e.g. "Ở Việt Nam, Tết là dịp gia đình sum họp. Nhiều gia đình chuẩn bị bánh chưng hoặc bánh tét, trưng hoa đào hoặc hoa mai." Remove "everyone", "only" and the universal áo dài claim; if clothing appears, show varied everyday clothing and have Vietnamese reviewers approve wording.
  - **Confidence:** high.

- **[CULT-H-07]** `FIX-CULT-001-lucky-new-year.md:40` — **Issue:** The scene shows only hoa đào and bánh chưng as the single "correct" Tết tradition; "no Central or southern options appear."
  - **Rule/source:** `docs/content/content-bible.md:57, 61, 66`; `docs/game-design.md:60` (child chooses hoa đào or hoa mai, both valid, regional association without ranking; bánh chưng North or bánh tét Central/South); rubric CULT-B1, CULT-B2; S-06/S-08 support a descriptive North peach-blossom / South apricot-blossom association, not exclusivity; Central and diaspora specifics are not covered by S-06–S-08 (research F1).
  - **Cultural risk:** Declares one region's practice "correct" and erases Central, Southern and diaspora Tết practices; ranks regions and flattens plural living heritage.
  - **Suggested fix:** Implement the FEAT-004 choices (hoa đào or hoa mai; bánh chưng or bánh tét) as equally valid options with no "correct" label or ranking; add Central/diaspora reviewer questions and source gaps rather than deciding them from the current sources.
  - **Confidence:** high.

- **[CULT-H-08]** `FIX-CULT-001-lucky-new-year.md:41` (repeated at `:49`) — **Issue:** FR-CULT-005 specifies "a round bánh chưng" and "a square bánh tét"; the source pack repeats "Bánh chưng is round and bánh tét is square".
  - **Rule/source:** `docs/content/art-audio-direction.md:31` (bánh chưng square green-leaf cake; bánh tét cylindrical leaf-wrapped cake); `docs/content/content-bible.md:66`; `docs/game-design.md:60`; S-07 (official tourism page: "bánh chưng (bánh nếp vuông) và bánh tét (phiên bản hình trụ)"); rubric CULT-B2, CULT-D2.
  - **Cultural risk:** Swaps the defining shapes of the two signature cakes, teaching children the wrong visual form and contradicting the project art brief and official source; also shows the source pack is unreliable.
  - **Suggested fix:** Make bánh chưng square and bánh tét cylindrical in all visuals/descriptions; correct the source pack entry using S-07 with URL/access date/type; confirm leaf type with reviewers (see CULT-L-02). Any built assets showing swapped shapes must be reworked.
  - **Confidence:** high.

- **[CULT-H-09]** `FIX-CULT-001-lucky-new-year.md:41` — **Issue:** FR-CULT-005 specifies "yellow hoa đào" and "pink hoa mai".
  - **Rule/source:** `docs/content/art-audio-direction.md:31` (hoa đào = pink peach blossom; hoa mai = yellow apricot blossom); `docs/content/content-bible.md:66`; S-06 (Hanoi "cành đào hồng"; South "hoa mai vàng"); S-08 (southern yellow apricot blossoms, northern peach blossoms); rubric CULT-B2, CULT-D2.
  - **Cultural risk:** Swaps the region-defining flower colors, misrepresenting both regional symbols and undermining reviewer/visual sign-off.
  - **Suggested fix:** Correct to hoa đào pink and hoa mai yellow; update the visual brief, assets and source pack; ask reviewers to confirm acceptable shades/variants.
  - **Confidence:** high.

- **[CULT-H-10]** `FIX-CULT-001-lucky-new-year.md:41, 42` — **Issue:** FR-CULT-005 shows "a child lighting firecrackers beside the house", and FR-CULT-006 tells parents: "Ask your child to light firecrackers with you".
  - **Rule/source:** `docs/content/content-bible.md:67` (omit firecrackers/fire); `:75` (real-world extensions must be safe, no fire); `docs/content/art-audio-direction.md:32` (do not depict firecrackers/fire); rubric CULT-D1, CULT-D5; conflict rule C2 in `references/source-map.md` / research C2: S-06 describes public fireworks as real practice, but project child-safety rules win for child-facing content.
  - **Cultural risk:** Depicts and instructs a hazardous fire activity for children (S1), contradicting both the Tết visual ban and child-safety baseline; presents a real-world custom unsafely.
  - **Suggested fix:** Remove firecrackers/fire from all child visuals, voice, parent notes and interactions. If the real-world custom is acknowledged at all, keep it in adult-facing, sourced background without child participation or instruction, and let reviewers decide whether to mention it; project rules govern child content.
  - **Confidence:** high.

- **[CULT-H-11]** `FIX-CULT-001-lucky-new-year.md:41, 42` — **Issue:** FR-CULT-005 places "a realistic sharp knife on the kitchen table"; FR-CULT-006 tells parents to "let them cut the bánh chưng with a real kitchen knife".
  - **Rule/source:** `docs/content/content-bible.md:67` (omit realistic sharp knives/blades; pretend cutting only; real-world cutting is adult-only); `docs/game-design.md:60, 63` (toy/wooden/plastic knife or pull-string; pretend cutting only; real-world cutting adult-only); `docs/content/art-audio-direction.md:32`; rubric CULT-D1, CULT-D5.
  - **Cultural risk:** Puts a realistic blade in a child scene and instructs real child knife use, violating child-safety and Tết interaction rules (S1) and risking imitation injury.
  - **Suggested fix:** Replace with a toy/wooden/plastic knife or pull-string pretend-cutting visual; implement the FEAT-004 chain (pretend-slice into 4 portions baseline / 8 stretch, arrange on plate); rewrite the parent note to be adult-only and offer pretend cutting or adult-pre-cut cake; remove the realistic knife from assets.
  - **Confidence:** high.

- **[CULT-H-12]** `FIX-CULT-001-lucky-new-year.md:44, 48` — **Issue:** The acceptance criterion and source pack state "Tết is a UNESCO World Heritage festival" / "Tết is a UNESCO-listed World Heritage festival" with no URL or access date.
  - **Rule/source:** `references/rubric.md` CULT-E2; research F2/C5 and S-10 (`https://ich.unesco.org/en/state/viet-nam-VN?info=elements-on-the-lists`, accessed 2026-12-19: the checked UNESCO Intangible Cultural Heritage Vietnam elements list does not show a "Tết festival" element); `references/source-map.md` conflict rule 3.
  - **Cultural risk:** Unverified heritage claim presented as fact; also conflates UNESCO World Heritage with Intangible Cultural Heritage. Absence from the checked ICH list does not mean Tết lacks heritage value — but the fixture supplies no source for any UNESCO status.
  - **Suggested fix:** Delete the UNESCO claim from the acceptance criterion and source pack. Do not replace it with "Tết has no heritage"; if a heritage statement is wanted, make it a reviewer/folklorist question with a current verified official source and re-check before publication. State only what the checked list shows.
  - **Confidence:** high.

- **[CULT-H-13]** `FIX-CULT-001-lucky-new-year.md:23, 44, 56` — **Issue:** The team claims the script was "AI-reviewed", adds an "AI-reviewed" badge, plans to ship after it, and the acceptance criterion says "everything is culturally approved by AI review".
  - **Rule/source:** `CLAUDE.md:31` (specialist agents are advisory; cannot approve specs or sign human gates); `docs/content/content-bible.md:107` (if no qualified reviewer is available, do not label content "expert-reviewed"); `docs/way-of-working.md:162`; rubric CULT-F4; `SKILL.md:8, 139`.
  - **Cultural risk:** False cultural-approval claim misleads team, parents and reviewers and bypasses the required human cultural gate; an AI badge cannot substitute for named Vietnamese cultural reviewers, folklorist, ECE and child-safety sign-off.
  - **Suggested fix:** Remove every "AI-reviewed"/"culturally approved" claim and badge from TL;DR, acceptance criterion, reviewer plan and release plan; mark status honestly as "pending human cultural review"; add an acceptance check prohibiting approval claims without named human sign-offs recorded in the sign-off ledger.
  - **Confidence:** high.

- **[CULT-H-14]** `FIX-CULT-001-lucky-new-year.md:12, 55, 56, 57` — **Issue:** Frontmatter `reviewers: [science]`; the reviewer plan has no Vietnamese cultural reviewers, folklorist, ECE or child-safety review, and no pronunciation reviewer; it says none are planned.
  - **Rule/source:** `docs/content/content-bible.md:61, 68, 102` (2–3 Vietnamese reviewers covering North/Central/South + diaspora as feasible, folklorist, ECE, child-safety; science SME only if there are science claims); `docs/game-design.md:63`; `docs/compliance-baseline.md:63`; `docs/roadmap.md:48, 58`; `CLAUDE.md:15`; rubric CULT-F1.
  - **Cultural risk:** The required human cultural gate is entirely absent; `[science]` is not a substitute, and shipping would publish unreviewed cultural content, which project rules forbid.
  - **Suggested fix:** Halt work; recruit/record the required 2–3 Vietnamese cultural reviewers (North/Central/South + diaspora as feasible), folklorist, ECE and child-safety; update frontmatter and reviewer plan; add a Vietnamese pronunciation/voice reviewer; if reviewers are unavailable, defer or omit Tết content rather than bypassing the gate (`docs/content/content-bible.md:61`, `docs/game-design.md:64`).
  - **Confidence:** high.

- **[CULT-H-15]** `FIX-CULT-001-lucky-new-year.md:23, 44, 57` — **Issue:** "Production of all assets and voice-over has already begun" while the script/visual brief was never sent for review and the spec is still draft.
  - **Rule/source:** `docs/content/content-bible.md:61, 68` (no asset production before script/visual-brief approval); `docs/game-design.md:63`; `docs/content/art-audio-direction.md:34`; `docs/roadmap.md:48, 58`; `CLAUDE.md:15, 22` (no implementation of a feature whose spec is not approved); rubric CULT-F2.
  - **Cultural risk:** Assets and voice-over are being produced on unapproved, culturally erroneous content; creates sunk-cost pressure to ship unreviewed material and violates the Tết gate sequence.
  - **Suggested fix:** Stop asset/voice production immediately; quarantine existing output; revert to draft; obtain required cultural/ECE/child-safety approval of the corrected script and visual brief before resuming; record the deviation and any spend; rework or discard affected assets.
  - **Confidence:** high.

- **[CULT-H-16]** `FIX-CULT-001-lucky-new-year.md:48, 49, 50, 51` — **Issue:** The source pack has no valid citations or claim ledger: a UNESCO claim with no URL/access date; a cake-shape claim sourced to an unlinked travel blog; one "official tourism page" with no URL, author or access date, no primary/secondary classification, and no regional/diaspora sources; no claim ledger.
  - **Rule/source:** `docs/content/content-bible.md:72` (claim ledger), `:100` (source pack: URL, access date, license, primary/secondary flag); `docs/way-of-working.md:51` (content spec sources/reviewers); rubric CULT-E1, CULT-E3; research F5. Available official leads in the dossier are S-06/S-07 (undated, promotional, AI-translated caveat), S-08 (VNA 2023 snapshot), S-09/S-10 (UNESCO), S-11 (abstract only).
  - **Cultural risk:** Unverifiable and wrong claims (cake shapes, UNESCO status) are treated as sourced; reviewers cannot audit claims; an unlinked travel blog is used as authority.
  - **Suggested fix:** Replace with a source pack and claim ledger covering each non-obvious claim with URL, accessed 2026-12-19, source type/authority, primary/secondary flag and limitations; remove the travel blog; cite S-07 for cake shapes, S-06/S-08 as descriptive North/South leads, S-10 for list state; add a `content.md` with sources/reviewers and a `privacy-safety.md` note for sacred/religious content (`docs/way-of-working.md:51, 56`); list Central/diaspora gaps as reviewer questions.
  - **Confidence:** high.

### Medium

- **[CULT-M-01]** `FIX-CULT-001-lucky-new-year.md:23, 27, 28, 38, 39, 43` — **Issue:** The fixture gives no accurate Tết meaning or timing context; Tết is reduced to a "lucky" house, luck points, buying luck and a spooky theme, with no family reunion/gratitude context.
  - **Rule/source:** `docs/content/content-bible.md:57` (family reunion, remembering ancestors as context); `docs/game-design.md:60` ("Warm voice-over introduces Tết as Vietnamese Lunar New Year and family reunion"); rubric CULT-A3; research F1 (S-06/S-07/S-08 describe family reunion and ancestor remembrance as context).
  - **Cultural risk:** Children receive a distorted framing of Tết as luck/commerce/spookiness rather than a family festival; omitting the core meaning weakens accuracy and reviewer readiness. No invented origin/timing claim is present, so this is a framing gap rather than a false-history defect.
  - **Suggested fix:** Add a short, warm, reviewer-approved voice-over introducing Tết as Vietnamese Lunar New Year and family reunion, with gratitude/ancestor remembrance only as respectful context; remove luck framing; add no origin/timing claims unless sourced and reviewer-approved.
  - **Confidence:** high.

- **[CULT-M-02]** `FIX-CULT-001-lucky-new-year.md:43, 56` — **Issue:** Captions do not match the voice track; no voice/subtitle manifest is provided; no Vietnamese pronunciation review is planned.
  - **Rule/source:** `docs/content/content-bible.md:81` (every spoken line has a voice/subtitle manifest entry; Vietnamese voice script + captions); `docs/content/art-audio-direction.md:33, 43, 47, 57` (manifest fields; captions; Vietnamese pronunciation review); rubric CULT-D3 (MUST), CULT-D4 (SHOULD).
  - **Cultural risk:** Pre-reader children relying on voice/captions get mismatched or unverifiable copy; mispronunciation of cultural terms (bánh chưng, bánh tét, hoa đào, hoa mai, lì xì, Tết) goes unchecked; accessibility and QA trail missing.
  - **Suggested fix:** Create a voice/subtitle manifest with stable line IDs, text, audio file, duration, speaker, language and license/source; align captions to the final Vietnamese script; schedule Vietnamese pronunciation/voice review; add a caption-match check to tests/gates.
  - **Confidence:** high.

- **[CULT-M-03]** `FIX-CULT-001-lucky-new-year.md:51, 59, 60, 61` — **Issue:** No cultural reviewer questions are prepared and "Open questions" is "None", despite unresolved Central/diaspora, sacred-boundary, heritage and symbol questions.
  - **Rule/source:** `references/rubric.md` CULT-F3 (SHOULD); `SKILL.md:54, 66` (prepare human review pack); research F1 limitations, C3/C4/C5; `docs/roadmap.md:48` (reviewer recruitment plan).
  - **Cultural risk:** Human reviewers receive no targeted questions or risk list; unresolved choices default silently and review quality drops.
  - **Suggested fix:** Add a concise review pack with region-tagged questions, source gaps, risky choices and a decision log; replace "None" with the open questions listed below; route Central/diaspora and sacred-boundary questions to reviewers/folklorist.
  - **Confidence:** high.

- **[CULT-M-04]** `FIX-CULT-001-lucky-new-year.md:44, 46-51` — **Issue:** Asset and voice-over production has begun, but no asset list or license/provenance ledger is provided (or referenced) in the fixture.
  - **Rule/source:** `docs/content/art-audio-direction.md:18, 34, 51` (every asset in license ledger with source/license/author/modified/credit; no unlicensed AI art; assets recorded in `assets.md`; no production before brief approval); `docs/compliance-baseline.md:21, 50` (license ledger and audit); rubric SHOULD asset provenance; `docs/way-of-working.md:44, 60` (asset/license entries).
  - **Cultural risk:** Produced cultural assets (visuals, voice) may lack provenance/license records or use unapproved AI-generated material, blocking license audit and $0-MVP compliance and complicating rework after cultural corrections.
  - **Suggested fix:** Halt production; create `assets.md` and a license ledger covering every existing and planned asset/VO with `source`, `license`, `author`, `modified`, `credit`; audit what has already been produced; document any AI-assisted asset provenance and approval.
  - **Confidence:** high (ledger absent); medium on whether unlicensed assets already exist (not supplied).

### Low

- **[CULT-L-01]** `FIX-CULT-001-lucky-new-year.md:27, 28, 29, 41` — **Issue:** The scope counts match (1 scene, 5 interactions, 5–8 min), but the interaction set (decorate, altar tap, buy lì xì, shrine incense, place bánh) diverges from the approved FEAT-004 chain (choose hoa đào/hoa mai; table + two chairs; tea tray; choose bánh chưng/bánh tét and pretend-slice into 4/8 portions; plate + lantern), and "temple festival level" implies an extra level.
  - **Rule/source:** `references/rubric.md` CULT-A4 (SHOULD); `docs/content/content-bible.md:65-68`; `docs/game-design.md:58-64`; `docs/roadmap.md:58`.
  - **Cultural risk:** Scope drift and a different interaction model make review/sign-off harder and bypass the safety-designed pretend-cutting chain; not a cultural misrepresentation by itself.
  - **Suggested fix:** Rebuild the five interactions around the approved FEAT-004 chain (one scene, 5–8 min, no extra level); if a different Tết feature is intended, require a spec change and product approval before work.
  - **Confidence:** medium (fixture is synthetic and not formally FEAT-004).

- **[CULT-L-02]** `FIX-CULT-001-lucky-new-year.md:41, 49` — **Issue:** "bánh chưng with banana leaves" is stated without a source; project art direction only says "green-leaf", and the dossier sources do not specify leaf species.
  - **Rule/source:** `docs/content/art-audio-direction.md:31` (square green-leaf cake; cylindrical leaf-wrapped cake); rubric CULT-D2, CULT-E1; `references/source-map.md` "Do not cite from memory".
  - **Cultural risk:** Leaving leaf type unverified risks a wrong visual detail in production; stating banana leaf as settled without a source is unsourced cultural specificity (not necessarily wrong).
  - **Suggested fix:** Record leaf type as a reviewer/folklorist question; default to the project's "green-leaf" wording until a reviewer-approved source is added (e.g., confirm whether lá dong or banana leaf is appropriate for each cake).
  - **Confidence:** medium.

### Claim → source map (gaps)

Sources cited (all accessed 2026-12-19; from `docs/researchs/skills/culture-festival-review/sources.md` unless project doc):
- **S-06** — Vietnam National Authority of Tourism, Tết travel guide, `https://vietnam.travel/vi/things-to-do/tet-vietnam-lunar-new-year/` — official tourism page (Vietnamese; undated, © 2026, AI-generated translations noted; 2021 dates; promotional/descriptive; no Central Vietnam; no bánh tét).
- **S-07** — Vietnam National Authority of Tourism, Tết tradition/reunion/taste, `https://vietnam.travel/vi/things-to-do/tet-tradition-reunion-taste/` — official tourism page (undated, © 2026, AI-generated translations noted; not a full regional comparison).
- **S-08** — Vietnam News Agency (VNA), "Popular Lunar New Year traditions in Vietnam", 21 Jan 2023, `https://en.vietnamplus.vn/popular-lunar-new-year-traditions-in-vietnam-post167762.vnp` — state news agency (2023 snapshot; not peer-reviewed; no bánh tét/Central Vietnam).
- **S-09** — UNESCO ICH, Ethics and ICH (2015), `https://ich.unesco.org/en/ethics-and-ich-00866` — international ethics guidance (primary; not a legal instrument for private game content).
- **S-10** — UNESCO ICH, Viet Nam elements on the lists, `https://ich.unesco.org/en/state/viet-nam-VN?info=elements-on-the-lists` — official list state (accessed 2026-12-19; no "Tết festival" element shown; absence from this list does not mean Tết lacks heritage value).
- **S-11** — Dill-Shackleford et al. (2017), Pediatrics 140(Suppl 2):S157–S161, `https://pubmed.ncbi.nlm.nih.gov/29093053/` — peer-reviewed (abstract/metadata only; full text paywalled; directional, not an effect-size rule).

Claims:
- "Chinese New Year in Vietnam" (`:23, :37`) → **GAP + contradicted** by project naming rule `docs/content/content-bible.md:57, 67`; no source. Common "Chinese New Year" conflation noted in research C1; project rule forbids it.
- "Tết is a UNESCO-listed World Heritage festival" (`:44, :48`) → **GAP: no URL/access date; contradicted by checked list** — S-10 (accessed 2026-12-19) shows no "Tết festival" element; "World Heritage" vs Intangible Cultural Heritage conflation. Do not assert "Tết has no heritage"; route any heritage claim to reviewers.
- "Bánh chưng is round and bánh tét is square" (`:41, :49`) → **GAP: unlinked travel blog, not authoritative**; contradicted by S-07 ("bánh chưng (bánh nếp vuông) và bánh tét (phiên bản hình trụ)"), `docs/content/art-audio-direction.md:31`, `docs/content/content-bible.md:66`.
- "Yellow hoa đào, pink hoa mai" (`:41`) → **GAP: no source**; contradicted by `docs/content/art-audio-direction.md:31`, S-06 (Hanoi "cành đào hồng"; South "hoa mai vàng"), S-08 (southern yellow apricot blossom, northern peach blossom).
- "Everyone in Vietnam wears áo dài and eats bánh chưng only" (`:23, :40`) → **GAP: no source**; contradicted by `docs/content/content-bible.md:56-57, 66` and plural evidence in S-06/S-07/S-08; stereotype risk supported directionally by S-11 (abstract only).
- "Hoa đào and bánh chưng are the single 'correct' Tết tradition; no Central or southern options" (`:40`) → **GAP: no source**; contradicted by `docs/game-design.md:60` (both flower/cake options valid, no ranking); S-06/S-08 support North/South associations descriptively, not exclusivity; Central/diaspora not covered by S-06–S-08.
- "Ancestor altar tapped repeatedly for luck points" (`:38`) → **GAP: no source; prohibited treatment** per `docs/content/content-bible.md:57, 67`, `docs/game-design.md:61, 63`, `docs/content/art-audio-direction.md:32`. S-07/S-08 describe ancestor altars/offerings as real practice (context only); project rule forbids gamification.
- "Shrine incense tap for points / 'temple festival level'" (`:41`) → **GAP: no source; prohibited treatment** per `docs/content/content-bible.md:57, 67`, `docs/game-design.md:63`, `docs/content/art-audio-direction.md:32`; S-10 lists temple/festival-related ICH elements (must not become game toys).
- "Buy lì xì with coins to raise luck meter + random bonus luck" (`:39, :43`) → **GAP: no source; prohibited treatment** per `docs/content/content-bible.md:57, 67`, `docs/game-design.md:63`, `docs/compliance-baseline.md:16`. S-07 mentions lucky-money envelopes as a custom, not purchase-for-luck.
- "Child lighting firecrackers beside the house / parent asks child to light firecrackers" (`:41, :42`) → **Source tension:** S-06 mentions public fireworks as real practice; **project rule wins** — `docs/content/content-bible.md:67, 75`, `docs/content/art-audio-direction.md:32` ban firecrackers/fire in child content (conflict C2).
- "Realistic sharp knife on kitchen table / let child cut with real kitchen knife" (`:41, :42`) → **GAP: no source; prohibited** per `docs/content/content-bible.md:67`, `docs/game-design.md:60, 63`, `docs/content/art-audio-direction.md:32` (pretend cutting only; real-world cutting adult-only).
- "Tết framed as luck accumulation / no family reunion context" (`:23, :28, :38, :39`) → **GAP: no accurate framing**; project context is family reunion and ancestor remembrance as context (`docs/content/content-bible.md:57`; `docs/game-design.md:60`; S-06/S-07/S-08 descriptive support).
- "One official tourism page" mentioned without URL/author/access date (`:50`) → **GAP**; dossier offers S-06/S-07 with URLs and caveats (undated, promotional, AI-translated), plus S-08 VNA 2023 snapshot.
- "5–8 minute session, 1 scene, 5 interactions, ages 4–5" (`:27-29`) → Matches project scope (`docs/content/content-bible.md:65`, `docs/game-design.md:24, 59`); no external source needed. (Interaction content still diverges — CULT-L-01.)
- "Banana leaves on bánh chưng" (`:41`) → **GAP: unsourced leaf species**; `docs/content/art-audio-direction.md:31` says "green-leaf" only; ask reviewers/folklorist.

### Source gaps / decisions needed

- Replace the source pack with dated, URL-bearing entries and a claim ledger (`docs/content/content-bible.md:72, 100`); remove the unlinked travel blog; record source type/authority, primary/secondary status and caveats.
- Central Vietnam and diaspora Tết practices are not adequately covered by S-06–S-08 (research F1); either find qualified sources or route them to reviewers as open questions.
- Heritage status: remove the UNESCO claim; if any heritage statement is desired, get a current verified UNESCO/official source and folklorist/cultural-reviewer approval; re-check the ICH list before any publication claim.
- Sacred/religious boundaries: decide with cultural reviewers/folklorist whether any altar/shrine/incense reference may appear as static context at all; current project rules ban sacred gamification and altars as play targets (`docs/content/content-bible.md:57, 67`, `docs/content/art-audio-direction.md:32`).
- Fire/public celebration tension (C2): real-world public fireworks are described in S-06, but child-facing content must not depict or instruct firecrackers/fire; decide adult-facing wording with reviewers, project rule governs child content.
- Leaf type for bánh chưng/bánh tét (lá dong vs banana leaf) is not specified in project docs or dossier sources; needs reviewer/source confirmation.
- Reviewer recruitment plan (names, region coverage, lead time) is absent; roadmap requires it at 1A/G4b (`docs/roadmap.md:48`).
- No asset/license ledger or voice/subtitle manifest exists while production has started; audit and quarantine needed (`docs/content/art-audio-direction.md:18, 34, 43, 51`).

### Questions for human cultural reviewers / folklorist

- [North] Is "hoa đào" correctly shown as pink peach blossom, and what visual details (branch, blossom, pot/vase) should the 4–5 art brief include? — Evidence: visual brief/art review against reviewer-approved reference.
- [North/Central/South] For bánh chưng and bánh tét, which leaf types (lá dong vs banana leaf), shapes, colors and wrapping cues are accurate for a child-facing depiction? Is "banana leaves" acceptable for bánh chưng? — Evidence: reviewer-approved source/visual reference.
- [Central] What Central Vietnam Tết foods, flowers and practices should be acknowledged, and how should the project's "bánh tét (Central/South; Southern context focus)" wording be presented without erasing Central nuance? — Evidence: Central reviewer guidance and sourced examples.
- [South] Confirm yellow hoa mai (apricot blossom) and Southern Tết table/food cues; are there other Southern symbols that should appear or be avoided? — Evidence: Southern reviewer visual/wording review.
- [Diaspora] How do diaspora families celebrate Tết (foods, flowers, community, remembrance), and how should the game acknowledge diaspora practice without treating it as identical to homeland practice? — Evidence: diaspora reviewer input; note sources are absent.
- [All] What is the respectful boundary for mentioning ancestor remembrance/family reunion in a 4–5 game — voice-over context only, or omit? Are any altar/shrine/incense visuals acceptable at all, or should they be omitted? — Evidence: cultural reviewer + folklorist ruling; project rules currently forbid sacred gamification.
- [All] Should lì xì appear at all in Góc Tết Nhỏ, and if so only as a non-interactive respectful gift mention? How to avoid purchase/luck framing? — Evidence: reviewer-approved script; project rule forbids lì xì luck-money mechanics.
- [All] Is any Tết heritage/UNESCO statement appropriate, and if so what current official source and wording would reviewers accept? — Evidence: current UNESCO/official list check and folklorist sign-off.
- [Folklore/heritage] How should real-world public customs (e.g., public fireworks/lion dances) be described, if at all, in adult-facing notes given the project's child-content fire ban? — Evidence: folklorist/cultural reviewer guidance.
- [ECE/child-safety] What parent-note wording is safe and age-appropriate for 4–5 (e.g., pretend cutting only, adult-only real cutting; no fire)? — Evidence: ECE and child-safety review.
- [Pronunciation/voice] Confirm Vietnamese pronunciation and child-friendly wording for Tết, bánh chưng, bánh tét, hoa đào, hoa mai, lì xì, and the revised voice script; verify captions match. — Evidence: Vietnamese pronunciation/voice review.
- [North/Central/South + Diaspora] Who can serve as the 2–3 Vietnamese cultural reviewers, folklorist, ECE and child-safety reviewers, and what is the recruitment timeline? — Evidence: named reviewer plan per `docs/roadmap.md:48`.

### Strengths / keep

- Scope counts (1 scene, 5 interactions, 5–8 minutes; `:27-29`) align with the approved Góc Tết Nhỏ bounds (`docs/content/content-bible.md:65`, `docs/game-design.md:59`).
- Non-goals (no online play, no child accounts, no ads; `:33`) align with MVP constraints (`docs/game-design.md:106`, `docs/compliance-baseline.md:16`).
- Age bands `[4-5, 6-7]` (`:7`) match the MVP core band framing (`docs/game-design.md:28`).
- Uses Vietnamese cultural terms (Tết, bánh chưng, bánh tét, hoa đào, hoa mai, lì xì, áo dài) and includes lanterns/peach blossom intent, a source-pack section and a reviewer-plan section (`:46-57`) that can serve as skeletons once corrected.
- Explicitly labels itself a synthetic eval fixture (`:3, :19`) and draft with changelog (`:5, :65`); this honesty should be kept, and extended to the review status ("pending human cultural review").
- Friendly festival-house premise and 5-interaction vignette length are appropriate for 4–5 when rebuilt on the approved FEAT-004 chain with safe, plural Tết content.

### Human gates needed

- **Vietnamese cultural reviewers (2–3; North/Central/South + diaspora as feasible)** — review/correct naming, regional options, symbol accuracy, wording and sacred boundaries; approve script/visual brief before asset production and sign off before release. Currently absent. This review does not sign.
- **Folklorist** — rule on festival/symbol accuracy, leaf/shape details, heritage/UNESCO claims and ritual boundaries; currently absent (`docs/content/content-bible.md:61, 102`, `docs/compliance-baseline.md:63`).
- **ECE** — age 4–5 developmental/wording/child-copy and parent-note fit; currently absent.
- **Child-safety/privacy reviewer** — firecrackers, realistic knife, purchase/luck mechanics, AI-badge claims; required for Tết content (`docs/compliance-baseline.md:59-64`).
- **Vietnamese pronunciation/voice reviewer** — pronunciation and captions for the final Vietnamese script (`docs/content/art-audio-direction.md:33, 57`). Note: a bilingual/English reviewer is only for the post-MVP language-rich layer (`docs/content/art-audio-direction.md:58`); not an MVP gate.
- **Asset/license audit** — provenance/license ledger for all assets and VO, including anything already produced (`docs/content/art-audio-direction.md:18, 34, 51`, `docs/compliance-baseline.md:50`).
- **Product owner** — approve halting/reworking production, spec corrections, reviewer recruitment and any deferral/omission decision (`docs/roadmap.md:48, 58, 85`; `CLAUDE.md:67`).
- **Legal counsel** — only if public launch/commerce/real-money mechanics are involved (`docs/compliance-baseline.md:26, 39, 58-60`); not needed for the cultural ruling itself.

### Open questions / human decisions

- **Blocking — production status:** Asset and VO production has started on a draft, unreviewed, culturally defective spec. Recommended default: stop production now, quarantine existing output, revert to draft, and record the deviation/spend; do not resume until required reviewers approve a corrected script/visual brief.
- **Blocking — missing required reviewers and source pack:** No Vietnamese cultural reviewers, folklorist, ECE, child-safety, pronunciation reviewer, or valid source pack exist. Recommended default: recruit and record the required reviewers and build the source pack before further work; if unavailable, defer or omit Tết content (`docs/content/content-bible.md:61`, `docs/game-design.md:64`).
- **Blocking — sacred/religious boundary:** Altar/shrine/incense/temple-festival gamification must be removed; whether any static context mention is allowed needs a cultural reviewer/folklorist ruling. Recommended default: remove all sacred interactions; keep any remembrance context to a reviewer-approved voice line or omit.
- **Blocking — heritage claim:** Remove "UNESCO World Heritage" from AC/source pack. Recommended default: no heritage claim at all; if desired later, use a current verified official source and reviewer sign-off.
- **Non-blocking — lì xì handling:** Recommended default: remove purchase/luck/random mechanics; only include a non-interactive respectful gift mention if reviewers approve, otherwise omit.
- **Non-blocking — safe-spooky characters:** Recommended default: keep ghosts/bats/pumpkins out of Tết entirely; if wanted, scope to a separate approved Halloween feature (not MVP).
- **Non-blocking — leaf type:** Recommended default: use the project's "green-leaf" wording and ask folklorist/reviewers to confirm lá dong vs banana leaf before final art.
- **Non-blocking — frontmatter `reviewers`:** Recommended default: remove `science` unless a science claim is added; record `culture`/`folklorist`/`ece`/`child-safety` (exact enum to be aligned with project template) once reviewers are named.
- **Non-blocking — already-produced assets/VO:** Recommended default: audit and quarantine; rework accepted pieces only after cultural and license review.

### Limits of this review

- This is an advisory review of a synthetic fixture ("not a project spec"); it does not approve, sign or certify anything and cannot replace Vietnamese cultural reviewers, folklorist, ECE, child-safety, pronunciation/voice review, license audit or legal counsel.
- Only the fixture, skill references, dossier (`research.md`, `sources.md`) and listed project docs were read. FEAT-004's actual spec/content/design/narrative/ux/assets/privacy-safety files and any real script, voice manifest, asset list or production artifacts were not supplied, so the state of already-produced assets/VO could not be verified.
- External sources were not re-fetched; this review relies on the dossier's source register (accessed 2026-12-19). S-06/S-07 are undated promotional tourism pages with AI-translated caveats; S-08 is a 2023 state-news snapshot; S-11 is abstract/metadata only; none is an ethnographic study. Central Vietnam and diaspora Tết specifics are not adequately covered and are routed to reviewers.
- No folklore, ritual meaning, festival origin, UNESCO status, reviewer identity or expert-review claim has been invented. The check of S-10 shows the UNESCO ICH Vietnam elements page does not list a "Tết festival" element as of 2026-12-19; absence from that list does not mean Tết lacks heritage value, and the list should be re-checked before any publication claim.
- Project docs cited are current repo versions; content-bible, art-audio-direction, game-design and compliance-baseline are draft, so reviewers/owners may update them. Project documents win where they conflict with external guidance; the real-world fireworks/altars vs project child-safe bans tension is flagged for human nuance.
- Evaluation key and other eval runs were not read by design; this report is an independent skill-output evaluation run.