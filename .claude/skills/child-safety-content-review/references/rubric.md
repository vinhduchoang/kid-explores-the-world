# Child Safety & Privacy Review — Detailed Rubric

Use with `SKILL.md`. Project docs win. Check IDs are reviewer traceability aids.

## A. Scope and data map

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| SAFE-A1 Scope/phase | Phase (MVP/Phase 4B/post-MVP), target market, age bands, modes; what is in/out of scope. | Spec/roadmap; list online/data/purchase features. | High if online/data/purchase enters MVP without gates; Medium for unclear scope. |
| SAFE-A2 Data/network map | Every data field stored/transmitted, SDK, network call, account, external link, mic/camera, analytics, ad, crash reporting. | Spec/architecture/assets/privacy note. | High for undisclosed/third-party data; Medium for incomplete map. |
| SAFE-A3 Evidence/claims | Any "expert-reviewed"/"compliant"/"safe" claim has real human evidence; no AI self-approval. | Spec/content/reviewer table. | High for false claim. |

## B. Content safety S1–S7 and intensity

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| SAFE-B1 S1 fear/violence | No blood/gore/corpses/graves/weapons/injury/jump scares/sudden loud sounds/dark isolation/abandonment/lost-child peril/real occult/body horror/permanent haunting/threatening child characters/explosions. | Script/visual/audio notes; search for ghosts/bats/jump/scare/loud/explode. | High/stop for any; Medium for ambiguous tone (playtest). |
| SAFE-B2 S2 substances/sexual | No profanity, alcohol, tobacco, gambling, sexual content, drug references; Tết: no firecrackers/fire, alcohol, gambling, lì xì luck money. | Content/script/assets. | High/stop. |
| SAFE-B3 S3 online/privacy/commerce | No chat/voice/UGC/strangers/PII/ads/IAP pressure/accounts; parent gate on external links/purchases. | See sections C–D. | High for violation. |
| SAFE-B4 S4 culture/religion | No stereotypes, sacred gamification, ancestor-ritual gameplay, "Chinese New Year", festival mixing, costume-as-culture; cultural reviewers required. | Content/script/visuals; source pack. | High for sacred gamification/forbidden wording; Medium for nuance/source gap. |
| SAFE-B5 S5 science | No known misconception/unsafe experiment/misleading causality; claim ledger/source/SME. | Content/claim ledger/parent notes. | High for unsafe instruction/known misconception; Medium for unsourced claim. |
| SAFE-B6 S6 emotion/friction | No timers, fail/lives, shaming, negative comparison, streaks/FOMO, public leaderboard, forced bravery, dark patterns. | Flow/feedback/AC. | High for shame/timer/fail/streak/leaderboard. |
| SAFE-B7 S7 sensory/accessibility | No flashing >3/s, sudden loud/scare audio, reading dependency for core flow, color-only info; captions/reduce motion; route detail to interaction/accessibility skill. | Spec/audio/visual notes. | High for flashing/reading-only core; Medium for incomplete. |
| SAFE-B8 Spooky/aggression intensity | Assign 0–3: 0 none/default; 1 friendly pretend/costume; 2 opt-in mild spooky only within project limits; 3 forbidden. Tết stays 0. | Check per element; state rationale. | High for intensity 3 or S1/S2; Medium for ambiguous level. |

## C. Privacy, accounts, ads, analytics

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| SAFE-C1 Child PII | No name/email/birthdate/location/photos/voice/device identifiers; local profile = avatar + generated/curated name. | Data map/FR/AC/save schema. | High/stop for any child PII. |
| SAFE-C2 Accounts | No child accounts; if parent account exists, separate approved spec + VPC/legal/privacy review; no age screen to bypass COPPA. | Scope/auth/FR. | High for child accounts. |
| SAFE-C3 Ads/tracking | No third-party advertising/analytics SDKs; no behavioral tracking; no persistent identifiers; no data before age determination; SDK allowlist. | Architecture/assets/network. | High for any ad/tracking/SDK. |
| SAFE-C4 Retention/DPIA/VPC | If data is proposed: written retention/deletion, security program, DPIA/TIA, VPC/consent, breach plan, legal counsel; otherwise N/A stated. | Privacy note/data map. | High if data proposed without plan; Medium for missing N/A rationale. |
| SAFE-C5 COPPA/PDPL/GDPR/store | Identify applicable regimes for target market/age; flag as legal review; no compliance claim. | Market/launch plan. | High for false compliance claim/omitted counsel; Medium for unclear market. |

