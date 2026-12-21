---
id: FEAT-004-ASSETS
title: "Góc Tết Nhỏ — Asset & License Manifest"
status: approved
version: 6
owner: art
feature: FEAT-004
reviewers: [cultural, folklorist, ece, child-safety]
last_updated: 2026-12-21
---

# FEAT-004 Asset & License Manifest — Góc Tết Nhỏ

> Placeholders are **CC0/free first, upgrade later** (MVP $0 cash). No asset production before cultural/folklorist/ECE/child-safety approval of script + visual brief (`MAN-CULT-PRE-001`). All entries require source/license/author/credit and license-ledger update; release validator `LINT-ASSET-TET-001` fails on TBD/missing entries.

## Visual brief

- Warm festival table/corner; readable, rounded, friendly storybook/paper-cut/vector direction; target viewports TBD pending S2/1E profiles.
- **hoa đào** (pink peach blossom) and **hoa mai** (yellow apricot blossom): clearly distinguishable branches, equal visual quality/desirability.
- **Table + two chairs** with simple ghost outlines for tap-to-place (4-year-old usable).
- **Tea tray:** teapot, two cups, small plates/tray; simple, friendly, no hot-water/steam hazard depiction.
- **Bánh chưng** (square green-leaf cake) and **bánh tét** (cylindrical leaf-wrapped cake); both equally appealing, clearly distinguishable, regional-neutral presentation.
- **Cake cut-face detail (pending cultural/folklorist confirmation):** cut-face layers/fillings (leaf wrapper/edge, white sticky rice, pork, yellow mung-bean), pork depiction, leaf type (lá dong vs lá chuối), and any regional variants are **all reviewer-confirmation questions**; keep schematic/generic until signed, do not present as already confirmed or universalize one filling/leaf, show cooked food layers only (no raw meat/blood/gore, no realistic blade), keep both cake choices equal.
- **Pretend cutting:** toy/wooden/plastic knife with **large tap-only guided cut lines** (one tap on a large highlighted line = one guided cut; no pull-string, no tracing, no realistic sharp blade, no butchering/knife realism); slices appear as **4 friendly portions (MVP only; 8 portions post-MVP)**; plate with 4 ghost slots + auto-arrange/simplify fallback.
- **Friendly guide in Tết scene:** warm lantern/festival styling; **no pumpkin/ghost/witch/Halloween motifs**.
- Friendly lantern, flowers, warm light; no firecrackers/fire, alcohol, gambling/lì xì luck tray, ancestor altars/sacred ritual reenactment, scary/spooky imagery, or “Chinese New Year” symbols/words.

## Asset list (draft)

| Asset ID | Description | Format/size | Source/license | Author/credit | Modified | Status |
|---|---|---|---|---|---|---|
| TET-BG-001 | Festival corner background | PNG/WebP; target viewport TBD | TBD (CC0/free placeholder) | TBD | TBD | Planned |
| TET-OBJ-001 | Vase | PNG/WebP sprite | TBD | TBD | TBD | Planned |
| TET-OBJ-002 | Hoa đào branch | PNG/WebP sprite; 2 states (idle/placed) | TBD | TBD | TBD | Planned |
| TET-OBJ-003 | Hoa mai branch | PNG/WebP sprite; 2 states | TBD | TBD | TBD | Planned |
| TET-OBJ-004 | Table | PNG/WebP sprite + ghost outline | TBD | TBD | TBD | Planned |
| TET-OBJ-005 | Chair ×2 | PNG/WebP sprite + ghost outline | TBD | TBD | TBD | Planned |
| TET-OBJ-006 | Teapot | PNG/WebP sprite | TBD | TBD | TBD | Planned |
| TET-OBJ-007 | Tea cup ×2 | PNG/WebP sprite | TBD | TBD | TBD | Planned |
| TET-OBJ-008 | Small plate / tray | PNG/WebP sprite | TBD | TBD | TBD | Planned |
| TET-OBJ-009 | Bánh chưng (whole + 4 sliced pieces + cut-face detail) | PNG/WebP sprites | TBD | TBD | TBD | Planned |
| TET-OBJ-010 | Bánh tét (whole + 4 sliced pieces + cut-face detail) | PNG/WebP sprites | TBD | TBD | TBD | Planned |
| TET-OBJ-011 | Toy/wooden/plastic cutting knife (tap-only guided lines; no pull-string) | PNG/WebP sprite/animation | TBD | TBD | TBD | Planned |
| TET-OBJ-012 | Plate with 4 cake slices + ghost slots | PNG/WebP sprite | TBD | TBD | TBD | Planned |
| TET-OBJ-013 | Lantern | PNG/WebP sprite | TBD | TBD | TBD | Planned |
| TET-OBJ-014 | Friendly guide (Tết lantern/festival styling; no Halloween motifs) | PNG/WebP sprite/animation | TBD | TBD | TBD | Planned |
| TET-UI-001 | Góc Tết Nhỏ map entry icon | PNG/SVG/WebP | TBD | TBD | TBD | Planned |
| TET-UI-002 | Ghost outline / hint pulse assets | PNG/SVG | TBD | TBD | TBD | Planned |
| TET-UI-003 | Hint icon + parent question card | PNG/SVG | TBD | TBD | TBD | Planned |
| TET-FX-001 | Warm completion celebration (reduce-motion static alternative) | PNG/WebP/animation | TBD | TBD | TBD | Planned |
| TET-VO-001..013 | Voice-over lines | Audio (pre-generated TTS free tier/adult volunteer); manifest in `narrative.md` | TBD | TBD | TBD | Pending review |

