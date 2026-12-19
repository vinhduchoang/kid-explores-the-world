---
id: FEAT-001-CONTENT
title: "Bến Thuyền Nổi — Learning & Content Spec"
status: draft
version: 2
owner: content
feature: FEAT-001
age_bands: [4-5, 6-7]
reviewers: [science, ece, child-safety, language]
last_updated: 2026-12-19
---

# FEAT-001 Content Spec — Bến Thuyền Nổi

## Learning objectives (4–6)

- Observe and predict whether an object floats or sinks.
- Discover that **material, shape, hollow space, and displaced water** matter — not just “heavy vs light.”
- Notice that the **same clay** can sink as a ball and float as a boat.
- Notice that loading cargo changes water level/tilt and eventually sinks the boat.
- Use age-appropriate words: nổi, chìm, rỗng, đặc, nước, thuyền, hàng; introduce “chỗ trống/chiếm chỗ” in child language; “mật độ” only in parent/educator notes.
- Optional language-rich layer: hear 3–5 concrete English words in context (`boat`, `float`, `sink`, `water`) through an optional word-peek tap; no reading, drill, or assessment required.

## Key concepts and misconceptions

| Concept | Child-friendly framing | Misconception to avoid |
|---|---|---|
| Buoyancy/density | “Vật nổi khi nước đỡ được nó; vật liệu và chỗ nó chiếm chỗ quan trọng.” | “Nặng thì luôn chìm; nhẹ thì luôn nổi.” |
| Shape matters | “Cùng cục đất sét: vo tròn thì chìm, gấp thành thuyền rỗng thì nổi.” | “Cùng chất liệu thì luôn cùng kết quả.” |
| Hollow space | “Chỗ rỗng giúp thuyền chiếm nhiều chỗ hơn và đỡ được nhiều hàng hơn.” | “To hơn là nặng hơn.” |
| Cargo/load | “Thêm hàng làm nước dâng; quá nặng thì thuyền chìm.” | “Thuyền nổi mãi không chìm.” |

## Claim ledger (to be completed with science SME)

| Claim | Source / status | Simplification / note |
|---|---|---|
| An object floats if its average density is less than the fluid density; buoyant force equals the weight of displaced fluid (Archimedes). | Standard physics; **science SME to cite approved textbook/NSTA source** | 2D model uses density/volume; ignore surface tension/viscosity/evaporation |
| Same clay ball sinks but a hollow clay boat floats because shape increases displaced volume. | **Source + reviewer pending**; guided play study evidence: PMC11684770 (small sample 93 children 4–5; not generalized) | Displayed as anchor cases; no molecular detail |
| Cork/wood floats; metal coin/solid clay sinks (reference densities). | Reference density table — **science SME to confirm** | Show material, not arbitrary color |
| Overloading a boat eventually sinks it when weight exceeds buoyant capacity. | Standard physics; **reviewer pending** | Visualized by water level/tilt; no scary sinking visualization |

## Anchor cases

> Values are reference placeholders pending science review. Tests UT-SIM-001..004 must use the approved table.

| Test ID | Object | Reference density (g/cm³) | Fluid | Expected | Why |
|---|---|---:|---|---|---|
| UT-SIM-001 | Cork cube (solid) | ~0.24 | Water ~1.0 | Floats | Average density < water |
| UT-SIM-002 | Clay ball (solid) | ~2.0+ (clay type TBD) | Water ~1.0 | Sinks | Average density > water |
| UT-SIM-003 | Clay open boat (same mass, hollow shape) | average < 1.0 | Water ~1.0 | Floats | Shape increases displaced volume |
| UT-SIM-004 | Clay boat with cargo beyond buoyancy capacity | total average > 1.0 effectively | Water ~1.0 | Sinks | Displaced water cannot support total weight |

Additional optional cases (not MVP blockers): wooden block (~0.5–0.7), metal coin (~7.8), hollow vs solid pumpkin (pumpkin density varies — only include if sourced/reviewed).

## Simplification notes (for parents/educators)

- This is a **2D phenomenon model**, not a full fluid simulation; surface tension, splashes, evaporation, and exact boat geometry are simplified.
- The goal is accurate observable cause-effect and scientific habits (predict → test → explain), not formula memorization.
- Home extension: use a basin/tub with safe household objects and an adult; avoid small objects/choking hazards and never leave a child unattended near water.

