---
id: FEAT-001-CONTENT
title: "Bến Thuyền Nổi — Learning & Content Spec"
status: approved
version: 5
owner: content
feature: FEAT-001
age_bands: [4-5, 6-7]
reviewers: [science, ece, child-safety, voice-pronunciation]
last_updated: 2026-12-21
---

# FEAT-001 Content Spec — Bến Thuyền Nổi

## Learning objectives (4–6)

- **Predict and test:** child places a cork or clay object, optionally predicts float/sink using icons, observes the outcome, and says or points to what happened.
- **Explain:** child discovers that **material, shape, hollow space, and displaced water** matter — not just “heavy vs light”; child can say/point why the clay ball sinks and the boat floats using child words (“rỗng”, “chỗ trống”, “nước đỡ không nổi”).
- **Same-material contrast:** child changes the same clay from a ball to a boat and observes the different outcome.
- **Load and notice:** child loads/unloads cargo, notices water level/tilt, and sees that too much cargo makes the boat sink calmly; child can say/point what happens if more cargo is added.
- Use age-appropriate words: nổi, chìm, rỗng, đặc, nước, thuyền, hàng; introduce “chỗ trống/chiếm chỗ” in child language; “mật độ” only in parent/educator notes.

## Key concepts and misconceptions

| Concept | Child-friendly framing | Misconception to avoid |
|---|---|---|
| Buoyancy/density | “Nước đỡ được vật thì vật nổi — vật liệu và chỗ vật chiếm trong nước rất quan trọng.” | “Nặng thì luôn chìm; nhẹ thì luôn nổi.” |
| Shape matters | “Cùng cục đất sét: vo tròn thì chìm, gấp thành thuyền rỗng thì nổi.” | “Cùng chất liệu thì luôn cùng kết quả.” |
| Hollow space | “Thuyền rỗng chiếm nhiều chỗ trong nước nên nước đỡ được nhiều hàng hơn.” | “To hơn là nặng hơn.” |
| Cargo/load | “Thêm hàng làm nước dâng lên. Thêm nhiều hàng quá, nước đỡ không nổi thì thuyền chìm — mình thử bớt hàng nhé!” | “Thuyền nổi mãi không chìm.” / “Nặng là chìm.” |

## Claim ledger and source pack

> Source pack: `source-pack.md` (URL, access date, license, primary/secondary status where available). No claim approved until Science SME signs `MAN-SCI-001`.

