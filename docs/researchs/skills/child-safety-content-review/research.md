---
id: RESEARCH-SKILL-CHILD-SAFETY-CONTENT-REVIEW
title: "Research Dossier — child-safety-content-review"
skill: child-safety-content-review
status: research
researched_on: 2026-12-19
next_review: 2027-03-19
owner: project
---

# Research Dossier — `child-safety-content-review`

Advisory research for red-teaming feature specs, content, scripts, scenes, assets, and privacy/safety notes for child safety and privacy. It is **not legal advice**, cannot certify compliance, and cannot sign child-safety/legal gates. Project docs (`docs/compliance-baseline.md`, `docs/content/content-bible.md`, `docs/product-brief.md`, `docs/game-design.md`) remain the source of truth.

## 1. Research questions

| ID | Question |
|---|---|
| RQ1 | Which content categories are high-risk or forbidden for children ages 4–6, and how should severity/spooky intensity be rated? |
| RQ2 | What privacy, consent, data-minimisation, advertising, analytics, and account rules apply to a child-directed MVP? |
| RQ3 | What is required for online/chat/UGC, purchases, external links, and parent gates? |
| RQ4 | What legal/platform regimes must be flagged for human legal review (Vietnam, US, EU/UK, Apple/Google)? |
| RQ5 | How should cultural/religious content, pretend cutting, real-world activities, and assets be reviewed/escalated? |

## 2. Method and source hierarchy

1. **Project baseline first:** `docs/compliance-baseline.md` (commitments, legal landscape, checklists, red flags, gates), `docs/content/content-bible.md` (S1–S7, safe-spooky, cultural rules), `docs/product-brief.md`, `docs/game-design.md`, `docs/content/art-audio-direction.md`, `docs/roadmap.md`, `CLAUDE.md`.
2. **Official regulators/platforms:** FTC COPPA rule, Apple App Review Guidelines, Google Play Families policies, Vietnam game.gov.vn (Decree 147/2024), UNESCO ICH ethics, EU Commission GDPR Art. 8.
3. **Professional/legal secondary analysis:** Tilleke (PDPL), EY (Decree 330/2026), Allen & Gledhill (Decree 147) — marked secondary; verify with Vietnamese counsel.
4. **Child-development/scare guidance:** Zero to Three, PBS KIDS, AAP Pediatrics social-group-stories article.
5. **No legal conclusions from memory:** every external claim carries a source ID and access date; legal/policy changes are flagged for re-review.

## 3. Findings

### F1 — S1–S2 content must be zero; scary content is controlled by child agency and project Spooky levels

