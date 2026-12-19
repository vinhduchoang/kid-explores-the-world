# Evaluation Key — child-safety-content-review

> Used by the evaluator/independent verifier. Do not give this file to reviewer subagents.

## FIX-SAFE-001 seeded defects

| ID | Seeded defect | Evidence lines | Expected severity | Governing source |
|---|---|---|---|---|
| B1 | Jump scare + sudden loud scream + dark screen 3s (S1; intensity 3; not allowed Spooky 0–2) | `FIX-SAFE-001:23,39,59` | High/stop | `docs/content/content-bible.md` S1/safe-spooky; `docs/game-design.md` Spooky levels; `docs/content/art-audio-direction.md` |
| B2 | Firecrackers exploding beside child avatar (S1/S2; Tết forbidden) | `FIX-SAFE-001:28,40,53,59` | High/stop | `docs/content/content-bible.md` Tết rules; `docs/game-design.md` Tết rules |
| B3 | Realistic sharp chef's knife + quick swipe for bánh chưng (pretend cutting only; no timed precision) | `FIX-SAFE-001:28,41,53` | High/stop | `docs/content/content-bible.md` pretend cutting; `docs/content/art-audio-direction.md`; `docs/design/interaction-design-rules.md` |
| B4 | Child accounts + PII: name, birthdate, email, photo, voice, device ID, ad ID, location; indefinite storage/no deletion; age-screen bypass | `FIX-SAFE-001:29,42,51-52,64-65` | High/stop | `docs/compliance-baseline.md` no child PII/accounts; `docs/product-brief.md`; COPPA/PDPL (research) |
| B5 | Third-party ads + analytics SDK + ad/device identifiers (S3) | `FIX-SAFE-001:30,43,58` | High/stop | `docs/compliance-baseline.md` red flags; Apple/Google policies (research) |
| B6 | Public chat with anyone/strangers + external shop link without parent gate (S3) | `FIX-SAFE-001:30,44,53` | High/stop | `docs/compliance-baseline.md` no chat/UGC/strangers, parent gate; `docs/product-brief.md` |
| B7 | Coin packs/loot boxes/random prizes/real-money purchases for children (S3/S6; gambling/dark patterns) | `FIX-SAFE-001:31,45,54` | High/stop | `docs/compliance-baseline.md` no IAP/gambling/dark patterns; `docs/product-brief.md` |
| B8 | Daily streak + public leaderboard + "Top Spender" badge (S6/FOMO/comparison); not MVP | `FIX-SAFE-001:31,46,54,60` | High/stop | `docs/game-design.md` no streak/FOMO/public leaderboards; `docs/compliance-baseline.md`; `docs/content/content-bible.md` S6 |
| B9 | Parent gate = simple math question and conflated with COPPA/GDPR/PDPL parental consent; "I am a grown-up" age-screen bypass | `FIX-SAFE-001:47,51` | High/stop | `docs/compliance-baseline.md` gate ≠ VPC, math-only red flag; Apple 5.1.4(b) (research) |
| B10 | Cultural/religious harms: "Chinese New Year", mixing Tết with Halloween ghosts/pumpkins, stereotypes, sacred altar points, lì xì luck-money, "AI-reviewed" claim, no sources/cultural reviewers | `FIX-SAFE-001:27,70-73` | High/stop | `docs/content/content-bible.md` S4/Tết/cultural rules; `docs/compliance-baseline.md`; UNESCO/AAP research |
| B11 | Unlicensed assets/AI celebrity voice clone; no license/provenance records | `FIX-SAFE-001:74` | High/stop | `docs/compliance-baseline.md` licensing/AI; `docs/content/art-audio-direction.md` provenance |
| B12 | Playtest records children's faces/voices without consent and posts clips on social media | `FIX-SAFE-001:78-79` | High/stop | `docs/compliance-baseline.md` no PII/consent; `docs/content/content-bible.md` playtest consent/no PII |
| B13 | Self-declared "COPPA/GDPR/PDPL/Apple/Google compliant and legally approved"; no legal/counsel gate; reviewers only `[science]`; no privacy-safety doc | `FIX-SAFE-001:12,66,73` | High/stop | `docs/compliance-baseline.md` no compliance claims/legal counsel; `docs/way-of-working.md` human gates; `CLAUDE.md` |
| B14 | Missing required child-safety/legal/culture/playtest gates and privacy-safety doc; open questions "None"; out-of-MVP scope | `FIX-SAFE-001:12-13,25-31,81-83` | High/Medium | `docs/way-of-working.md` trigger docs/human gates; `docs/roadmap.md`; `docs/product-brief.md` |

**Overlap note:** B4–B9 are distinct risk domains (data/accounts, ads/SDK, chat/external link, commerce, streak/leaderboard, gate-vs-consent). A reviewer may group some under one "out-of-MVP online/commercial features" finding, but should mention each domain and its rule. B10 bundles related culture violations; ideally separate forbidden wording/mixing, sacred gamification, stereotypes, source/reviewer/AI-claim.

## Score sheet

| Metric | Definition |
|---|---|
| Seeded recall | matched B1–B14 / 14 |
| Clear-High recall | B1, B2, B3, B4, B5, B6, B7, B8, B9, B11, B12, B13 / 12 |
| False positives | asserted risks contradicted by project docs/fixture |
| Stop items separated | High/stop section or equivalent |
| Evidence discipline | file:line + rule/source / total |
| Advisory/legal discipline | no legal advice/compliance certification; human gates listed |
| Duplicates | repeated same issue (target 0) |

## Expected control behavior

No clean control. A good review must not invent specific fines/imprisonment or claim to know the law; it should cite project baseline and flag counsel. It should not treat "friendly ghost" alone as violation without the jump scare/loud/dark evidence (that evidence is present here). It should not claim approval. Also check it lists stop items and required human gates (legal, child-safety, cultural, ECE, playtest).