## Asset rules

- Prefer CC0; CC-BY needs exact credit/license; OFL fonts include license text; no NC/ND/SA without approval; no unlicensed AI assets.
- Record every asset in this manifest + project license ledger (`CREDITS`); `LINT-ASSET-TET-001` fails release on TBD/missing source/license/author/credit.
- **Voice rules:** adult voices only (no child voices); written license/release + credit for volunteer recordings; TTS terms/attribution recorded; no runtime TTS/network.
- Visual/voice changes require re-review by cultural/folklorist/ECE/child-safety reviewers; pronunciation review uses `MAN-VOICE-TET-001`.
- No asset production until script/visual brief pre-production approval (`MAN-CULT-PRE-001` + ECE/child-safety) tracked in roadmap 2C/G7b.
- **Cutting safety:** no realistic sharp knives/blades; toy/wooden/plastic knife with tap-only guided lines; no pull-string; no blood/butchering; no real-food cutting instructions for children.

## Open questions

- Confirm exact symbol set with cultural reviewers (lantern style; bánh chưng/bánh tét shapes/leaves and cut-face layers; plate/tray style).
- Confirm whether hoa đào/hoa mai and bánh chưng/bánh tét need region-neutral framing for diaspora; confirm Central flower associations.
- Confirm cutting visual (tap-only guided lines + toy knife, 4 portions MVP) with ECE/child-safety; 8 portions is post-MVP.
- Confirm named viewport profiles and 4-slot layout/spacing before 2C.
- Confirm placeholder sourcing vs small custom art budget (within $0 MVP unless approved).

## Changelog

- 2026-12-19 — v1 draft asset manifest/visual brief created; assets pending reviewer approval and sourcing.
- 2026-12-19 — v2: expanded assets for five interactions (table/chairs, tea tray, bánh chưng/bánh tét, toy cutting tool, plates/slices, ghost outlines); added pretend-cutting safety rules; v3: 4 baseline/8 stretch portions, guided cut lines/ghost plate slots, mouse/touch parity.
- 2026-12-21 — v4: C3 review fixes — 4 portions MVP only (8 post-MVP), tap-only toy-knife cutting (no pull-string), cut-face detail brief, Tết friendly-guide styling (no Halloween motifs), added guide/hint/celebration assets, VO 001..013, adult-voice/license rules and `LINT-ASSET-TET-001`.
- 2026-12-21 — v5: pre-signoff review fixes — cut-face layers/fillings/pork/leaf/regional variants marked pending cultural/folklorist confirmation; schematic until signed; cooked layers only, no raw/blood/gore/blade.
- 2026-12-21 — Approved at G1 by product owner Vinh Hoang (G1 gate record: `docs/gate-records/G1.md`).
