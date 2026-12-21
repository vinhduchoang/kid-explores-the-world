---
id: ART-AUDIO-DIRECTION
title: "Art & Audio Direction"
status: approved
version: 7
owner: art
last_updated: 2026-12-21
---

# Art & Audio Direction

## Art direction

- **Bright, warm, positive, detailed, readable:** storybook/paper-cut/vector feel; rounded shapes; clear silhouettes; expressive friendly faces; rich but not noisy backgrounds.
- **Safe spooky:** purple/orange/teal festival palette with warm lantern glow; cute pumpkins, friendly ghosts/bats/witches; never horror, gore, sharp threatening teeth, dark isolation, or realistic occult imagery.
- **Readability for 4–6:** strong contrast for interactables; large icons; minimal text; visual demonstration for every instruction; background detail subordinate to interactive objects.
- **2D/2.5D MVP pipeline:** frame-based/cutout sprites + sprite atlas + tween; Godot `AnimationPlayer`/`AnimatedSprite2D`; avoid paid rigging/runtime tools in the $0 MVP.
- **Asset provenance:** **CC0/free placeholders first, upgrade later**; every asset recorded in license ledger (`source`, `license`, `author`, `modified`, `credit`). No unlicensed AI art; AI-assisted assets only with explicit approval + provenance.

## Visual specs (initial, validate in spike)

- Base logical resolution and orientation: web/PWA tablet-first; safe areas; responsive scaling; test desktop/tablet/mobile viewport.
- Interactive target visual size ≥2 cm × 2 cm equivalent at target devices; hit area ≥ visual.
- Palettes: color-blind safe; never rely on color alone (shape/icon/pattern/audio).
- Animations: short, gentle, optional reduce-motion; no flashing >3/sec; no sudden zoom/shake.
- Asset formats: Godot-friendly PNG/WebP/SVG (as appropriate), sprite atlases; compressed/lazy-loaded for web.
- Naming: `category_subject_variant_state` (e.g., `obj_pumpkin_idle_01`); stable IDs linked in `assets.md`.

## Small Culture Corner — Góc Tết Nhỏ (FEAT-004) art/voice guidance

- **Visual brief:** warm festival table/corner; hoa đào (pink peach blossom) and hoa mai (yellow apricot blossom) as clearly distinguishable branches; table + two chairs with ghost outlines; tea tray (teapot, two cups, small plates); bánh chưng (square green-leaf cake) and bánh tét (cylindrical leaf-wrapped cake); toy/wooden/plastic knife pretend-cutting visual with tap-only large guided cut lines (no pull-string); plate with **4 portions (MVP; 8 portions post-MVP)**; friendly lantern; soft warm light, readable silhouettes.
- **Cake cut-face brief (pending confirmation):** the sliced cross-section, fillings/layers (leaf wrapper/edge, white sticky rice, pork, yellow mung-bean), pork depiction, leaf type (lá dong vs lá chuối), and any regional variants require cultural reviewer/folklorist confirmation and remain schematic/generic until signed — do not present them as already confirmed or universalize one filling/leaf. Show cooked food layers only: no raw meat/blood/gore, no realistic blade. The friendly guide in this scene uses warm lantern/festival styling with **no pumpkin/ghost/witch/Halloween motifs**.
- **Do not depict:** firecrackers/fire, alcohol, gambling/lì xì luck-money tray, realistic sharp knives/blades/butchering, ancestor altars/sacred ritual reenactment, or scary/spooky imagery. Pretend/toy cutting is allowed; real-world cutting is adult-only.
- **Review:** cultural reviewers approve visual symbols/script before asset production; child-safety checks visuals; Vietnamese pronunciation/voice review is a named gate (`MAN-VOICE-TET-001` in FEAT-004).
- **Assets/licensing:** placeholders CC0/free first; every asset in `docs/specs/features/FEAT-004-tet-culture-corner/assets.md`; no asset production before script/visual-brief approval.

## Audio direction

- Warm, playful, calm festival music; loops gentle; no sudden loud stings or horror drones.
- **Voice-over is primary instruction channel** for pre-readers: clear, slow Vietnamese; captions always available; independent voice/music/SFX volume; mute option; no essential info by sound alone.
- SFX: soft, recognizable cause-effect (water splash, gentle chime, wooden clack); avoid startling volumes; normalize levels; test on device speakers.
- Vietnamese TTS/voice: Google Cloud TTS free tier for MVP (40 vi-VN voices; check quality/license); recorded parent/educator/volunteer voices optional; **adult voices only (no child voices)**, with a written license/release and credit for any volunteer recording; TTS terms/attribution recorded in the VO manifest; ElevenLabs Starter only if licensed and approved; XTTS-v2 non-commercial (not allowed).
- **Language-rich layer audio (post-MVP/deferred):** if introduced after MVP, pre-generated English word audio (one consistent variety), slow/clear, separate from the Vietnamese instruction track; captions; triggered only by an optional word-peek tap — never auto-played; no runtime TTS/network, no speech recognition, no child voice recording. MVP has no English language layer.
- Voice/subtitle manifest: line ID, text, audio file, duration, speaker, `language` (`vi`/`en`), license/source; when the future language layer is introduced, its entries use separate IDs and never replace Vietnamese lines.

## Accessibility

- Captions for all speech; optional text; voice-over for all instructions; reduce motion/flashes mode; high contrast; color-blind patterns; large targets; keyboard/gamepad for parent menus; pause/undo/restart.

## Asset licensing rules

- Prefer **CC0** (Kenney etc.); **CC-BY** needs exact credit + license; **OFL** fonts include license text and no standalone resale; avoid NC/ND/SA unless approved; Freesound filter CC0/CC-BY; OpenGameArt/itch.io check per-asset license.
- Maintain `CREDITS`/license ledger; verify no paid asset sneaks into $0 MVP; placeholders are marked as temporary.

## Review gates

- Art direction/readability review with ECE/child-safety.
- Audio loudness/scare review; voice pronunciation review by Vietnamese speaker.
- When the post-MVP language layer is introduced: bilingual/English pronunciation and word-choice review; ECE check for cognitive load; compare with/without before approval. Not an MVP gate.
- Visual regression baselines approved deliberately; asset/license audit before release.

## Changelog

- 2026-12-19 — v2: added language layer audio; v3: moved language layer to post-MVP, added Góc Tết Nhỏ art/voice guidance, removed stale Rust-runtime reference; v4: expanded Tết asset guidance for table/chairs, tea tray, bánh chưng/bánh tét, pretend cutting, plates/slices.
- 2026-12-21 — v5: C3 review fixes — 4 portions only MVP (8 post-MVP), tap-only toy-knife cutting (no pull-string), cake cut-face brief, Tết guide styling without Halloween motifs, named pronunciation/voice gate, adult-only voice + written release/credit and TTS terms recorded.
- 2026-12-21 — v6: pre-signoff culture/child-safety fixes — cut-face layers/fillings/pork depiction/leaf type all marked pending cultural/folklorist confirmation; schematic until signed; cooked layers only, no raw meat/blood/gore/sharp blade; removed “as confirmed” wording.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
