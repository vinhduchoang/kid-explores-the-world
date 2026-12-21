---
id: PRODUCT-BRIEF
title: "Product Brief — Kid Explores the World"
status: approved
version: 8
owner: product
last_updated: 2026-12-21
---

# Product Brief

## Vision

A safe, joyful, scientifically accurate game where children ages **4+** explore science, physics, chemistry, culture, and the world around them — alone, with parents, and later with friends in a carefully safeguarded co-op experience.

Working story frame: **“Hội Đèn Lồng Nhí”** — a friendly festival world; the child explores real phenomena with a friendly guide; there is no scary antagonist.

## Why / Positioning

Parents of 4–6-year-olds want safe, worthwhile screen play that builds curiosity and real-world understanding without ads, drills, or overstimulation. This project combines:
- guided science discovery with accurate, reviewed phenomenon models;
- Vietnamese culture and world festivals represented with care;
- meaningful parent co-play on the same device;
- a small, seasonal **Góc Tết Nhỏ** culture corner for timely relevance;
- an ad-free, offline-first web experience at $0 MVP cash cost.

It is **not** a formal language course, drill app, open-world/UGC platform, or full physics/chemistry simulator. Optional language-rich vocabulary exposure may be considered **post-MVP**, only after validation with real children.

## Audience and modes

- **Primary age:** 4–6 (pre-readers/emerging readers); design bands **4–5** and **6–7** (7 is stretch); 8+ is not MVP core.
- **Modes:** solo; parent co-play on the same device; live online co-op only in **Phase 4B** after legal/safety review (see `docs/roadmap.md`). Async invite-code challenge is not pursued — go directly to live co-op when that stream is approved.
- **Language:** Vietnamese-first, English-ready (i18n from day one); the optional language-rich layer (Option A) is **post-MVP/deferred**. MVP focuses on core play and experience first.

## Product pillars

1. **Curiosity first:** guided discovery, predict–test–explain–transfer, no fail states or timers.
2. **Scientific accuracy:** phenomenon-level models with anchor cases, sources, simplifications made explicit, expert review.
3. **Safe by design:** bright, cute, detailed art; safe-spooky levels; no violence/fear/profanity/ads/tracking; no child PII.
4. **Culture with care:** Vietnamese festivals and world cultures represented accurately, respectfully, and with reviewers.
5. **Parent co-play:** meaningful roles for parents (co-predictor, storyteller, real-world connector).
6. **Craft:** readable, detailed 2D/2.5D visuals; clear voice-over; accessible interaction for small hands.
7. **Sustainable MVP:** $0 cash priority, free/CC0 assets, web-first, upgrade later.

## MVP scope

- Web PWA, 2D/2.5D, Godot 4 + GDScript; simulation core pure GDScript; Godot web export (WebGL2/Compatibility) + PWA manifest/service worker — not a native WebView wrapper.
- Three core modules: **Sink & Float Harbor**, **Shadow Play**, **Melting & Freezing Lab**.
- **Small Culture Corner — “Góc Tết Nhỏ” (FEAT-004):** one small seasonal vignette in the festival map, **not a full learning module** and not the full “Chợ Tết Nhỏ (Little Tết Market)” module: 1 scene, **5 short interactions** (project content floor: at least 4; MVP ships 5 and completion requires all 5) — hoa đào/hoa mai; arrange table + two chairs; set tea tray; choose bánh chưng or bánh tét (both are Tết cakes; regional attribution only when reviewer-confirmed and woven naturally/systematically; proposed “Southern context focus” = optional bánh tét regional note only), child-safe pretend-slice into **4 portions (MVP; 8 portions post-MVP)** using tap-only guided lines + toy/wooden/plastic knife (no pull-string; no sharp blade) and arrange portions on plate; place cake plate + lantern — **5–8 minutes**, Vietnamese voice-over + captions, tap-to-place/ghost outlines/3-tier hints so a 4-year-old can complete, no score/fail; introduces Tết as Vietnamese Lunar New Year, family reunion, regional flowers/cakes in a warm, non-sacred, non-gamified way. **Pretend cutting only** (toy/wooden/plastic knife; no sharp blade; real cutting adult-only). Cultural reviewers (2–3 Vietnamese covering North/Central/South + diaspora as feasible), folklorist, ECE, child-safety, and Vietnamese pronunciation/voice reviewer approve script/visual brief before asset production and sign off before release.
- Solo + parent co-play same device; local profiles; offline-first; Vietnamese voice-over primary; no child accounts; no ads/analytics.
- **Explicitly out of MVP:** live online co-op, async invite-code challenge, console, native app-store releases, Rust client/GDExtension web, paid content, user-generated content, free chat/voice, **language-rich layer (Option A — post-MVP/deferred)**, dedicated language-learning curriculum (Option B), phonics/reading/writing, speech recognition or child voice recording, language assessment, full “Chợ Tết Nhỏ (Little Tết Market)” module.

