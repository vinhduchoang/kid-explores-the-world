---
id: GAME-DESIGN
title: "Game Design Spec — Experience Framework"
status: approved
version: 10
owner: product
last_updated: 2026-12-21
---

# Game Design Spec

## Experience goal

Children feel like curious explorers in a warm, friendly festival world. They observe, predict, test, and explain real phenomena — with a parent alongside when possible — and never feel rushed, wrong, or scared.

## Story frame

**“Hội Đèn Lồng Nhí”**: the child and a friendly guide prepare a cozy festival by solving real science questions. No antagonist; small mishaps are solved through curiosity. Endings are warm and positive. Scientific accuracy is central; narrative is the framing.

## Age bands and design implications

| Age | Characteristics | Design implications |
|---|---|---|
| 4–5 | Pre-reader, concrete thinking, short attention, developing fine motor | Voice-over + icons + animation; one primary action at a time; 4–5 steps max per scene (canonical: `docs/design/interaction-design-rules.md`); tap targets ≥2 cm; tap-to-target fallback for drag; no timed tasks; no fail; 10–15 min sessions (≤15 min cap) |
| 6–7 | Early reader, multi-step, likes prediction/comparison | Short optional text + read-aloud; two variables; 3-tier hints; 10–15 min sessions (≤15 min cap) |
| 8+ | Fluent reader, strategy/social | Stretch challenge cards only; not MVP core |

MVP core = ages **4–6** (design bands **4–5** pre-reader and **6–7** early reader; 7 is stretch); 8+ is not MVP core.

## Core learning loop

**Wonder → Predict → Test → Explain → Transfer**

- Science activities: one question and one concept per activity; 5–8 minutes. The Small Culture Corner (Góc Tết Nhỏ) is intentionally a multi-step cultural vignette (5 interactions) instead of a single-question science loop.
- Predict with pictures (no grading); test by changing one variable; immediate feedback.
- Explain with 5–8 seconds of voice-over and a cause-effect visual.
- Transfer: parent prompt / try at home (bathtub, desk lamp, glass of water).
- No timer, no lives, no fail screen, no streak/FOMO/daily reward.
- Hints: subtle pulse → demonstration → parent question.

## Difficulty progression (spiral, 4 tiers)

1. **Touch–see:** simple cause-effect, no reading.
2. **Choose–compare:** pick material/size, compare two outcomes.
3. **One constraint:** reach a goal with one condition (cargo, shadow size, no spill).
4. **Design–transfer:** design/test/explain in a new context (stretch, 6–7+).

Harder means more steps/fewer hints/new context — not faster timing or more abstract symbols.

## Play modes

- **Solo:** child explores; autosave; Home/Pause always visible.
- **Parent co-play (same device):** parent is co-predictor, storyteller, real-world connector; prompt cards; take turns; no split-screen required.
- **Live co-op (Phase 4B, legal + safety first):** turn-based, invite-only 2–4 players, parent host, preset messages only, no free chat/voice; shared goals and complementary roles. Async invite-code challenge is explicitly not pursued; go directly to live co-op when Phase 4B is approved.

## Small Culture Corner — “Góc Tết Nhỏ” (`FEAT-004`, MVP feature)

- A **small seasonal cultural vignette** in the festival map — **not a full learning module** and not the full “Chợ Tết Nhỏ” module.
- **Scope:** 1 scene, **5 short interactions** (project content floor: at least 4; MVP ships 5 and completion requires all 5), **5–8 minutes**, reusing existing interaction patterns; no new science simulation required. Tap-to-place fallback, ghost outlines, 3-tier hints, and auto-arrange/simplify fallback keep it usable for a 4-year-old.
- **Pilot content:** prepare a simple Tết corner — (1) choose **hoa đào** or **hoa mai** for the vase (both valid; non-exhaustive regional wording without ranking); (2) arrange a table and two chairs on ghost outlines; (3) set a tea tray (teapot, two cups, small plates); (4) choose **bánh chưng** or **bánh tét** (both are Tết cakes; regional names added only when reviewer-confirmed and woven naturally/systematically; “Southern context focus” = optional bánh tét regional note only, not scene-wide bias), **pretend-slice** with a toy/wooden/plastic knife using tap-only large guided cut lines (no sharp blade, no pull-string/tracing) into **4 portions (MVP; 8 portions is post-MVP)**, arrange portions on a plate via ghost slots/tap-to-place with auto-arrange/simplify fallback; (5) place the cake plate and lantern on the table. Warm voice-over/script lines introduce Tết as Vietnamese Lunar New Year and family reunion.
- **No score/timer/fail;** warm completion + parent prompt (“Tết ở nhà mình có gì?”); local save/reset.
- **Entry:** visible year-round in the festival map as a small festival corner (optional seasonal spotlight during Tết); no real-date dependency, so a post-Tết launch does not leave it dormant.
- **Cultural/safety gate:** 2–3 Vietnamese reviewers (covering North/Central/South + diaspora as feasible), folklorist, ECE, and child-safety review approve script/visual brief before asset production and sign off before release; no sacred gamification, no “Chinese New Year”, no firecrackers/fire, alcohol, gambling, **realistic sharp knives/blades**, or lì xì luck-money mechanics. Pretend cutting only; real-world cutting is adult-only.
- **Fallback:** if qualified reviewers are unavailable or Tết timing slips, keep the feature in MVP scope but defer its release to the next Tết (or omit it from that release); never publish unreviewed cultural content.

## Post-MVP direction — language-rich layer (deferred)

