---
id: GAME-DESIGN
title: "Game Design Spec — Experience Framework"
status: draft
version: 2
owner: product
last_updated: 2026-12-19
---

# Game Design Spec

## Experience goal

Children feel like curious explorers in a warm, friendly festival world. They observe, predict, test, and explain real phenomena — with a parent alongside when possible — and never feel rushed, wrong, or scared.

## Story frame

**“Hội Đèn Lồng Nhí”**: the child and a friendly guide prepare a cozy festival by solving real science questions. No antagonist; small mishaps are solved through curiosity. Endings are warm and positive. Scientific accuracy is central; narrative is the framing.

## Age bands and design implications

| Age | Characteristics | Design implications |
|---|---|---|
| 4–5 | Pre-reader, concrete thinking, short attention, developing fine motor | Voice-over + icons + animation; 1–2 steps; tap targets ≥2 cm; tap-to-target fallback for drag; no timed tasks; no fail; 10–15 min sessions |
| 6–7 | Early reader, multi-step, likes prediction/comparison | Short optional text + read-aloud; two variables; 3-tier hints; 15–20 min sessions |
| 8+ | Fluent reader, strategy/social | Stretch challenge cards only; not MVP core |

## Core learning loop

**Wonder → Predict → Test → Explain → Transfer**

- One question and one interaction per activity; 5–8 minutes; one concept.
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
- **Async invite-code challenge (later, legal permitting):** families play their turn, combine results; no live rooms, no chat.
- **Live co-op (Phase 4B, legal + safety first):** turn-based, invite-only 2–4 players, parent host, preset messages only, no free chat/voice; shared goals and complementary roles.

## Language-rich exploration layer (MVP candidate — Option A)

- **Vietnamese is primary** for all instructions, explanations, and parent prompts. English is an optional, separate vocabulary layer — never mixed into the same Vietnamese sentence.
- **3–5 concrete Vietnamese–English word pairs per module**, tied to objects/actions children observe (e.g., `thuyền/boat`, `nổi/float`, `chìm/sink`, `nước/water`).
- **“English word peek” interaction:** an optional tap/button shown after the Vietnamese explanation; it plays a clear, slow English word and shows its caption. It is **never auto-played** and never blocks the core flow.
- **No drills, quizzes, scoring, streaks, assessment, or reading requirement.** English words are exposure and play, not a test.
- **Parent control:** a setting can hide the English layer entirely; preference is local, no account.
- **Audio:** pre-generated (TTS free tier or recorded later), consistent English variety, reviewed for pronunciation; captions always available; no runtime TTS/network; no speech recognition or child voice recording.
- **Validate in Phase 1E:** prototype with/without the layer; measure child overload, fun, and parent-perceived value. Only include in 2A if it passes; otherwise defer.
- **Dedicated language-learning expansion (Option B)** — formal curriculum, phonics, reading/writing, speech — is deferred until after real child usage; separate decision, spec, reviewers, and budget.

## MVP modules

| Order | Module | Focus | Status |
|---|---|---|---|
| 1 | **Sink & Float Harbor** (`FEAT-001`) | Material, shape, displaced volume, density; not “heavy = sinks” | Pilot spec |
| 2 | **Shadow Play** | Light direction, shadow size, translucency, colored lights | Planned |
| 3 | **Melting & Freezing Lab** | Heat/cold, reversible vs irreversible change | Planned |
| 4 | **Sound Workshop** | Vibration, pitch vs loudness, material transmission | Next |
| 5 | **Little Tết Market** | Tết culture, counting, balance; high cultural risk | After cultural reviewers |

MVP = first 3 modules + small culture corner; 4 and 5 after review.

## UX and accessibility principles

- Pre-reader default: voice-over for every instruction; icons; minimal text; no reliance on reading.
- Tap targets ≥2 cm × 2 cm; generous spacing; single-finger drag with tap fallback; no two-handed tasks or quick reactions.
- No timed interactions; no fail state; pause/undo/reset; autosave.
- Calm mode/reduce motion/reduce flashes (≤3 flashes/sec), high contrast, color not the only channel, captions, independent volume.
- Parent gate before settings, purchases, external links, invites; no ads/analytics; no child accounts.
- Language layer: optional word-peek tap only; English audio never auto-plays; captions for both languages; parent toggle to hide; no reading required; no assessment.
- Sessions: 10–15 min (4–5), 15–20 min (6–7); parent daily cap; gentle break reminders.

## Safe spooky levels

- **Level 0 (default):** no spooky elements; festival lanterns, friendly animals, warm lights.
- **Level 1:** cute costumes, friendly ghosts/bats/pumpkins, comedic tone.
- **Level 2:** opt-in mild “spooky night” visuals; still no jump scares, threats, gore, weapons, death, dark isolation, or sudden loud sounds.
- Always: visible friendly faces, safe adult/light presence, positive resolution, child controls participation.

## Monetization principles

Ad-free; no behavioral tracking; no IAP for children; free demo plus one-time content pack or parent subscription later; transparent cancellation (no dark patterns); price sensitive for Vietnam.

## Non-goals (MVP)

Live online co-op, console, app-store native release, UGC/chat/voice chat, user accounts for children, real chemistry/biology labs, open-world, competitive leaderboards, formal language-learning curriculum, phonics/reading/writing, speech recognition or child voice recording, language assessment.

## Related documents

`docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, `docs/compliance-baseline.md`, `docs/specs/features/FEAT-001-sink-and-float/spec.md`, `docs/way-of-working.md`.