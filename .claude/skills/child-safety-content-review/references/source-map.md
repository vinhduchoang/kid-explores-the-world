# Child Safety & Privacy Review — Source Map

Evidence behind checks. Full URLs/access notes/limitations: `docs/researchs/skills/child-safety-content-review/sources.md`. Accessed **2026-12-19**. **Not legal advice.**

## Project sources (authoritative)

| Ref | Path | Use |
|---|---|---|
| P-COMPLIANCE | `docs/compliance-baseline.md` | Commitments, legal landscape, checklists, red flags, human gates. |
| P-CONTENT | `docs/content/content-bible.md` | S1–S7 taxonomy, targets, safe-spooky, Tết rules, claim ledger, reviewers/playtest. |
| P-BRIEF | `docs/product-brief.md` | MVP scope/non-goals, no PII/ads/tracking/chat, $0 budget, gates. |
| P-DESIGN | `docs/game-design.md` | No timer/fail/streak, Spooky levels 0–2, parent gate, online Phase 4B, Tết rules. |
| P-ART | `docs/content/art-audio-direction.md` | Visual/audio safety, forbidden Tết imagery, VO manifest/license/provenance. |
| P-INTERACTION | `docs/design/interaction-design-rules.md` | Parent gate on settings; forbidden gestures; no timers; child control. |
| P-ROADMAP | `docs/roadmap.md` | Human gates, Tết reviewer track, 4B legal gate. |
| P-CLAUDE | `CLAUDE.md` | Hard rules: child safety/privacy, no compliance claims, advisory agents, current phase. |

## External sources (supporting, not legal advice)

| Ref | Source (short) | Supports | Confidence / limitation |
|---|---|---|---|
| S-09 | Zero to Three fears | Calm response/naming/protection; avoid minimizing or forced bravery. | High; toddler-focused. |
| S-10 | PBS KIDS scare-free Halloween | Child control, pretend play, avoid intense scares, optional participation. | Medium; seasonal guidance. |
| S-11 | FTC COPPA rule page | COPPA under-13 scope; rule requirements. | High for scope; not full legal analysis. |
| S-12 | FTC COPPA final rule (22 Apr 2025) | Amendment publication/full compliance date; retention/security/consent changes. | Medium–High; page redirect; details from citation/secondary. |
| S-13 | Legal500/Finnegan COPPA summaries | Retention policy, security program, expanded personal-info/consent obligations. | Medium; secondary. |
| S-14 | Apple App Review Guidelines 1.3/5.1.4 | Parental gate, no third-party analytics/ads, no PII/device info to third parties, gate ≠ consent. | High; Apple store only (not web MVP direct). |
| S-15 | Google Play Families Policies | Target audience, ad SDKs, identifiers, social/adult action, stranger-chat restrictions, ratings. | High; Google Play only. |
| S-16 | UNESCO ICH ethics | Community participation/FPIC; 12 ethical principles (2015). | High; process guidance, not a private-content law. |
| S-17 | EU Commission GDPR Art. 8 | Parental consent age 13–16, reasonable verification, child-friendly info. | High; if targeting EU. |
| S-18 | Vietnam game.gov.vn Decree 147 | G1–G4, age classification/display, under-18 60/180, 30-min warning, under-16 parent registration, prohibited content. | High for stated rules; page lacks label tiers; verify counsel. |
| S-19 | Allen & Gledhill Decree 147 | Effective 25 Dec 2024; adds 16+ label; 60/180 rules. | Medium; secondary. |
| S-20 | BLawyers G1 notes | Under-16 parent registration; under-18 limits/warnings. | Medium; secondary. |
| S-21 | Tilleke PDPL analysis | Law 91/2025 effective 1 Jan 2026; children's data parental/dual consent; 72h breach; DPIA/TIA. | Medium; secondary; confirm official text. |
| S-22 | EY Decree 330/2026 | Sanctions; children's data/dual consent/age verification. | Medium; secondary. |
| S-23 | AAP Pediatrics social-group-stories (2017) | Media stereotypes/social-group stories and children's attitudes; stakeholder recommendations. | Medium; abstract/metadata only, full text 403. |

## Mapping: check → evidence

| Skill check | Primary evidence | Notes |
|---|---|---|
| S1–S7/intensity (SAFE-B1–B8) | P-CONTENT S1–S7/safe-spooky; P-DESIGN Spooky levels; S-09/S-10 | S1–S2 = 0; Levels 1–2 only project-defined/opt-in; any level 3 is a stop item. |
| Privacy/data/ads/SDK (SAFE-C1–C5) | P-COMPLIANCE commitments/red flags; P-BRIEF non-goals; S-11/S-12/S-13/S-14/S-15/S-17/S-21/S-22 | No child PII/accounts/ads/tracking in MVP; gate ≠ VPC; counsel for launch/online. |
| Online/commerce/parent gate (SAFE-D1–D5) | P-BRIEF/P-DESIGN/P-ROADMAP/P-INTERACTION; S-14/S-15 | Phase 4B separate; no chat/UGC/strangers; no IAP/loot boxes; parent gate on protected actions. |
| Activities/cutting/culture (SAFE-E1–E4) | P-CONTENT Tết/pretend cutting; P-ART visual rules; P-DESIGN; S-16/S-23 | No realistic blades/fire/firecrackers/alcohol/gambling/sacred gamification; cultural reviewers decide nuance. |
| Assets/evidence/gates (SAFE-F1–F3) | P-COMPLIANCE/P-ART/P-CONTENT/P-ROADMAP; P-CLAUDE | License/provenance; consent/no PII; human gates. |
| Output/stop items (Severity/Contract) | P-COMPLIANCE red flags/human gates; P-CLAUDE hard rules; agent contract | No legal/compliance/expert approval; separate stop items. |

## Conflict notes

1. **Gate ≠ consent:** Apple explicitly distinguishes parental gate from privacy-statute consent [S-14]; project also says gate ≠ VPC [P-COMPLIANCE]. Flag any conflation.
2. **Store rules vs web MVP:** Apple/Google rules apply to native stores (post-MVP); use as child-safe baselines and for future store release, not a claim about the web MVP.
3. **Vietnam law volatility:** Decree 147/PDPL/Decree 330 details include secondary summaries and possible 2026 amendments; verify with counsel; cadence 3 months.
4. **Rating scales:** project target 0+ is planning; Vietnam 00+/12+/16+/18+, Apple 4+/9+/13+/16+/18+ (2026 changes) differ; do not equate them.
5. **Spooky 1–2 vs S1–S2 = 0:** levels only allow friendly/project-defined mild spooky, never jump scares/threats/sudden loud sounds/gore/weapons. Tết stays 0.
6. **Draft compliance baseline:** current project version governs the review; counsel governs launch/online; record limitations.

## Maintenance trigger

Review every 3 months or on any child-safety/privacy law, platform policy, or project compliance change. Next scheduled: **2027-03-19**.