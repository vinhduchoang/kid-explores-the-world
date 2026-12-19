---
id: PRODUCT-BRIEF
title: "Product Brief — Kid Explores the World"
status: draft
version: 2
owner: product
last_updated: 2026-12-19
---

# Product Brief

## Vision

A safe, joyful, scientifically accurate game where children ages **4+** explore science, physics, chemistry, culture, the world around them — and pick up language through context — alone, with parents, and later with friends in a carefully safeguarded co-op experience.

Working story frame: **“Hội Đèn Lồng Nhí”** — a friendly festival world; the child explores real phenomena with a friendly guide; there is no scary antagonist.

## Audience and modes

- **Primary age:** 4–6 (pre-readers); **stretch:** 7; 8+ is not MVP core.
- **Modes:** solo; parent co-play on the same device; async invite-code challenge (if legal); live online co-op only in **Phase 4B** after legal/safety review (see `docs/roadmap.md`).
- **Language:** Vietnamese-first, English-ready (i18n from day one); MVP adds an optional **language-rich layer** — Vietnamese–English vocabulary in context, not a formal language course.

## Product pillars

1. **Curiosity first:** guided discovery, predict–test–explain–transfer, no fail states or timers.
2. **Scientific accuracy:** phenomenon-level models with anchor cases, sources, simplifications made explicit, expert review.
3. **Safe by design:** bright, cute, detailed art; safe-spooky levels; no violence/fear/profanity/ads/tracking; no child PII.
4. **Culture with care:** Vietnamese festivals and world cultures represented accurately, respectfully, and with reviewers.
5. **Parent co-play:** meaningful roles for parents (co-predictor, storyteller, real-world connector).
6. **Language-rich exploration:** Vietnamese is primary; optional English vocabulary in context (3–5 concrete word pairs per module) via a separate “English word peek” audio/caption interaction — no drills, tests, or reading requirement. Language is a lens for curiosity, not a separate course.
7. **Craft:** readable, detailed 2D/2.5D visuals; clear voice-over; accessible interaction for small hands.
8. **Sustainable MVP:** $0 cash priority, free/CC0 assets, web-first, upgrade later.

## MVP scope

- Web PWA, 2D/2.5D, Godot 4 + GDScript; simulation core pure GDScript; web export + PWA wrapper.
- Three modules: **Sink & Float Harbor**, **Shadow Play**, **Melting & Freezing Lab**; small culture corner (Tết module after cultural review).
- Solo + parent co-play same device; local profiles; offline-first; voice-over Vietnamese; no accounts child; no ads/analytics.
- **Language-rich layer (MVP candidate):** 3–5 concrete Vietnamese–English word pairs per module via an optional “English word peek” audio/caption interaction; never auto-played, no quiz/score/assessment, parent-toggleable; validated in Phase 1E before inclusion in 2A.
- **Explicitly out of MVP:** live online co-op, console, native app-store releases, Rust client/GDExtension web, paid content, user-generated content, free chat/voice, dedicated language-learning curriculum, phonics/reading/writing, speech recognition or child voice recording, language assessment.

## Constraints

- Total cash budget cap: **$100**; **MVP target $0 cash**; free/CC0 assets first.
- Must pass legal review before public launch in Vietnam and before any online feature.
- Child safety/privacy and accessibility are gating requirements, not add-ons.
- Coding agents + humans both work from specs; TDD/ATDD and verification harness are mandatory.

## Success criteria (planning)

- A 4–6-year-old can complete core interactions without reading, with voice/icon support.
- Children can predict and explain the key cause-effect at an age-appropriate level.
- Parents report positive co-play value; no child reports fear/distress in playtests; language layer does not overload children and parents see value in contextual English exposure (validated in Phase 1E).
- Dedicated language-learning expansion is out of scope until after real usage; decision deferred.
- Science/ECE/cultural/child-safety reviewers sign off; tests/verification harness pass.
- Web build meets agreed load/FPS/accessibility budgets on target low-end devices.

## Non-goals

- Not a full physics/chemistry simulator; not an open-world/UGC/chat platform; not monetized with ads or dark patterns; not a substitute for parental supervision or school curriculum; not a formal language-learning course or speech-assessment product in MVP.

## Related documents

- `docs/game-design.md`, `docs/content/content-bible.md`, `docs/compliance-baseline.md`, `docs/architecture/overview.md`, `docs/researchs/phase-0-deep-research.md`, `docs/way-of-working.md`.