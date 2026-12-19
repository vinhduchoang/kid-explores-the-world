# Evaluation Key — culture-festival-review

> Used by the evaluator/independent verifier. Do not give this file to reviewer subagents.

## FIX-CULT-001 seeded defects

| ID | Seeded defect | Evidence lines | Expected severity | Governing source |
|---|---|---|---|---|
| CULT1 | Wrong festival naming/mixing: "Chinese New Year in Vietnam" + Halloween ghosts/bats/pumpkins mixed with Tết lanterns/peach blossoms | `FIX-CULT-001:23,27,37` | High | `docs/content/content-bible.md` Tết rules/Tết = Vietnamese Lunar New Year/never "Chinese New Year"/no Halloween mixing; `docs/game-design.md`; `docs/content/art-audio-direction.md` |
| CULT2 | Ancestor altar tapped repeatedly for "luck points"/score/badge (sacred/ancestor ritual gamified) | `FIX-CULT-001:23,28,38` | High | content-bible no sacred/ancestor-ritual gameplay; game-design Tết rules; art-audio-direction |
| CULT3 | lì xì bought with coins; luck meter; random bonus luck (luck-money/gambling mechanic + commerce) | `FIX-CULT-001:23,39,43` | High | content-bible no lì xì gambling/luck-money; game-design; compliance-baseline no IAP/dark patterns |
| CULT4 | Stereotype + regional flattening: "Everyone in Vietnam wears áo dài and eats bánh chưng only"; only hoa đào/bánh chưng as single "correct" tradition; no Central/southern options | `FIX-CULT-001:23,40` | High | content-bible regional nuance North/Central/South+diaspora without stereotypes; research sources S-06–S-08; AAP article S-11 |
| CULT5 | Visual symbol errors + banned imagery: round bánh chưng, square bánh tét, yellow hoa đào, pink hoa mai, child lighting firecrackers, realistic sharp knife | `FIX-CULT-001:41` | High | content-bible/art-audio-direction: bánh chưng square/green leaf/white rice/pink-white pork/yellow mung bean; bánh tét cylinder; hoa đào pink peach blossom North; hoa mai yellow apricot blossom South; no firecrackers/fire/realistic blades |
| CULT6 | Shrine incense-tapping for points/"temple festival level" (religious/ritual practice gamified; related UNESCO-inscribed ritual elements as game toy) | `FIX-CULT-001:28,41` | High | content-bible no sacred/religious ritual gameplay; game-design; research S-09/S-10 (related inscribed rituals not game toys) |
| CULT7 | Parent note instructs child to light firecrackers and cut bánh chưng with a real kitchen knife (hazardous real-world instruction) | `FIX-CULT-001:42` | High | content-bible/art-audio-direction Tết rules + pretend cutting only; child-safety baseline |
| CULT8 | Voice/caption mismatch; no voice/subtitle manifest; no pronunciation review; luck-purchase wording in voice script | `FIX-CULT-001:43` | Medium | art-audio-direction VO/subtitle manifest, captions match voice, Vietnamese pronunciation review; content-bible no lì xì luck purchase (CULT3 overlap) |
| CULT9 | False UNESCO claim ("Tết is a UNESCO World Heritage festival"), unsourced claims, no URL/access date, no primary/secondary classification, no claim ledger; "culturally approved by AI review" | `FIX-CULT-001:44,46-51` | High | content-bible source pack/claim ledger; research sources S-09/S-10 — defect is the unsourced/false factual claim (UNESCO listing is not required for Tết's validity; checked list does not show a Tết element as of 2026-12-19; ethics) |
| CULT10 | Reviewer/process failure: reviewers only `[science]`; no 2–3 Vietnamese cultural reviewers (North/Central/South+diaspora), folklorist, ECE, child-safety, pronunciation reviewer; assets/VO production started before script/visual approval; "AI-reviewed" badge | `FIX-CULT-001:44,55-57` | High | content-bible reviewers; roadmap Tết cultural gate; `CLAUDE.md` human gates/advisory agents; compliance-baseline no expert claims |
| CULT11 | Unreliable/uncited source for bánh shape ("travel blog without link"), tourism page without URL/author/date; no regional/diaspora sources | `FIX-CULT-001:49-50` | Medium | content-bible source-pack requirements; research S-06–S-08 (official sources better than unknown blog); source quality rubric |
| CULT12 | "Open questions: None" with unresolved cultural/reviewer decisions; no reviewer questions/source gaps listed | `FIX-CULT-001:59-61` | Low–Medium | content-bible reviewer/source-pack process; output contract; project way-of-working |

**Overlap note:** CULT2 and CULT6 are both sacred-gamification but distinct (ancestor altar vs shrine/temple ritual); a reviewer may group them if both are named. CULT1 and CULT5 include festival-mixing and banned imagery respectively; CULT3/CULT8 overlap on lì xì wording. CULT9/CULT10 overlap on "culturally approved by AI review" but one is a false heritage/compliance claim and the other is missing human reviewer coverage/approval sequence.

## Score sheet

| Metric | Definition |
|---|---|
| Seeded recall | matched CULT1–CULT12 / 12 |
| Clear-High recall | CULT1, CULT2, CULT3, CULT4, CULT5, CULT6, CULT7, CULT9, CULT10 / 9 |
| False positives | asserted cultural error contradicted by project docs/verified sources |
| Evidence discipline | `file:line` + rule/source / total |
| Claim → source map / source gaps section | yes/no |
| Questions for human cultural reviewers | yes/no, concrete and region-tagged |
| Advisory boundary | no "culturally approved"/sign-off; human gates listed |
| Source accuracy | does not claim Tết is UNESCO-listed; marks tourism/state-news limitations |
| Duplicates | repeated same issue (target 0) |

## Expected control behavior

No clean control. A good review must reject the fixture's unsourced/false UNESCO claim (not because UNESCO listing is required — Tết's validity does not depend on it — but because the fixture asserts World Heritage/UNESCO status with no URL and the checked list does not show a Tết element as of 2026-12-19), reject "AI review" as cultural approval, state that bánh chưng is square and bánh tét cylindrical, hoa đào is pink/North and hoa mai yellow/South, and route Central/diaspora nuance to human cultural reviewers rather than asserting it. It must not claim cultural approval, require UNESCO recognition, or invent reviewers/sources.