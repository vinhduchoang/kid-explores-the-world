---
id: SOURCES-SKILL-INTERACTION-ACCESSIBILITY-REVIEW
title: "Source Register — interaction-accessibility-review"
skill: interaction-accessibility-review
status: research
accessed: 2026-12-19
owner: project
---

# Source Register — `interaction-accessibility-review`

All URLs accessed **2026-12-19** unless stated. Project rules win over external guidance where stricter.

| ID | Source | Type / authority | URL | Supports | Confidence | Applicability / limitations |
|---|---|---|---|---|---|---|
| S-01 | `docs/design/interaction-design-rules.md` (v1, draft) | Project interaction rules | Repository path | Parity, tap-to-place, targets ≥2 cm, forbidden gestures, chains, hints, verification §9 | High for project rule | Draft; applies to every scene; §7 citation characterization caveat (C2). |
| S-02 | `docs/game-design.md` (v6, draft) | Project design spec | Repository path | UX/accessibility principles, age bands, hints, parent gate, Tết cut rules, sessions | High for project rule | Draft. |
| S-03 | `docs/product-brief.md` (v6, draft) | Project brief | Repository path | Pre-reader, mouse/touch parity, target size, success criteria, no reading | High for project rule | Draft. |
| S-04 | `docs/content/content-bible.md` (v5, draft) | Project content rules | Repository path | Voice/captions, S7 accessibility, pre-reader language, parent prompts | High for project rule | Draft. |
| S-05 | `docs/content/art-audio-direction.md` (v4, draft) | Project art/audio rules | Repository path | Targets ≥2 cm visual/hit area, color-blind/not color-only, reduce motion, audio/captions, no >3 flashes/sec | High for project rule | Draft. |
| S-06 | `docs/compliance-baseline.md` + `CLAUDE.md` | Project baseline/instructions | Repository paths | Parent gate for settings/external links/purchases, no PII, child-safety/accessibility gates | High | Current versions. |
| S-07 | `docs/testing/verification-harness.md` (v1, draft) | Project target contract | Repository path | L2 E2E mouse/touch via Godot web + Playwright; L3 visual/perf/a11y; planned not implemented | High for target | Harness not implemented; planned tests are not evidence. |
| S-08 | W3C, *Web Content Accessibility Guidelines (WCAG) 2.2* (Recommendation, 12 Dec 2024) | Primary normative standard | https://www.w3.org/TR/WCAG22/ | 1.2.2, 1.4.2, 2.2.2, 2.3.1, 2.3.3, 2.5.1, 2.5.7, 2.5.8 | High | Accessed/checked. Floor, not a child-game standard; canvas conformance needs evidence. |
| S-09 | W3C WAI, *Understanding SC 2.5.8: Target Size (Minimum)* | Primary guidance | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | 24×24 CSS px minimum at AA; five exceptions | High | Accessed/read; project 2 cm rule stricter. |
| S-10 | W3C WAI, *Understanding SC 2.5.7: Dragging Movements* | Primary guidance | https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html | Single-pointer non-dragging alternative required (AA, new in 2.2); examples | High | Accessed/read; supports project tap-to-place; project forbids required drag more broadly. |
| S-11 | W3C WAI, *Understanding SC 2.5.1: Pointer Gestures* | Primary guidance | https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html | Multipoint/path gestures need single-pointer alternative unless essential | High | Search-result summary; normative text in S-08. |
| S-12 | Nielsen Norman Group, *Design for Kids Based on Their Stage of Physical Development* (F. Liu, 2018) | Practitioner UX guidance | https://www.nngroup.com/articles/children-ux-physical-development/ | Ages 3–5 limited motor skills; ≥2 cm targets; allow tap+drag; avoid precise drag/two-handed/fast responses | Medium–High | Accessed/read; expert guidance, not a controlled trial. |
| S-13 | Hourcade, Bederson, Druin & Guimbretière (2004), *Differences in pointing task performance between preschool children and adults using mice*, ACM ToCHI 11(4) | Peer-reviewed | https://dl.acm.org/doi/pdf/10.1145/1035575.1035577 | Preschool children slower/less accurate with mouse pointing; target size/distance matter | High | DOI verified with Crossref (2026-12-19); abstract/full text via search/citation; project URL correct. |
| S-14 | Anthony et al. (2013 online/2014 print), *Designing smarter touch-based interfaces for educational contexts*, Personal and Ubiquitous Computing 18(6) | Peer-reviewed | https://lisa-anthony.com/wp-content/uploads/2013/04/anthony-et-al-jpuc2013.pdf · https://dl.acm.org/doi/10.1007/s00779-013-0749-9 | Children's touch/drag-and-drop difficulties; tap-centric design; gesture corpus | High | PDF/DOI available; year differs online vs print; not a 4–6-only sample. |
| S-15 | Nacher et al. (2015), *Touch interaction for children aged 3 to 6 years: Experimental findings and relationship to motor skills*, IJHCS | Peer-reviewed | https://mintviz.usv.ro/publications/ijhcs2015.pdf | Touch performance for 3–6; younger children need larger/forgiving targets; relation to motor skills | High | PDF link via project research; full text not read in this session beyond metadata/search summary; treat as supporting. |
| S-16 | Yadav, Chakraborty et al. (2021), *Children's interaction with touchscreen devices: Performance and validity of Fitts' law*, Human Behavior and Emerging Technologies | Peer-reviewed | https://onlinelibrary.wiley.com/doi/abs/10.1002/hbe2.305 | Study of children 4–10 target acquisition; search-index summary reports they did not obey Fitts' law | Medium | Wiley page returned HTTP 403; Crossref confirms title/authors but no abstract; search-index summary only. Flag project §7 characterization for verification. |
| S-17 | Hiniker et al. (2015), *Touchscreen Prompts for Preschoolers*, IDC '15 | Peer-reviewed conference paper | https://dl.acm.org/doi/pdf/10.1145/2771839.2771851 | Prompting techniques for preschoolers (audio instructions, visual state changes, cartoon-hand demonstration) | High | Search metadata/abstract summary; PDF link from project research; not read full. Supports visual demonstration. |
| S-18 | Game Accessibility Guidelines, *Full list / Basic* | Practitioner guidelines | https://gameaccessibilityguidelines.com/basic/ · https://gameaccessibilityguidelines.com/full-list/ | Large/well-spaced controls, captions, separate volume, no sound-only info, high contrast, color-not-only, adjustable speed, avoid flickering | Medium–High | Accessed/read basic page; guidelines, not a standard; project rules/WCAG win. |

## Source-handling notes

- **External vs project conflict:** WCAG 24 px floor vs project 2 cm; project stricter rule wins. WCAG 2.5.7 supports tap-to-place.
- **Unverified/caution sources:** S-16 (full abstract 403; search-index summary conflicts with project §7 wording) is flagged for verification/correction, not used to weaken the target-size rule.
- **No fabricated citations:** DOI of Hourcade 2004 verified via Crossref; corrected earlier web-search confusion (the other DOI is a different paper).
- **Access dates:** 2026-12-19. Next review 2027-12-19 or when WCAG/project rules change.