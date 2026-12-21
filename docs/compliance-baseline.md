---
id: COMPLIANCE-BASELINE
title: "Compliance Baseline — Child Safety, Privacy, Legal, Licensing"
status: approved
version: 5
owner: product
last_updated: 2026-12-21
---

# Compliance Baseline

> Research/planning baseline, **not legal advice**. Laws/policies change; obtain Vietnamese counsel (and EU/US counsel if targeting those markets) before public launch or online features. Full sources: `docs/researchs/phase-0-deep-research.md`.

## Non-negotiable commitments

- Child-directed design, **no violence/gore/jump scares/threats/profanity/overstimulation**; no ads, behavioral tracking, loot boxes, streak pressure, or dark patterns.
- **No child PII** in MVP: local profiles only (avatar + generated/curated name); no child email/birthdate/location/photos/voice recordings.
- **No free chat/voice/UGC**; no stranger contact/public matchmaking in MVP.
- **Parental gate** for settings/profile/purchases/external links/invites/parent-prompt configuration; note parental gate is **not** legal parental consent (VPC). Child-accessible playback/accessibility controls (pause/resume, audio/voice/music/SFX volume, master mute, captions, reduce motion) are **not** gated.
- No third-party analytics/advertising SDKs; avoid unnecessary SDKs; Apple Kids Category restricts third-party analytics/ads.
- All assets/tools have a recorded license; prefer CC0, then CC-BY/OFL with notices; avoid NC/ND/SA unless understood and approved.
- **Language-rich layer (post-MVP/deferred):** if introduced later, pre-generated adult/TTS audio only; **no child voice recording, no speech recognition, no runtime third-party TTS/API calls, no child data**; local parent toggle; captions; no assessment/scoring. Not part of MVP.

## Legal/regulatory landscape (verify before launch)

- **Vietnam Decree 147/2024/NĐ-CP (effective 25/12/2024):** online game classes G1–G4; G1 central multiplayer needs licence + release decision; G2–G4 certificates/notifications; foreign providers need a Vietnamese entity/publisher (source notes 49% charter cap under WTO commitment); at least one server in Vietnam; Vietnamese phone account verification; under-16 accounts registered by parents; under-18 limits 60 min/game/day, 180 min/day total, 30-min warnings; age labels 0+/12+/16+/18+; prohibited content. **Web/PWA may still be treated as an online game; do not assume exemption.** Public launch in Vietnam requires legal opinion.
- **Vietnam PDPL 91/2025/QH15 + Decree 356/2025/NĐ-CP (effective 1/1/2026) + Decree 330/2026:** parental consent for children’s data; dual consent for private-life/personal-secret disclosures for children 7+; DPIA/TIA; 72h breach notice; fines up to VND 3bn / 5% prior-year revenue for cross-border violations; extraterritorial reach.
- **US COPPA (amended rule full compliance 22/4/2026):** child-directed under-13; verifiable parental consent (VPC); separate consent for third-party targeted advertising; written retention policy/timeframe; written security program; penalties up to ~$53,088/violation; persistent identifiers can be personal information.
- **EU GDPR Art. 8 / UK AADC & OSA:** parental consent age 13–16 depending member state; best interests, high privacy defaults, data minimisation, no profiling/ads to children; UK age-appropriate design standards.
- **Apple Kids Category (1.3, 5.1.4):** no third-party analytics/ads (narrow exceptions); no PII/device data to third parties; external links/purchases behind parental gate; privacy policy; UGC filter/report/block/contact; no random/anonymous chat; parental gate ≠ parental consent.
- **Google Play Families:** target audience declaration; only Families Self-Certified Ads SDKs; no interest-based ads; no AAID/hardware IDs for child-only apps; adult action before sharing personal info; social controls; anonymous/stranger chat apps must not target children; Data Safety/IARC; child safety point of contact.
- **Age ratings:** Vietnam 0+/12+/16+/18+; Apple age-rating questionnaire; IARC; project target is **0+** with no frightening content.
- **AI-generated assets/voice:** uncertain copyright; store disclosure/provenance requirements (Steam/Google/Apple); avoid unlicensed AI; record prompt/tool/version if used with approval.

## Gating checklist

### P0 — before collecting data / enabling online / public launch

- [ ] Decide target markets; Vietnam public launch requires local entity/publisher + licence/certificate or **no public launch**; legal opinion documented.
- [ ] Data map; identify child-directed vs mixed audience; no collection before age determination where applicable; parent-controlled account only if needed.
- [ ] No ads/behavioral tracking; SDK allowlist reviewed; Data Safety/privacy notices accurate.
- [ ] VPC where COPPA/GDPR/UK/VN requires; direct notice; consent evidence; parent access/deletion rights.
- [ ] Retention/deletion policy; written security program; breach plan (72h Vietnam); DPIA/TIA if personal data.
- [ ] Online co-op only: no free chat/voice/UGC; preset messages; report/block/contact; parent controls; session limits; moderation/incident plan.
- [ ] Privacy policy + terms + parental rights page; counsel review before launch.

### P1 — before store/scale

- [ ] Apple Kids Category/Google Play Families declarations; age-rating questionnaire/IARC; Vietnam rating label if applicable.
- [ ] Licensing audit: crate/asset/font/audio/VO/AI provenance; credits file complete.
- [ ] Accessibility verification; child-safety/red-team review; playtest with consent.
- [ ] Monitor changes to EU KIDS Act/Digital Fairness Act/Vietnam draft rules; update baseline.

## Red flags (stop and escalate)

Ads/tracking; free chat/voice/UGC; child accounts/email/birthdate; exact location; public leaderboards; default third-party SDKs; unlicensed/AI assets; auto-renew traps; math-question-only parental gate; “COPPA/PDPL compliant” claims without evidence; online launch without Vietnamese legal opinion.

## Human gates

- Vietnamese legal counsel (public launch/online)
- Child safety/privacy reviewer
- Science SME and early-childhood educator
- Cultural reviewers for Tết/global festivals (2–3 Vietnamese covering North/Central/South + diaspora as feasible) and a folklorist; child-safety review required for Tết content
- Bilingual/English pronunciation reviewer only when the post-MVP language-rich layer is introduced
- Parent/child playtest with consent (no PII); written protocol: `docs/testing/playtest-protocol.md`

## Related documents

`docs/product-brief.md`, `docs/game-design.md`, `docs/content/content-bible.md`, `docs/researchs/phase-0-deep-research.md`.

## Changelog

- 2026-12-19 — v2: added language-layer privacy rules; v3: moved language layer to post-MVP, added folklorist/child-safety review note for Tết content.
- 2026-12-21 — v4: clarified parent-gate boundary (child-accessible playback/accessibility controls are not gated; settings/profile/purchases/external links/invites/parent-prompt config are gated); linked written playtest protocol.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