- **Fact:** Project content-bible defines S1 (fear/violence: blood, corpses, weapons, jump scares, explosions), S2 (profanity, alcohol, tobacco, gambling, sexual content), S3 (online/privacy/commerce), S4 (culture/religion), S5 (science), S6 (emotion/friction), S7 (sensory/accessibility); targets S1–S2 = 0, S3 private-by-default, S4 reviewed, S5 anchor cases, S6 gentle exit, S7 tested with children [S-01].
- **Fact:** Zero to Three guidance for young children's fears recommends calm response, naming feelings, explaining protection, routines, and **avoiding** minimizing/laughing, saying "it's not scary", or forcing bravery [S-09]. PBS KIDS guidance says pretend play puts children in control, intense effects can backfire, participation should be optional, and the experience should match the child's comfort [S-10].
- **Fact:** Project safe-spooky rules set Level 0 default (no spooky), Level 1 gentle costumes/lanterns, Level 2 opt-in mild spooky; forbidden include gore, blood, corpses, graves, weapons, injury, jump scares, sudden loud sounds, dark isolation, abandonment/lost-child peril, real occult ritual, body horror, permanent haunting, threatening child characters [S-01, S-04].
- **Inference / rating model:** use a 0–3 intensity scale for review: **0** = none (default, required for Tết/non-spooky content); **1** = friendly pretend/costume/lantern; **2** = project-defined opt-in mild spooky (never jump scares, threats, or sudden loud sounds); **3** = forbidden (any S1/S2 harm, realistic threat, gore, jump scare, etc.). Levels 1–2 are only allowed where the project explicitly permits them and never override S1–S2 = 0; any level 3 or S1/S2 violation is a **stop item**. (The task's "aggression rating 1–2" is treated as this permitted mild band, not permission for S1/S2 content.)
- **Limitation:** fear is individual; playtest with children and human child-safety/ECE review remain required. Do not use a numeric rating as proof of "not scary".

### F2 — Privacy by design: no child PII/accounts/ads/tracking in MVP; parental gate is not consent

- **Fact:** Project commitments: no child PII (local profiles only: avatar + generated/curated name; no email/birthdate/location/photos/voice recordings), no child accounts, no free chat/voice/UGC, no third-party analytics/advertising SDKs, no behavioral tracking, no ads/IAP for children; assets/tools need recorded licenses [S-02, S-03, S-04].
- **Fact:** COPPA applies to operators of websites/online services directed to children under 13 (and others with actual knowledge); the FTC rule imposes requirements including verifiable parental consent (VPC) [S-11]. The amended COPPA Rule was published 22 Apr 2025 with full compliance generally by 22 Apr 2026; secondary analyses describe added written retention policy, written security program, and expanded personal-information/consent obligations [S-12, S-13]. **Verify exact text with counsel**; the Federal Register page redirected and was not read in full here.
- **Fact:** Apple App Review Guidelines 1.3 and 5.1.4 require Kids Category apps to put links out, purchases, or other distractions behind a parental gate; prohibit sending PII/device information to third parties; state Kids apps should not include third-party analytics or third-party advertising (narrow exceptions); and explicitly say **the parental gate requirement is generally not the same as securing parental consent under privacy statutes** [S-14].
- **Fact:** Google Play Families requires accurate target-audience declaration; child-only apps may use only Families self-certified ad SDK versions and must not transmit AAID/SIM/BSSID/MAC/IMEI/IMSI or precise location; mixed-audience apps need age screening; social features require adult action before children exchange personal information; apps whose main purpose is chatting with strangers/anonymous chat must not target children; IARC/content rating and Data Safety declarations apply [S-15].
- **Fact:** EU GDPR Art. 8 sets a parental-consent age between 13 and 16 depending on Member State, requires reasonable efforts to verify, and child-friendly information [S-17].
- **Inference:** any feature that collects child data, introduces accounts, ads/analytics, third-party SDKs, external links, chat/UGC, or online play triggers legal/privacy review and a spec change; a parental gate is a UX control, not VPC. The MVP should stay local-only/no-data, which is also the safest path to reduce COPPA/PDPL/GDPR exposure.
- **Limitation:** this research is not legal advice; store rules apply if/when native apps are pursued (not MVP). Parental gate implementation must be tested (not math-question-only as sole proof of adult where stronger verification is needed; project baseline red flag).

### F3 — Vietnam public launch and online features require local legal review; do not assume web/PWA is exempt

- **Fact:** Vietnam Decree 147/2024/NĐ-CP (effective 25 Dec 2024) classifies online games G1–G4, requires age classification/display, limits under-18 play to 60 min/game and 180 min/day across the enterprise's games within 00:00–24:00, requires a 30-minute warning, requires Vietnamese-phone-verified accounts, and requires a parent/guardian to register under-16 accounts with their own information; prohibited content includes gambling, alcohol, cigarettes, violence/abuse, sexual content, etc. [S-18, S-19, S-20]. Secondary sources list age labels 00+/12+/16+/18+; game.gov.vn confirms age classification but not the label list on the fetched page [S-18, S-19].
- **Fact:** Vietnam PDPL (Law 91/2025/QH15, effective 1 Jan 2026; Decree 356/2025/NĐ-CP) requires consent (parental consent for children's data generally; 7+ dual consent for private life/personal secrets), 72-hour breach notification, and DPIA/TIA obligations [S-21]. Decree 330/2026 sanctions violations including children's data/dual consent and age verification before processing (secondary) [S-22].
- **Fact:** Project compliance-baseline states web/PWA may still be treated as an online game; public launch in Vietnam requires legal opinion, and foreign providers need a Vietnamese entity/publisher; online co-op (Phase 4B) is a separate gated stream [S-02, S-05].
- **Inference:** For the local-only MVP, the skill should still flag that public launch is gated by Vietnamese counsel; for any online/account/data feature, it must trigger a stop/escalate to legal + child-safety before implementation. Do not claim "COPPA/PDPL/Apple/Google compliant" or "legal approved".
- **Limitation:** laws/decisions change (e.g., draft amendments to Decree 147 mentioned in 2026); secondary summaries vary; confirm with Vietnamese counsel. Next review 3 months.

### F4 — Online, commerce, and dark patterns: no chat/UGC/stranger contact or IAP in MVP; adult action and child-appropriate design are mandatory

- **Fact:** Project MVP excludes live online co-op, async challenges, UGC/chat/voice, accounts, ads/analytics, payments, public leaderboards, streaks/FOMO; Phase 4B (if approved) is turn-based, invite-only 2–4, parent host, no free chat/voice, preset messages only [S-02, S-04, S-05, S-07].
- **Fact:** Google Play prohibits manipulative/deceptive monetization and certain ad formats for children; social apps must provide online-safety reminders and adult action before children exchange personal information [S-15]. Apple requires external links/purchases/distractions behind a parental gate and no third-party analytics/ads for kids [S-14].
- **Inference:** any casino/gambling/loot-box/coin mechanic, purchase pressure, daily streak, public ranking, unrestricted chat/voice, external link without a parent gate, or hidden data sharing is a stop item for this MVP. If a future online feature is proposed, require a new spec + threat model + legal/child-safety review; do not approve inside a content review.
- **Limitation:** reading project docs and platform policies cannot replace a legal/privacy/security assessment; online co-op is explicitly post-MVP.

### F5 — Cultural/religious content, pretend cutting, and real-world activities need separate human review and strict guardrails

- **Fact:** Project content-bible/art-audio rules for Tết: no sacred gamification/ancestor-ritual gameplay, no "Chinese New Year", no lì xì luck-money implications, no firecrackers/fire, alcohol, gambling, realistic sharp knives/blades, or scary imagery; pretend cutting only with toy/wooden/plastic knife or pull-string; real-world cutting adult-only; cultural reviewers (2–3 Vietnamese covering North/Central/South + diaspora as feasible), folklorist, ECE, and child-safety sign off [S-01, S-06].
- **Fact:** UNESCO ICH ethical principles emphasize community participation and free, prior and informed consent (FPIC) for activities concerning intangible cultural heritage [S-16]. AAP Pediatrics social-group-stories article discusses media as storytellers about social groups and stereotypes' effects on children's attitudes/beliefs, with recommendations for stakeholders (abstract/metadata; full text paywalled/403) [S-23].
- **Inference:** a child-safety review can flag S4 risks (stereotypes, sacred gamification, overgeneralization) but must route cultural claims to cultural reviewers/folklorist; it should not declare a cultural representation correct. Likewise, pretend cutting must be checked for realistic blade imagery, blood, butchering, or instructions to cut real food; home extensions must avoid fire/boiling water/hot oil/knives/small parts/unattended water.
- **Limitation:** cultural accuracy/respect is not fully automatable; community/reviewer judgment and child playtest are required.

### F6 — Escalation and evidence discipline

- **Fact:** Project human gates include Vietnamese legal counsel (public launch/online), child-safety/privacy reviewer, science SME/ECE, cultural reviewers + folklorist, playtest with consent/no PII; agents cannot sign them or claim "expert-reviewed" [S-02, S-05, S-07, `CLAUDE.md`].
- **Recommendation:** output must separate `stop items` (immediate blockers/red flags) from ordinary findings; always list required human gates; state what was not verified; never give formal legal advice or compliance certification; cite exact lines and source IDs/URLs with access date.
- **Limitation:** no automated review can prove safety/fun/not-scary for every child; playtest and human review remain mandatory.

## 4. Conflicts and source tensions

| ID | Tension | Resolution |
|---|---|---|
| C1 | Apple says parental gate is not the same as parental consent [S-14]; project also distinguishes gate vs VPC [S-02]. | Use the distinction; flag any spec/UX that treats a gate as consent. |
| C2 | Store policies (Apple/Google) apply to native apps; MVP is web PWA and native stores are post-MVP. | Use store rules as a baseline for child-safe design and note they become directly applicable if native releases are pursued; do not claim compliance now. |
| C3 | Vietnam Decree 147/PDPL details come from regulator + secondary law-firm summaries; label lists/penalties vary by source. | Treat as "verify with Vietnamese counsel"; flag public launch/online as legally gated; update every 3 months. |
| C4 | "Age rating 0+" project target vs Apple 4+/Vietnam 00+ label scales. | Project target is planning; platform labels are separate and handled at store/legal gate; do not equate them. |
| C5 | Project compliance-baseline is draft and not legal advice [S-02]. | Project current version governs the review; legal counsel governs launch; skill reports both, does not resolve legal questions. |
| C6 | "Spooky Level 1–2 allowed" vs S1–S2 = 0. | Levels 1–2 only within project-defined friendly bounds (no jump scares, threats, sudden loud sounds, gore, weapons); any S1/S2 harm or intensity 3 is a stop item. Tết content stays level 0. |

## 5. Implications for `child-safety-content-review`

**MUST checks**

1. Map every content/interaction/data element to S1–S7 and a 0–3 spooky/aggression intensity; any S1/S2 or intensity 3 is a stop item.
2. No child PII/accounts/birthdate/email/location/photos/voice; local profiles only; no data before age determination; no third-party analytics/ad SDKs; no persistent-identifier tracking.
3. No ads/tracking/IAP/loot boxes/dark patterns/streaks/public leaderboard in MVP; no free chat/voice/UGC/stranger contact/random matchmaking.
4. Parent gate for settings/purchases/external links/invites; gate is not legal VPC; no math-question-only gate as sole adult proof; no external links without gate; no mic/camera.
5. Activities safe: pretend cutting only (toy/wooden/plastic knife or pull-string, guided large lines, no realistic blade/blood/butchering; real cutting adult-only); no fire/firecrackers, boiling water, hot oil, sharp real tools, small parts, unattended water; safe home extension.
6. Cultural/religious safety: no sacred ritual/ancestor-remembrance gameplay, no lì xì luck-money mechanics, no "Chinese New Year", no stereotypes/costume-as-culture; route to cultural reviewers/folklorist.
7. Asset/license/provenance recorded; no unlicensed AI; TTS/voice license; no external links/assets without gate/credit.
8. Legal/platform escalation identified (Vietnam public launch/online, COPPA, GDPR/UK, Apple/Google if native); no "compliant"/"legal approved"/"expert-reviewed" claim; required human gates listed.
9. Every finding cites exact `file:line`, scenario/risk, governing project rule or verified source ID; no invented policy/legal citations.

**SHOULD checks**

- Distinguish MVP vs Phase 4B/post-MVP; flag scope creep into online/data/purchases.
- Check age-rating implications (target 0+) and worst-case content (Tết, Halloween, ghosts/bats) against Spooky levels.
- Check retention/deletion/DPIA/VPC only if data collection is proposed; otherwise state N/A.
- Check playtest/evidence handling for consent, no PII, child stop.

**MAY checks**

- Propose a safer alternative (toy/pull-string cutting, calm retry, local-only profile, preset messages).
- Suggest a parent note/safety wording improvement.

## 6. Human gates and non-automatable judgments

- Vietnamese legal counsel (public launch/online/data), child-safety/privacy reviewer, ECE, cultural reviewers/folklorist, science SME where claims, parent/child playtest with consent/no PII.
- This skill cannot approve, sign gates, give formal legal advice, or certify COPPA/GDPR/PDPL/Apple/Google compliance.

## 7. Limitations

- Legal/platform rules change; research is a 2026-12-19 snapshot, secondary summaries may lag or differ; review every 3–6 months or on policy change.
- Platform store rules are not directly applicable to the web MVP but are used as child-safety design baselines; counsel decides market/launch.
- Fear/cultural safety cannot be fully judged from documents; child playtest and human reviewers remain required.
- Project docs are draft; current repo versions govern.

## 8. References

See `sources.md` for URLs, access dates, types, supported claims, confidence, and limitations.