## Constraints

- **MVP product/asset/tool cash cap: $100** (target **$0 cash**); free/CC0 assets first. Legal counsel, local entity/publisher, public-launch/store fees are **separately budgeted and require explicit approval**, not counted inside the $100 MVP cap.
- **No ads, behavioral tracking, or child-directed IAP in MVP**; monetization principles are post-MVP hypotheses only; no dark patterns.
- Must pass legal review before public launch in Vietnam and before any online feature.
- Child safety/privacy and accessibility are gating requirements, not add-ons.
- Coding agents + humans both work from specs; TDD/ATDD and verification harness are mandatory.

## Core success criteria (MVP)

- A 4–6-year-old can complete core interactions without reading, with voice/icon support.
- Core interactions are completable with **mouse (web) or single-finger touch (mobile/tablet)**, with tap-to-place fallback and child-sized targets; playtest confirms no motor frustration (see `docs/design/interaction-design-rules.md`).
- Children can predict and explain the key cause-effect at an age-appropriate level.
- Parents report positive co-play value; no child reports fear/distress in playtests.
- Reviewer gates pass: science SME (science modules), ECE, cultural reviewers + folklorist for Tết, child-safety; kid playtest; tests/verification harness pass.
- Web build meets agreed load/FPS/accessibility budgets on target low-end devices (budgets fixed in Phase 1D/S2).

## Post-MVP language direction (deferred — not MVP gates)

- **Option A — language-rich layer:** optional Vietnamese–English word peek (3–5 concrete word pairs per module), tap-only, pre-generated audio/captions, parent toggle, no drill/assessment. **Deferred until after MVP core play is validated with children.**
- **Option B — dedicated language-learning expansion:** formal curriculum/phonics/reading/writing/speech; decision only after real child usage; separate spec/reviewers/budget.
- MVP success criteria do **not** depend on the language layer.

## Non-goals

- Not a full physics/chemistry simulator; not an open-world/UGC/chat platform; not monetized with ads or dark patterns; not a substitute for parental supervision or school curriculum; not a formal language-learning course or speech-assessment product; not the full “Chợ Tết Nhỏ (Little Tết Market)” module in MVP.

## Related documents

- `docs/game-design.md`, `docs/design/interaction-design-rules.md`, `docs/roadmap.md`, `docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, `docs/compliance-baseline.md`, `docs/architecture/overview.md`, `docs/glossary.md`, `docs/specs/index.md`, `docs/specs/features/FEAT-004-tet-culture-corner/spec.md`, `docs/testing/verification-harness.md`, `docs/researchs/phase-0-deep-research.md`, `docs/way-of-working.md`.

## Changelog

- 2026-12-19 — v2: added Option A language-rich layer; v3: removed async invite-code; v4: moved language layer to post-MVP, added Small Culture Corner Góc Tết Nhỏ, split core success criteria, added Why/Positioning, business-model constraint, PWA clarification, budget scope, and related docs; v5: expanded FEAT-004 to five interactions / 5–8 min with pretend cutting safety; v6: added interaction rules (motorically simple × cognitively rich, mouse/touch parity) and 4/8 portion chain.
- 2026-12-21 — v7: C3/pre-signoff alignment — all-5 completion, 4 portions MVP/8 post-MVP, tap-only toy-knife cutting (no pull-string), neutral regional default/systematic regional naming, voice reviewer gate.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
