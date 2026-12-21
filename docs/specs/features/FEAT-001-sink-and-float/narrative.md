---
id: FEAT-001-NARRATIVE
title: "Bến Thuyền Nổi — Voice Script & VO Manifest"
status: draft
version: 1
owner: content
feature: FEAT-001
reviewers: [science, ece, child-safety, voice-pronunciation]
last_updated: 2026-12-21
---

# FEAT-001 Narrative / VO Manifest — Bến Thuyền Nổi

> Draft only. Every spoken line requires science/ECE/child-safety/pronunciation review before asset production. Vietnamese is normative for child-facing copy; no English language layer in MVP. Every row requires a caption; missing audio falls back to captions. No runtime TTS/network; no child voice; adult voices only.

| Line ID | Trigger | Vietnamese script (draft) | Caption | Speaker | Audio file | Duration | Language | License/source | Status |
|---|---|---|---|---|---|---|---|---|---|
| SINK-VO-001 | Scene open / intro | “Chào con! Cùng ra bến thuyền xem vật nào nổi, vật nào chìm nhé!” | same | Friendly guide | TBD | ~4–5 s | vi | TBD (TTS free tier/adult volunteer) | Pending review |
| SINK-VO-002 | Free explore step start | “Chạm vào một vật để thả vào bể nước nhé!” | same | Friendly guide | TBD | ~3–4 s | vi | TBD | Pending review |
| SINK-VO-003 | Prediction step start | “Con đoán vật này nổi hay chìm?” | same | Friendly guide | TBD | ~3 s | vi | TBD | Pending review |
| SINK-VO-004 | Object outcome (floats) | “Vật này nổi — vì nước đỡ được nó.” | same | Friendly guide | TBD | ~3–4 s | vi | TBD | Pending review |
| SINK-VO-005 | Object outcome (sinks) | “Vật này chìm — vì nó đặc và nặng hơn nước cùng chỗ.” | same | Friendly guide | TBD | ~4 s | vi | TBD | Pending review |
| SINK-VO-006 | Clay shape step start | “Cùng một cục đất sét: con muốn vo tròn hay gấp thành thuyền?” | same | Friendly guide | TBD | ~4–5 s | vi | TBD | Pending review |
| SINK-VO-007 | Clay boat placed | “Cái thuyền rỗng nổi được — vì nó chiếm nhiều chỗ trong nước hơn!” | same | Friendly guide | TBD | ~5 s | vi | TBD | Pending review |
| SINK-VO-008 | Cargo step start | “Mình thêm hàng vào thuyền xem sao nhé!” | same | Friendly guide | TBD | ~3–4 s | vi | TBD | Pending review |
| SINK-VO-009 | Cargo added | “Thêm hàng làm nước dâng lên và thuyền nghiêng dần.” | same | Friendly guide | TBD | ~4 s | vi | TBD | Pending review |
| SINK-VO-010 | Overload / calm sink | “Thêm nhiều hàng quá, nước đỡ không nổi nên thuyền chìm rồi — mình thử bớt hàng nhé!” | same | Friendly guide | TBD | ~5–6 s | vi | TBD | Pending review |
| SINK-VO-011 | Wrong drop / invalid target | “Mình đặt lại vào bể nước nhé!” | same | Friendly guide | TBD | ~3 s | vi | TBD | Pending review |
| SINK-VO-012 | Hint tier 1 (pulse) | “Chạm vào chỗ sáng lên nhé!” | same | Friendly guide | TBD | ~2–3 s | vi | TBD | Pending review |
| SINK-VO-013 | Hint tier 2 (demonstration) | “Xem cô hướng dẫn đặt vào đây nhé!” | same | Friendly guide | TBD | ~3–4 s | vi | TBD | Pending review |
| SINK-VO-014 | Completion / transfer | “Con đã thử nổi, chìm và xếp hàng rồi! Ở nhà, con thử với người lớn nhé.” | same | Friendly guide | TBD | ~4–5 s | vi | TBD | Pending review |

## Narrative rules

- Short concrete sentences for ages 4–6; no “heavy = sinks” (say water cannot support / too much cargo); no shame or alarm tone.
- Every spoken line has captions; no reading required; hint tier 3 uses the parent prompt card (co-play) and solo fallback uses tier-2 demonstration/auto-place, no dead end.
- No child voice recording; adult voice only; pre-generated audio; no runtime TTS/network.
- Final wording must be approved by science SME, ECE, child-safety, and pronunciation/voice reviewer (`MAN-SCI-001`, `MAN-ECE-001`, `MAN-SAFE-001`, `MAN-VOICE-SINK-001`).

## Open questions

- Confirm concrete Vietnamese wording for “chiếm chỗ”, “nước đỡ không nổi”, and outcome lines with ECE/playtest.
- Confirm voice type (TTS free tier vs reviewed adult volunteer recording) and pronunciation.
- Confirm durations/captions in the VO manifest; total fits 5–8 min activity.

## Changelog

- 2026-12-21 — v1 created per C3 review decisions: draft VO manifest with step-start instructions, cause/feedback, hints, calm overload line, and completion/parent prompt; all lines pending review.