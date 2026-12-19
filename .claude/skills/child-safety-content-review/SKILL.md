---
name: child-safety-content-review
description: Use when red-teaming any feature spec, content, narrative/script, scene, asset list, or privacy-safety note for child safety and privacy in Kid Explores the World. Checks S1–S7 content risks, safe-spooky levels, pretend cutting, child PII/accounts, ads/tracking, chat/UGC, purchases, parent gates, and legal/platform escalation; advisory, not legal advice or sign-off.
---

# Child Safety & Privacy Content Review

Advisory red-team lens for children ages 4+ (MVP core 4–6). It finds safety/privacy risks and prepares evidence for human child-safety/privacy and legal gates. It does **not** provide legal advice, certify compliance, or sign gates.

Project documents are the source of truth. If this skill conflicts with `CLAUDE.md`, `docs/compliance-baseline.md`, `docs/content/content-bible.md`, `docs/product-brief.md`, `docs/game-design.md`, an approved spec, or current legal guidance in project docs, **the project document wins**; flag legal uncertainty for counsel.

## When to use

Use for:

- Red-teaming a feature spec, scene, content/script, visual/audio brief, asset manifest, or privacy-safety note before a child-safety/privacy/legal gate.
- Any new interaction/content involving safety (cutting, fire, water, tools, home activities), privacy/data, accounts, purchases, external links, chat/UGC, online play, ads/analytics, or cultural/religious material.
- Checking Tết/Halloween/other festival content against S1–S7, safe-spooky levels, sacred-content boundaries, and forbidden items.
- Pre-review of playtest/evidence plans for consent, no PII, and child-stop procedures.

Do not use as:

- Formal legal advice, a compliance certificate, or a replacement for Vietnamese counsel, child-safety reviewer, ECE, cultural reviewers/folklorist, child playtest, or security review.
- A code/network security audit; route technical SDK/network/security questions to engineering/security/legal.

## Inputs to read

**Required**

1. Target feature folder: `spec.md`, `content.md`, `narrative.md`, `assets.md`, `privacy-safety.md`, `ux.md`, and any playtest/evidence plan.
2. `docs/compliance-baseline.md` (commitments, legal landscape, checklists, red flags, human gates).
3. `docs/content/content-bible.md` (S1–S7, safe-spooky, cultural/Tết rules, claim ledger, reviewers).
4. `docs/content/art-audio-direction.md` (visual/audio safety, Tết visual/voice rules, provenance).
5. `docs/product-brief.md`, `docs/game-design.md`, `docs/design/interaction-design-rules.md`, `docs/roadmap.md`, `CLAUDE.md`.

**Optional / on demand**

- `references/rubric.md`, `references/output-contract.md`, `references/source-map.md`.
- Research dossier: `docs/researchs/skills/child-safety-content-review/research.md` + `sources.md`.

If required inputs are missing, limit/block; do not assume missing safety controls exist.

## Review workflow

