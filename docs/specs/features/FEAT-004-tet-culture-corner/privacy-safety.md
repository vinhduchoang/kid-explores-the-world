---
id: FEAT-004-PRIVACY-SAFETY
title: "Góc Tết Nhỏ — Privacy & Safety Note"
status: draft
version: 2
owner: product
feature: FEAT-004
reviewers: [child-safety, cultural, folklorist, ece]
last_updated: 2026-12-19
---

# FEAT-004 Privacy & Safety Note — Góc Tết Nhỏ

> Planning baseline, not legal advice. Aligns with `docs/compliance-baseline.md`.

## Privacy / data

- No child PII, no accounts, no ads, no behavioral analytics/tracking, no external links, no network calls beyond static asset loading.
- No child voice recording, no speech recognition, no runtime TTS/API calls; voice audio is pre-generated/bundled and credited.
- Local save only (progress/scene state); no cloud sync; parent toggle/preferences local.
- If any future feature adds data collection or online interaction, stop and update `compliance-baseline.md` + legal review first.

## Child safety & cultural safety

- No firecrackers/fire, alcohol, gambling, scary imagery, or peril.
- **Pretend cutting only:** toy/wooden/plastic knife guided slicing or pull-string; no realistic sharp blade/blood/butchering; no instruction for children to cut real food; message says real-world cutting is adult-only.
- No sacred ritual reenactment, no ancestor-remembrance gameplay, no “Chinese New Year” wording, no lì xì luck-money mechanics.
- Warm, non-competitive completion; no timer, score, fail state, streak, or dark pattern.
- Cultural reviewers (2–3 Vietnamese covering North/Central/South + diaspora as feasible), folklorist, ECE, and child-safety approve script/visual brief before asset production and sign off before release; never publish unreviewed cultural content.
- Kid-level validation with 5–8 children per band + parents (consent, no PII), including comprehension/fun/no-fear, difficulty of 5-step flow, and parent value (`MAN-PLAY-TET-001`).

## Accessibility & 4-year-old usability

- Vietnamese voice-over + captions; icon-led, no reading required; tap targets ≥2 cm equivalent; reduce-motion option; color not the only channel; pause/reset/return-to-map.
- Ghost outlines, tap-to-place fallback, 3-tier hints, no timer/fail; validate 5–8 min pacing and adjust hints/steps if a 4-year-old is overloaded.

## Escalation triggers

- Any cultural/religious ambiguity → stop and ask cultural reviewers; do not improvise.
- Any request to add chat, accounts, analytics, child recordings, or online features → stop and treat as a new spec/phase with legal review.
- Any reviewer unavailable → defer/omit feature from release; do not ship unreviewed.

## Changelog

- 2026-12-19 — v1 privacy/safety note created; pending reviewer sign-off.
- 2026-12-19 — v2: added 5-interaction usability/difficulty validation and pretend-cutting safety rules.