---
id: FEAT-004-PRIVACY-SAFETY
title: "Góc Tết Nhỏ — Privacy & Safety Note"
status: approved
version: 6
owner: product
feature: FEAT-004
reviewers: [child-safety, cultural, folklorist, ece, voice-pronunciation]
last_updated: 2026-12-21
---

# FEAT-004 Privacy & Safety Note — Góc Tết Nhỏ

> Planning baseline, not legal advice. Aligns with `docs/compliance-baseline.md` and `docs/testing/playtest-protocol.md`.

## Privacy / data

- No child PII, no accounts, no ads, no behavioral analytics/tracking, no external links, no network calls beyond static asset loading; local save/preferences only (schema `docs/specs/schemas/feat-004-save.schema.json`; save after each completed interaction/choice change; reset restores initial; preferences persist); no cloud sync.
- No child voice recording, no speech recognition, no runtime TTS/API calls; voice audio is pre-generated/bundled and credited; **adult voices only**, with written license/release + credit for volunteer recordings and TTS terms/attribution recorded.
- Debug/test bridge disabled/absent in release; `LINT-SEC-001` verifies no network/analytics/PII and bridge absence.
- If any future feature adds data collection or online interaction, stop and update `compliance-baseline.md` + legal review first.

## Child safety & cultural safety

- No firecrackers/fire, alcohol, gambling, scary imagery, or peril.
- **Pretend cutting only:** toy/wooden/plastic knife with tap-only large guided cut lines (no pull-string, no tracing); no realistic sharp blade/blood/butchering; no instruction for children to cut real food; message says real-world cutting is adult-only; MVP cuts into 4 portions.
- **Home-extension safety:** the parent prompt explicitly states that hot tea/boiling water, lit lantern/candle/fire, and alcohol are adult-only, and the child only touches safe objects with an adult present. The child does not pour hot water, light anything, or handle alcohol/real knife.
- No sacred ritual reenactment, no ancestor-remembrance gameplay, no “Chinese New Year” wording, no lì xì luck-money mechanics; friendly guide uses Tết styling with no pumpkin/ghost/witch/Halloween motifs.
- Warm, non-competitive completion; no timer, score, fail state, streak, or dark pattern.
- Parent gate boundary: pause/resume, voice/music/SFX volume, master mute, captions, and reduce-motion are child-accessible; settings/profile/purchases/external links/invites/parent-prompt configuration require the parent gate (gate is not a VPC). Parent prompt is optional/non-coercive.
- Cultural reviewers (2–3 Vietnamese covering North/Central/South + diaspora as feasible), folklorist, ECE, child-safety, and pronunciation/voice reviewer approve script/visual brief before asset production (`MAN-CULT-PRE-001`) and sign off before release (`MAN-CULT-001`, `MAN-ECE-TET-001`, `MAN-SAFE-TET-001`, `MAN-VOICE-TET-001`); never publish unreviewed cultural content.
- **Kid-level validation:** 4–5 children counted per child (not per family); at least 3 in 4–5 band incl. 1–2 4-year-olds, up to 2 6–7 optional; parents may accompany. Parent/guardian must stay on site and in sight for the full session; never one adult alone with a child; written protocol `docs/testing/playtest-protocol.md` (consent/assent, child can stop immediately at any single verbal/non-verbal cue, no names/faces/voices/birthdates, no recording by default, secure storage/retention/deletion, observation rubric/artifact, safety escalation, small-sample caveat); comprehension/fun/no-fear/no-reading/parent value/difficulty of 5-interaction flow (`MAN-PLAY-TET-001`).

## Accessibility & 4-year-old usability

- Vietnamese voice-over + captions for every spoken line (including hints/wrong-drop); icon-led, no reading required; tap targets ≥2 cm equivalent at named viewports; reduce-motion behavior defined; no flashing >3/sec; color not the only channel; pause/reset/return-to-map.
- Ghost outlines, tap-to-place fallback, 3-tier hints with solo fallback, auto-arrange/simplify fallback; no timer/fail; validate 5–8 min pacing and adjust hints if a 4-year-old is overloaded.

## Escalation triggers

- Any cultural/religious ambiguity → stop and ask cultural reviewers; do not improvise.
- Any request to add chat, accounts, analytics, child recordings, or online features → stop and treat as a new spec/phase with legal review.
- Any reviewer unavailable → defer/omit feature from release; do not ship unreviewed.

## Changelog

- 2026-12-19 — v1 privacy/safety note created; pending reviewer sign-off.
- 2026-12-19 — v2: added 5-interaction usability/difficulty validation and pretend-cutting safety rules.
- 2026-12-21 — v3: aligned playtest sample with owner decision (4–5 children, counted per child, not per family; parents may accompany).
- 2026-12-21 — v4: C3 review fixes — home-extension safety wording (hot tea/lit lantern/alcohol adult-only), tap-only toy-knife cutting/no pull-string/4 portions, friendly-guide no-Halloween rule, parent-gate boundary, adult-voice license/release, `LINT-SEC-001`, playtest protocol reference/consent-assent/no-recording/storage details, voice reviewer gate.
- 2026-12-21 — v5: pre-signoff review alignment — parent/guardian on-site/in-sight, no one adult alone with child, sample composition, single-cue stop, no recording default, safety escalation per playtest-protocol v2.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