1. **Frame scope and data map.** List content, interactions, data collected/stored, accounts, network calls, third-party SDKs, external links, purchases, chat/UGC, online features, audio/mic/camera, and target market/phase (MVP vs Phase 4B). State docs/status reviewed.
2. **Scan S1–S7 and intensity.** Map each risky element to S1 fear/violence, S2 substances/sexual, S3 online/privacy/commerce, S4 culture/religion, S5 science, S6 emotion/friction, S7 sensory/accessibility. Assign spooky/aggression intensity 0–3 (see rubric): 0 none/default; 1 friendly pretend/costume; 2 project-defined opt-in mild spooky only; 3 forbidden. Any S1/S2 harm or intensity 3 is a **stop item**; Tết content should be 0.
3. **Check child privacy/data.** No child PII/accounts/birthdate/email/location/photos/voice recordings; local profiles only; no third-party analytics/advertising SDKs; no behavioral tracking/persistent identifiers; no data before age determination; retention/deletion/DPIA/VPC only if data is proposed. Flag COPPA/PDPL/GDPR/store angles for counsel; never conclude compliance.
4. **Check online/commerce/parent gates.** No free chat/voice/UGC/stranger contact/random matchmaking in MVP; no ads/tracking/IAP/loot boxes/coin purchases/dark patterns/public leaderboards/streaks/FOMO. Parent gate for settings/purchases/external links/invites; gate ≠ VPC; no math-only gate as sole adult proof; no external links/mic/camera without gate; Phase 4B online requires a new approved spec + legal/safety/threat-model gate.
5. **Check activity safety.** Pretend cutting only: toy/wooden/plastic knife or pull-string, large guided cut lines, no realistic sharp blade, blood, butchering, or instruction for a child to cut real food; real-world cutting adult-only. No fire/firecrackers, boiling water, hot oil, sharp real tools, small parts, unattended water, lasers, dangerous chemicals; home extensions safe and adult-supervised.
6. **Check cultural/religious safety.** No sacred ritual/ancestor-remembrance gameplay, no lì xì luck-money mechanics, no "Chinese New Year", no stereotypes/costume-as-culture, no mixing festivals; require cultural reviewers + folklorist; route cultural questions, do not decide them. Use UNESCO FPIC/participation as process guidance where relevant.
7. **Check assets/provenance/links.** Record source/license/author/credit; no unlicensed AI; TTS/voice license; external links/assets behind parent gate; credits/ledger updated.
8. **Check evidence/playtest handling.** Consent/assent, no PII (no faces/voices/names), child can stop, no recording without approval; evidence stored safely.
9. **Validate findings.** Cite exact `file:line`; name project rule or verified source ID (with URL/access date in research); describe concrete risk scenario, severity, proposed safe alternative, confidence. Separate stop items from ordinary findings.
10. **Write the report** with the output contract; list required human gates and limits; never claim approval/compliance.

## MUST checks

- [ ] S1–S7 scan complete; spooky/aggression intensity assigned; any S1/S2/intensity 3 is a stop item.
- [ ] No child PII/accounts/birthdate/email/location/photos/voice; local-only MVP; no ads/tracking/analytics SDKs; no data before age screen; retention/VPC gap flagged if data proposed.
- [ ] No free chat/voice/UGC/stranger contact/random matchmaking in MVP; no ads/IAP/loot boxes/coin purchases/dark patterns/streaks/public leaderboards.
- [ ] Parent gate on settings/purchases/external links/invites; gate ≠ VPC; no math-only gate as sole proof; no mic/camera.
- [ ] Activity safety: pretend cutting only (no realistic blade/blood/butchering; real cutting adult-only); no fire/firecrackers/boiling water/hot oil/sharp real tools/small parts/unattended water; safe home extension.
- [ ] Cultural/religious safety: no sacred gamification/ancestor ritual gameplay, lì xì luck-money, "Chinese New Year", stereotypes; cultural reviewers/folklorist required.
- [ ] Asset/license/provenance recorded; no unlicensed AI; external links gated.
- [ ] Legal/platform escalation identified (Vietnam public launch/online, COPPA, GDPR/UK, Apple/Google if native); no compliance/legal/"expert-reviewed" claim; human gates listed.
- [ ] Every finding cites `file:line`, concrete risk scenario, rule/source, safe fix, confidence.

## SHOULD checks

- [ ] MVP vs Phase 4B/post-MVP scope separated; no online/data/purchase scope creep.
- [ ] Age-rating/0+ implications checked; worst-case content (ghosts/bats/Tết) checked against Spooky levels.
- [ ] Playtest/evidence plan has consent/assent, no PII, child stop.
- [ ] Parent notes/safety wording is concrete, not reassuring boilerplate ("safe with adult supervision" plus specific hazards).
- [ ] Check whether a simpler local-only/no-data alternative removes the risk entirely.

## MAY checks

- [ ] Propose safer alternatives (pretend/pull-string cutting, calm retry, local-only profile, preset messages).
- [ ] Suggest a specific parent-note or script wording improvement.

Detailed checks and rating model: `references/rubric.md`.

## Severity rubric