| Claim | Source / status | Simplification / note |
|---|---|---|
| An object floats if its average density is less than the fluid density; buoyant force equals the weight of displaced fluid (Archimedes). | Physics source **TBD — Science SME to supply approved textbook/NSTA/peer-reviewed source**; see `source-pack.md` SINK-C1 | 2D model uses density/volume; ignore surface tension/viscosity/evaporation |
| Same clay ball sinks but a hollow clay boat floats because shape increases displaced volume. | Physics source **TBD** (SINK-C2); PMC11684770 (Grenell et al., 2024, https://pmc.ncbi.nlm.nih.gov/articles/PMC11684770/, accessed 2026-12-19) is an **instructional-method study** (explicit instruction vs guided discovery; N=93 ages 4–5), **not** a guided-play trial and **not** the physics anchor source | Displayed as anchor cases; no molecular detail; use precise cause language |
| Cork/wood floats; metal coin/solid clay sinks (reference densities). | Reference density table — **Science SME to confirm** (SINK-C3); MVP tray is cork + clay core; wood/metal stretch-only reviewed cases | Show object labels (“nút bần”, “cục đất sét”, “khúc gỗ nhỏ”, “đồng xu kim loại”), not “metal sinks” generalization |
| Overloading a boat eventually sinks it when weight exceeds buoyant capacity. | Physics source **TBD — Science SME to supply** (SINK-C4) | Calm sink visualization: water level/tilt + supportive line; no scary sinking; recovery on retry/reset |
| No “heavy = sinks” wording; avoid misleading anthropomorphism. | Project editorial rule `docs/content/content-bible.md` (SINK-C5) | Checked by `LINT-SAFE-SINK-001` + human review |

## Anchor cases

> Concrete placeholder fixtures and rules are defined in `design.md` and `docs/specs/schemas/feat-001-anchor-cases.schema.json`; values are **placeholders pending `MAN-SCI-001`**. Tests UT-SIM-001..004 MUST use the approved table.

| Test ID | Object | Placeholder inputs | Expected | Why |
|---|---|---|---|---|
| UT-SIM-001 | Cork cube (`SINK-OBJ-001`) | mass 20 g, volume 80 cm³, density 0.25 g/cm³; water 1.00 | Floats | Average density < water |
| UT-SIM-002 | Clay ball (`SINK-OBJ-002`) | mass 120 g, volume 60 cm³, density 2.00 g/cm³; water 1.00 | Sinks | Average density > water |
| UT-SIM-003 | Clay open boat (`SINK-OBJ-003`) | mass 120 g, max displaced 180 cm³; water 1.00 | Floats | Shape increases displaced volume; same mass as ball |
| UT-SIM-004 | Clay boat + cargo (`SINK-OBJ-004`) | boat 120 g, capacity 180 g; 20 g cargo units; 3 cargo = 180 g floats, 4 cargo = 200 g sinks | Threshold/sinks | Displaced water cannot support total weight |

Additional **stretch-only optional cases** (not MVP tray; require SME review + anchor/claim rows before use): wooden block (~0.5–0.7 g/cm³), metal coin (~7.8 g/cm³), hollow vs solid pumpkin (only if sourced/reviewed). Generic “metal” is not used as a child-facing material claim.

## Simplification notes (for parents/educators)

- This is a **2D phenomenon model**, not a full fluid simulation; surface tension, splashes, evaporation, and exact boat geometry are simplified.
- The goal is accurate observable cause-effect and scientific habits (predict → test → explain), not formula memorization.
- **Home extension:** use a basin/tub with safe household objects too large to swallow (no coins/small pieces); an adult stays right beside the child the whole time; never leave a child unattended near water; empty the water after play.

## Difficulty progression

1. **Touch–see:** free play with cork + clay; tap-to-place objects; hear “nổi/chìm” + one cause phrase.
2. **Predict–compare:** optional float/sink prediction; compare cork vs clay ball; no score.
3. **Load/design (core):** tap clay ball → confirm ghost boat; observe float; add/remove cargo; notice tilt/water level; find when it sinks calmly.
4. **Transfer (stretch 6–7):** compare/extra cargo trials; optional read-aloud word labels; safe home test with adult.

**Baseline path 4–5:** cork + clay ball → optional prediction → shape boat → load to overload → calm recovery/reset → completion/parent prompt; 5–8 min total, within 4–5 steps.

## Parent co-play prompts (Vietnamese examples)

- “Con đoán vật nào sẽ nổi? Vì sao con nghĩ vậy?”
- “Cùng một cục đất sét, vì sao vo tròn thì chìm mà gấp lại thành thuyền thì nổi?”
- “Mình thử ở nhà với một cái chậu nhỏ và đồ vật to, an toàn (không dùng đồ nhỏ) nhé — người lớn ở ngay bên cạnh con suốt lúc thử, không để con một mình gần nước. Thử xong mình đổ nước đi nhé.”
- “Nếu thêm nhiều hàng quá thì chuyện gì xảy ra?”

## Safety, culture, and accessibility notes

- No drowning peril, no scary dark water, calm non-fail sink feedback; friendly harbor/festival skin (lantern boats optional).
- No culture-specific claims in this module; keep neutral harbor festival; no Halloween horror.
- **Every spoken line** (instructions, feedback/cause, hints, wrong-drop, celebration) has voice + icon + caption; no reading required; tap-to-place fallback; no timed tasks; independent voice/music/SFX volume + master mute; reduce-motion behavior per `design.md`; no flashing >3/sec.
- Pause/accessibility controls are child-accessible; settings/parent-prompt configuration are parent-gated; no child voice; adult voices only with license/release recorded.

## Reviewer sign-off (required before `verified`/asset production; recruitment plan at G1)

| Reviewer | Scope | Status | Evidence |
|---|---|---|---|
| Science SME | `source-pack.md`, claim ledger, model/anchor fixtures, density table, simplification wording | Pending | TBD |
| Early-childhood educator | Age appropriateness, observable objectives, wording, hints, parent prompts, playtest design | Pending | TBD |
| Child-safety/privacy reviewer | No fear/hazard/PII, calm sink, home-extension safety, playtest protocol | Pending | TBD |
| Vietnamese pronunciation/voice reviewer | VO script pronunciation, TTS/adult volunteer quality | Pending | TBD |
| Kid playtest (`MAN-PLAY-SINK-001`) | 4–5 children counted per child, parents may accompany; consent/assent, no PII; comprehension/no-reading/no-fear/parent value | Pending | TBD |

## Open questions

- Confirm clay type/density range, anchor values, and approved physics source citations with Science SME.
- Confirm PMC11684770 wording use and final child-facing cause/outcome lines with ECE/playtest.
- Confirm Vietnamese child wording for “chiếm chỗ/đỡ không nổi”; parent notes may use “mật độ.”
- Confirm voice script, TTS vs reviewed adult volunteer recording, pronunciation, and captions.
- Language layer and dedicated language-learning expansion are post-MVP/deferred; no MVP scope.

## Changelog

- 2026-12-18 — v1 draft created; anchor cases/density values pending science review.
- 2026-12-19 — v2 added Option A language-rich layer pilot; later on 2026-12-19, v3 removed it from MVP (deferred post-MVP) per product decision.
- 2026-12-21 — v4: C3 review fixes — observable objectives, corrected child wording (no “heavy = sinks”), source-pack link, PMC11684770 recharacterized, concrete placeholder anchor fixtures linked to `design.md`, MVP object set (cork + clay core; wood/metal stretch-only), concrete home-extension safety wording, all-lines captions/volume/reduce-motion notes, reviewer table adds voice + playtest rows and sign-off timing.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
