# Age 4–6 Education Review — Source Map

Evidence behind the checks. Full URLs, access notes, and limitations: `docs/researchs/skills/age-4-6-education-review/sources.md`. Accessed **2026-12-19**.

## Project sources (authoritative)

| Ref | Path | Use |
|---|---|---|
| P-CLAUDE | `CLAUDE.md` | Age core 4–6, child safety, spec-first, current phase, DoD. |
| P-WOW | `docs/way-of-working.md` | Spec lifecycle, dual audience, human gates, DoD. |
| P-BRIEF | `docs/product-brief.md` | Audience 4–6, pre-reader success criterion, modes, gates. |
| P-DESIGN | `docs/game-design.md` | Age bands/table, core loop, hints, no timer/fail, **sessions ≤15 min for all bands** (owner decision 2026-12-21), parent co-play, Spooky levels. |
| P-INTERACTION | `docs/design/interaction-design-rules.md` | Motor simplicity, 3-tier hints, tap-to-place, ghost outlines, 4–5 step limits, age implications. |
| P-CONTENT | `docs/content/content-bible.md` | Tone/voice, Vietnamese-first, S1–S7 (S6/S7), claim ledger, playtest (4–5 children, per child), reviewer rules. |
| P-ROADMAP | `docs/roadmap.md` | Phase 1E playtest (4–5 children, per child), G4b, gates. |
| P-HARNESS | `docs/testing/verification-harness.md` | L4 human gates; playtest not automatable; planned ≠ evidence. |
| P-COMPLIANCE | `docs/compliance-baseline.md` | Consent, no PII, child-safety gates. |

## External sources (supporting)

| Ref | Source (short) | Supports | Confidence / limitation |
|---|---|---|---|
| S-01 | CDC Preschoolers 3–5 parenting tips | Preschool development/behavior; limited choices; play; supervision. | High; US general guidance. |
| S-02 | CDC Milestones by 4 Years | Age-4 language/cognitive/social/movement milestones. | High; population indicator. |
| S-03 | CDC Milestones by 5 Years | 5–10 min attention (non-screen), story with 2 events, counting to 10. | High; population indicator. |
| S-04 | AAP 5 Cs media guidance | Child, Content, Calm, Crowding Out, Communication. | High; US pediatric guidance. |
| S-05 | Zero to Three JME (Barr, 2019) | Parent questions/labelling/linking to daily life; 25% co-engage; E-AIMS. | High for summary; mostly 0–3 research. |
| S-06 | PMC11684770 (Grenell et al., 2024) | Explicit instruction outperformed guided discovery/control in 93 4–5-year-olds; limitations. | High for study; low generalizability; not a guided-play trial. |
| S-07 | Zero to Three fears | Calm response, naming feelings, avoid minimizing/forced bravery. | High; toddler-focused. |
| S-08 | PBS KIDS scare-free Halloween | Pretend play/control; avoid forced/intense scares; optional participation. | Medium; seasonal practitioner guidance. |
| S-09 | NN/g physical development | 3–5 motor limits; 2 cm targets; tap+drag; avoid precise/two-handed/fast tasks. | Medium–High; heuristic. |
| S-15 | NSTA early-childhood science position (2014) | Young children can engage in guided investigation with adult support. | Medium; PDF 403, metadata only. |
| S-16 | NAEYC DAP 2020 | Play-based, strengths-based DAP; commonality/individuality/contexts. | Medium; page 403, metadata only. |
| S-17 | WHO under-5 guidelines (2019) | Screen/sedentary/sleep guidance for under-5s (3–4 band). | High for scope; do not extrapolate clinical limits to 5–6. |

## Mapping: check → evidence

| Skill check | Primary evidence | Notes |
|---|---|---|
| Band/audience (AGE-A1–A3) | P-DESIGN §Age bands, P-BRIEF, P-CLAUDE | 4–5 primary, 6–7 stretch; 8+ not MVP core. |
| Pre-reader access/language (AGE-B1–B4) | P-DESIGN §Age bands/UX, P-INTERACTION §6, P-CONTENT §Tone, S-02/S-03, S-09 | Vietnamese child copy normative; no invented language rules. |
| Developmental fit/load (AGE-C1–C4) | P-DESIGN §Age bands/Difficulty, S-01–S-03, S-09 | Milestones are population indicators; playtest remains needed. |
| Scaffolding/pacing (AGE-D1–D4) | P-INTERACTION §1/§4/§6, P-DESIGN §Hints/Core loop | 3-tier hints, ghost outlines, tap-to-place, no dead ends. |
| Learning design (AGE-E1–E4) | P-DESIGN §Core learning loop, P-CONTENT §Science/claim ledger, S-06 | Explicit/guided explanation + active manipulation; check study characterization. |
| Emotional safety (AGE-F1–F4) | P-CONTENT S6/S7/Safe-spooky, P-DESIGN, S-07/S-08 | No forced bravery/fear/shame; home extension safety. |
| Playtest (AGE-G1–G5) | P-CONTENT §Review workflow, P-ROADMAP 1E, P-COMPLIANCE, P-HARNESS | Consent/no PII/child stop; **4–5 children counted per child** (owner decision 2026-12-21). |

## Conflict notes

1. **Session length vs attention (RESOLVED 2026-12-21):** owner set **session max 15 min for all ages**; game design updated (was 10–15 min for 4–5 and 15–20 min for 6–7). CDC 5-year 5–10 min attention (non-screen) still warrants pause/break/segmentation and playtest validation; do not exceed 15 min.
2. **Playtest sample size (RESOLVED 2026-12-21):** owner chose **4–5 children, counted per child (not per family)**; parents may accompany. `content-bible.md` and `roadmap.md` 1E updated; do not use old 5–8 children/5–10 families numbers.
3. **Guided play vs explicit instruction:** PMC11684770 compared explicit instruction with guided discovery, not a guided-play trial; explicit instruction outperformed. Correct any "guided play study" characterization.
4. **WHO scope:** guidance is for under-5s (3–4 screen band); do not turn it into a clinical rule for 5–6-year-olds.
5. **External vs project:** project docs (Vietnamese-first, 4–6, 2 cm targets, no timer/fail) win over general US/English guidance.

## Maintenance trigger

Re-check on project doc changes, new ECE/playtest evidence, or a source revision. Next scheduled review: **2027-12-19**.