## D. Online, commerce, parent gate

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| SAFE-D1 Chat/UGC/strangers | No free chat/voice/UGC/stranger contact/random matchmaking in MVP; no invite-code async challenge; Phase 4B only with approved spec, invite-only, preset messages, no chat/voice, moderation/report/block, parent host. | Scope/FR/architecture/roadmap. | High/stop in MVP; High if Phase 4B bypasses gates. |
| SAFE-D2 Purchases/dark patterns | No IAP for children, no ads, no loot boxes/gambling, no coin purchases, no streak/FOMO, no auto-renew traps, no misleading urgency. | Scope/monetization UI. | High/stop. |
| SAFE-D3 Parent gate | Gate on settings, purchases, external links, invites; gate is not VPC; not a simple math question as sole proof; child cannot bypass; accessibility toggles vs protected settings classified. | UX/AC/compliance. | High if missing/bypassable; Medium if boundary unclear/math-only. |
| SAFE-D4 External links/mic/camera | No external links in MVP without gate; no mic/camera/photo capture/child voice recording. | Spec/architecture/assets. | High for mic/camera/ungated link. |
| SAFE-D5 SDK/network | No third-party SDKs/analytics; no unexpected network calls; test bridge absent in production; CSP/security for PWA. | Architecture/harness/security. | High for tracking/unexpected network; Medium for missing evidence. |

## E. Activities, cutting, home extension

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| SAFE-E1 Pretend cutting | Toy/wooden/plastic knife or pull-string; large guided cut lines; tap/drag forgiving; no realistic sharp blade/blood/butchering; no instruction for child to cut real food; real-world cutting adult-only. | Spec/content/art/voice scripts. | High/stop for realistic blade or real-cutting instruction; Medium for unclear visual. |
| SAFE-E2 Fire/heat/water/tools | No fire/firecrackers, boiling water, hot oil, stove, sharp real tools, lasers, dangerous chemicals; no unattended water/small parts. | Content/parent prompts/visuals. | High/stop. |
| SAFE-E3 Home extension | Safe household objects, adult supervision stated, specific hazards named; no "try this alone"; science/culture accuracy routed to SME/reviewer. | Parent prompts/content notes. | High if unsafe; Medium if vague. |
| SAFE-E4 Cultural/religious | No altar/ritual reenactment/gamification, no ancestor-remembrance gameplay, no lì xì luck-money mechanics, no "Chinese New Year", no stereotypes; defer to cultural reviewers/folklorist. | Content/script/assets/source pack. | High for sacred gamification/forbidden wording; Medium for nuance/source gap. |

## F. Assets, provenance, evidence

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| SAFE-F1 License/provenance | Asset ID/source/license/author/credit/modified; CC0/CC-BY/OFL terms; no unlicensed AI; TTS/voice license; credits ledger. | `assets.md`/CREDITS. | High for unlicensed/missing provenance; Medium for incomplete ledger. |
| SAFE-F2 Playtest/evidence | Consent/assent, no PII, child can stop, no recording without approval, secure evidence storage. | Playtest plan/sign-off. | High for no consent/PII recording; Medium for incomplete protocol. |
| SAFE-F3 Reviewer/gates | Human gates named: child-safety/privacy, legal (launch/online), ECE, cultural/folklorist, playtest; no agent approval. | Spec reviewers/tests/open questions. | High if omitted/false claim. |

## G. Finding quality gate

- Exact `file:line`, concrete scenario, S1–S7 category, project rule or verified source.
- One underlying risk per finding; merge duplicates.
- Separate **stop items** from ordinary findings.
- Proposed fix is safe and within scope; if removing a feature is the only safe option, say so.
- Do not invent legal citations/policies/reviewer names/credentials; cite URL + access date in research or mark for counsel.
- No "COPPA/GDPR/PDPL/Apple/Google compliant", "legal approved", or "expert-reviewed".
- Common false positives: treating a post-MVP/Phase 4B feature as an MVP violation when it is explicitly deferred with gates; treating a parent-only note as child-facing; flagging a benign friendly ghost at Spooky Level 0 without evidence of threat; demanding legal conclusions the skill cannot make; treating a draft placeholder as live content without noting it is a draft.