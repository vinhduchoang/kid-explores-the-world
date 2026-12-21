---
id: FEAT-004-REVIEWER-PLAN
title: "Góc Tết Nhỏ — Reviewer Recruitment & Coverage Plan"
status: draft
version: 1
owner: product
feature: FEAT-004
last_updated: 2026-12-21
---

# FEAT-004 Reviewer Recruitment & Coverage Plan (Draft)

> G1 exit criterion per `docs/roadmap.md:38`: product owner records the Tết reviewer recruitment plan (names/candidates, region coverage, lead time). No reviewer is confirmed or signed yet; this plan records the required roles, criteria, coverage, lead time, and fallback.

## Required reviewers and coverage

| Gate/role | Required coverage | Criteria (if names not yet confirmed) | Status | Evidence needed |
|---|---|---|---|---|
| Cultural reviewers (2–3 Vietnamese) | North + Central + South; diaspora as feasible | Vietnamese cultural knowledge/experience relevant to Tết; ability to review child-facing wording/visual symbols; at least one reviewer familiar with Central/South practice and one with diaspora context if feasible | Names/candidates TBD | Signed claim/source-pack + script/visual-brief review |
| Folklorist | Tết/Vietnamese folklore and regional nuance | Relevant folklore/ethnography background; reviews claims, source pack, simplifications, ancestor-remembrance note | TBD | Signed review record |
| Early-childhood educator (ECE) | Ages 4–6 | ECE experience with pre-readers; reviews wording, 5-interaction load/pacing, hints, solo fallback, parent prompts, playtest design | TBD | `MAN-ECE-TET-001` sign-off |
| Child-safety/privacy reviewer | Child safety/privacy for 4+ | Reviews pretend cutting, no fear/hazard/PII, home-extension wording, parent gate, playtest protocol | TBD | `MAN-SAFE-TET-001` sign-off |
| Vietnamese pronunciation/voice reviewer | Vietnamese VO pronunciation/quality | Native Vietnamese speaker/reviewer; reviews TTS or reviewed adult volunteer recording prefix/pronunciation and captions | TBD | `MAN-VOICE-TET-001` sign-off |
| Independent spec/test reviewer | Fresh context | Not the author of spec/content/change; reviews spec/AC/test traceability before approval | TBD | Review report |

## Region and diaspora coverage

- Map each named reviewer to North/Central/South/diaspora coverage **before G1**; if diaspora representation is not feasible, record why and how diaspora perspectives are still checked (e.g., written review by a diaspora reviewer).
- Request local forms/names, flower associations (including Central), bánh chưng/bánh tét nuance, leaf type/cut-face detail, lantern style, and wording “đĩa/tách trà” from reviewers.
- No reviewer may be counted for two roles unless verified; document conflicts.

## Timeline and lead time

- **1A:** product owner records/updates this plan and starts recruitment (lead time target ≥2 weeks before script/visual-brief review; allow ≥4 weeks for holiday schedule).
- **G1 (1A output):** this plan present with names/candidates, coverage, lead time, backup/fallback; availability alone is non-blocking at G1, but the plan is required.
- **1E / G4b:** named reviewers confirmed; comments addressed before script/visual-brief freeze.
- **Before 2C asset production:** `MAN-CULT-PRE-001` (cultural + folklorist) and ECE/child-safety pre-production approvals on script/visual brief.
- **Before release/G7b:** final `MAN-CULT-001`, `MAN-ECE-TET-001`, `MAN-SAFE-TET-001`, `MAN-VOICE-TET-001`, `MAN-PLAY-TET-001` sign-offs.

## Fallback if reviewers unavailable

- If a required reviewer cannot be confirmed by the gate, defer release of Góc Tết Nhỏ to the next Tết window or omit it from the release; never publish unreviewed cultural content.
- Do not substitute AI review for human cultural/folklorist sign-off.
- G5 Tết 2027 timing decision remains with the product owner.

## Open items to complete before G1

- Fill names/candidates and region-coverage mapping.
- Record backup reviewers and lead-time dates.
- Attach source-pack review assignment (`source-pack.md` claims TET-C1..C6).

## Changelog

- 2026-12-21 — v1 created per C3 review decisions; satisfies G1 reviewer-plan requirement (names/candidates still TBD pending owner recruitment).