## Difficulty progression

1. **Touch–see:** free play; tap/drag objects; hear “nổi/chìm” + one cause phrase.
2. **Predict–compare:** choose float/sink first; compare two objects; no score.
3. **Load/design:** shape clay boat, add cargo, notice tilt/water level; find when it sinks.
4. **Transfer (stretch 6–7):** suggest a safe home test; parent prompt.

## Language-rich layer (MVP — Option A)

> Separate from the science claim ledger; still requires language/ECE review before production.

| Key | Vietnamese | English | Trigger / note |
|---|---|---|---|
| LANG-001 | thuyền | boat | Word-peek after clay boat appears; icon + audio |
| LANG-002 | nổi | float | Word-peek when a floating outcome is shown |
| LANG-003 | chìm | sink | Word-peek when a sinking outcome is shown |
| LANG-004 | nước | water | Word-peek near tank/water |

- **Interaction:** an optional “English word peek” button appears after the Vietnamese explanation; child/parent taps to hear one English word + caption. It is **never auto-played**, never pauses/blocks tank play, and never becomes a quiz/score/assessment.
- **Audio:** pre-generated English TTS (free tier) in one consistent variety (default en-US; confirm in 1E), slow/clear, captions; pronunciation reviewed by a bilingual/English reviewer. Recorded voice optional later.
- **Rules:** never mix English words into a Vietnamese sentence; keep Vietnamese festival/cultural terms in Vietnamese and explain them; no reading required; no speech recognition or child voice recording; parent setting hides the layer entirely; preference stored locally.
- **Validation (Phase 1E):** compare prototype with/without the layer; check child overload/confusion, fun, and parent-perceived value. If it fails, defer the layer from 2A.
- **Deferred (Option B):** formal language-learning curriculum (phonics/reading/writing/speech) is not part of this module or MVP; revisit after real child usage.

## Parent co-play prompts (Vietnamese examples)

- “Con đoán vật nào sẽ nổi? Vì sao con nghĩ vậy?”
- “Cùng một cục đất sét, vì sao vo tròn thì chìm mà gấp lại thành thuyền thì nổi?”
- “Mình thử ở nhà với một cái chậu và vật an toàn nhé — nhớ có người lớn.”
- “Nếu thêm nhiều hàng quá thì chuyện gì xảy ra?”
- Optional: “Con có muốn nghe từ này bằng tiếng Anh không?” (only if the child is interested; never pressure).

## Safety, culture, and accessibility notes

- No drowning peril, no scary dark water, no real hazards; friendly harbor/festival skin (lantern boats optional).
- No culture-specific claims in this module; keep neutral harbor festival; no Halloween horror.
- All instructions voice + icon + caption; no reading required; tap-to-place fallback; no timed tasks; calm mode available.

## Reviewer sign-off (required before approval)

| Reviewer | Scope | Status | Evidence |
|---|---|---|---|
| Science SME | Claim ledger, anchor cases, density table, simplification wording | Pending | TBD |
| Early-childhood educator | Age appropriateness, language, interaction, parent prompts, language-layer load | Pending | TBD |
| Child-safety/privacy reviewer | No fear/hazard/PII; home-extension safety; no child voice capture | Pending | TBD |
| Language reviewer (bilingual/English) | Word list, English audio pronunciation, captions, no mixed-language sentences | Pending | TBD |

## Open questions

- Confirm clay type/density range and whether to include pumpkin anchors.
- Confirm source citation for Archimedes/guided play framework.
- Confirm Vietnamese child wording for “displaced space”; parent notes may use “mật độ.”
- Confirm voice script and TTS/recorded voice choice.
- Confirm language-layer English variety/voice, word list, captions, and parent toggle; validate overload in 1E.
- Option B (dedicated language-learning expansion) deferred until after real child usage; no MVP scope.

## Changelog

- 2026-12-18 — v1 draft created; anchor cases/density values pending science review.
- 2026-12-19 — v2 adds Option A language-rich layer pilot (4 words, optional word peek, pre-generated TTS, parent toggle, validation gate); adds language reviewer sign-off; Option B deferred.