- **Option A — language-rich layer** (optional Vietnamese–English word peek, 3–5 concrete words/module, tap-only, pre-generated audio/captions, parent toggle, no drill/assessment) is **post-MVP**; MVP focuses on core play and experience first.
- Validate need/overload with real children after MVP; if pursued, add a separate spec/work package. **Option B — dedicated language-learning expansion** (curriculum/phonics/reading/writing/speech) remains deferred until after real child usage, with separate decision/spec/reviewers/budget.
- No language learning is required in MVP; English-ready i18n keys remain for localization readiness only.

## MVP modules

| Order | Module | Focus | Status |
|---|---|---|---|
| 1 | **Sink & Float Harbor** (`FEAT-001`) | Material, shape, displaced volume, density; not “heavy = sinks” | Pilot spec |
| 2 | **Shadow Play** | Light direction, shadow size, translucency, colored lights | Planned |
| 3 | **Melting & Freezing Lab** | Heat/cold, reversible vs irreversible change | Planned |
| MVP | **Góc Tết Nhỏ** (`FEAT-004`) — Small Culture Corner | Tết as Vietnamese Lunar New Year, family reunion, hoa đào/hoa mai, table/chairs, tea tray, bánh chưng/bánh tét pretend-slicing + plate; 5 interactions, 5–8 min | Draft spec |
| 4 | **Sound Workshop** | Vibration, pitch vs loudness, material transmission | Next after MVP |
| 5 | **Little Tết Market** (Chợ Tết Nhỏ) | Full Tết culture module: counting, balance, market; high cultural risk | After MVP + cultural reviewers |

MVP = first 3 modules + **Góc Tết Nhỏ (FEAT-004)**. Sound Workshop is next after MVP; full Little Tết Market remains post-MVP.

## UX and accessibility principles

- **Canonical interaction rules:** `docs/design/interaction-design-rules.md` — **motorically simple, cognitively rich**; mouse (web) + touch (mobile/tablet) parity.
- Pre-reader default: voice-over for every instruction; icons; minimal text; no reliance on reading.
- Tap/click primary; **tap-to-place mandatory fallback everywhere drag exists**; drag optional with ghost outlines/magnetic snap/return-to-origin; single-finger only; no two-handed tasks, multi-touch, double-click, right-click, hover-only, long-press, precision rotation, moving targets, or quick reactions.
- Hit targets ≥2 cm × 2 cm equivalent (prefer 2.5–3 cm for primary actions), generous spacing, hit area ≥ visual, tray near drop zone.
- Content richness via **multi-step transformation chains** (prepare → transform → arrange → present), e.g., cut cake into **4 portions (MVP; 8 portions post-MVP)** → arrange on plate → place on table — not one-tap placement; richness must not come from motor difficulty.
- No timed interactions; no fail state; pause/undo/reset; autosave.
- Calm mode/reduce motion/reduce flashes (≤3 flashes/sec), high contrast, color not the only channel, captions, independent volume.
- Parent gate before settings, purchases, external links, invites; child-accessible playback/accessibility controls (pause/resume, audio/voice/music/SFX, captions, reduce motion) are not gated; no ads/analytics; no child accounts.
- Sessions: ≤15 min for all ages 4+ (10–15 min suggested; no session may exceed 15 min); parent daily cap; gentle break reminders.

## Safe spooky levels

- **Level 0 (default):** no spooky elements; festival lanterns, friendly animals, warm lights.
- **Level 1:** cute costumes, friendly ghosts/bats/pumpkins, comedic tone.
- **Level 2:** opt-in mild “spooky night” visuals; still no jump scares, threats, gore, weapons, death, dark isolation, or sudden loud sounds.
- Always: visible friendly faces, safe adult/light presence, positive resolution, child controls participation.

## Monetization principles (post-MVP hypothesis; no payments in MVP)

Ad-free; no behavioral tracking; no IAP for children; free demo plus one-time content pack or parent subscription later; transparent cancellation (no dark patterns); price sensitive for Vietnam. **MVP has no payments, ads, or tracking.**

## Non-goals (MVP)

Live online co-op, async invite-code challenge, console, app-store native release, UGC/chat/voice chat, user accounts for children, real chemistry/biology labs, open-world, competitive leaderboards, language-rich layer in MVP (post-MVP), formal language-learning curriculum, phonics/reading/writing, speech recognition or child voice recording, language assessment, full Little Tết Market module.

## Related documents

`docs/product-brief.md`, `docs/roadmap.md`, `docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, `docs/compliance-baseline.md`, `docs/specs/features/FEAT-001-sink-and-float/spec.md`, `docs/specs/features/FEAT-004-tet-culture-corner/spec.md`, `docs/way-of-working.md`.

## Changelog

- 2026-12-19 — v3: removed async invite-code; v4: moved language layer to post-MVP, defined Small Culture Corner Góc Tết Nhỏ (FEAT-004), aligned age bands, reviewer gates, year-round entry, monetization hypothesis, related docs; v5: expanded FEAT-004 to five interactions (table/chairs, tea tray, bánh chưng/bánh tét pretend slicing + plate), 5–8 min, pretend-cutting safety; v6: adopted interaction-design-rules (mouse/touch parity, 4/8 portions, transformation chains).
- 2026-12-21 — v7: capped all 4+ sessions at ≤15 min per owner decision (B3); 6–7 no longer 15–20 min; playtest sample aligned in related docs (4–5 children).
- 2026-12-21 — v8: C3 review fixes — 4–5 step guidance aligned with interaction rules; FEAT-004 completion requires all 5 interactions (project content floor at least 4), 4 portions only in MVP (8 post-MVP), tap-only toy-knife cutting (no pull-string), auto-arrange/simplify fallback, family-reunion voice line; clarified child-accessible playback/accessibility controls vs parent gate.
- 2026-12-21 — v9: pre-signoff review alignment — neutral regional wording default, regional names natural/systematic only when reviewer-confirmed, proposed “Southern context focus” = optional bánh tét regional note only.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