| Severity | Meaning | Examples |
|---|---|---|
| **High / stop item** | Immediate blocker: S1/S2 harm or intensity 3; realistic blade/unsafe real-world instruction; child PII/account/birthdate/photo/voice; ads/tracking/analytics SDK; free chat/voice/UGC/strangers; IAP/loot boxes/dark patterns; public leaderboard/streak; missing parent gate on protected action; sacred gamification/culture misrepresentation; false compliance/legal claim; unlicensed AI/external link without gate; missing child-safety/legal gate for MVP/online. | Fix/remove before approval; escalate. |
| **Medium** | Material ambiguity or incomplete safeguard needing fix/review. | Ambiguous safety wording; unclear gate-vs-consent boundary; weak parental gate mechanics; retention/asset provenance gaps; incomplete home-extension cautions; unclear target-market/rating; source/reviewer gaps for cultural claims. |
| **Low** | Clarity/consistency or optional improvement. | Wording polish, optional note, structural clarity. |

Spooky/aggression intensity: **0** none (default; Tết/non-spooky required); **1** friendly pretend/costume/lantern; **2** opt-in mild spooky only within project limits; **3** forbidden. Levels 1–2 do not permit jump scares, threats, sudden loud sounds, gore, weapons, or dark isolation; any S1/S2 element is a stop item regardless of level.

## Output contract

```markdown
## Child Safety & Privacy Review — <FEAT-ID / artifact>

**Verdict:** no blockers found in scope | needs changes | blocked
**Scope:** <files reviewed/status; phase/market; data/online/commerce elements found>
**Inputs read:** <paths; missing inputs>
**Spooky/aggression intensity:** <0–3 + per-content note>
**Findings:** High/stop: n · Medium: n · Low: n

### Stop items / High
- [SAFE-H-01] `file:line` — **Risk:** <S1–S7 category + scenario> **Rule/source:** ... **Why it matters:** ... **Safe fix:** ... **Confidence:** ...

### Medium / Low
- ...

### Required human gates
- Legal counsel (Vietnam public launch/online/data) / child-safety/privacy / ECE / cultural+folklorist / playtest — why; this review does not sign.

### Open questions / human decisions
- ...

### Limits of this review
- <what was not read/verified; not legal advice; no compliance certification; advisory only>
```

Verdict: `no blockers found in scope` = no High/stop items in reviewed scope (not approved); `needs changes` = one or more High/Medium; `blocked` = missing required inputs, unresolved legal/scope decision, or safety review impossible without human ruling.

## Evidence and confidence

- Cite exact `file:line` and governing project rule or verified source ID; legal/policy claims include URL/access date in research and are flagged as secondary/verify with counsel.
- No invented law, policy, reviewer, benchmark, or compliance conclusion. Do not say "COPPA/GDPR/PDPL/Apple/Google compliant" or "legal approved".
- Distinguish Fact / Inference / Recommendation; state scenario and confidence honestly.
- If unsure, raise a human question/stop item rather than guessing.

## Human escalation / cannot approve

Escalate: any S1/S2/intensity 3; child data/accounts/ads/tracking/chat/UGC/IAP; realistic blades/unsafe activities; sacred/cultural misrepresentation; any public-launch/online feature; missing consent/no-PII; unclear legal applicability. This skill cannot sign child-safety/privacy/legal gates, give legal advice, or replace counsel/reviewers.

## Conflict rule

1. Current project docs, especially `docs/compliance-baseline.md`, `docs/content/content-bible.md`, `CLAUDE.md`, approved specs, and legal guidance recorded there, win over this skill and external guidance.
2. If project docs conflict with each other or with a platform/regulatory source, flag it for owner/legal decision; do not silently choose.
3. When this skill's rubric is stricter than a source, follow project rules; when a law/policy may be stricter, escalate to counsel.

## Maintenance

- **Version:** 1.0.0
- **Owner:** project (child safety/privacy review support)
- **Last reviewed:** 2026-12-19
- **Next review:** 2027-03-19
- **Cadence:** every 3–6 months, or immediately when child-safety/privacy law, platform policy, or `docs/compliance-baseline.md` changes; also after any stop-item incident or eval failure.
- **Research dossier:** `docs/researchs/skills/child-safety-content-review/research.md` + `sources.md`
- **Eval:** `docs/researchs/skills/child-safety-content-review/eval.md`
- **Change log:** `CHANGELOG.md`