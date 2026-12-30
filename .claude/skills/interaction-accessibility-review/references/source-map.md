# Interaction & Accessibility Review — Source Map

Evidence and source limits for findings. Project rules govern; external sources are supporting guidance.

## Project rules (authoritative)

| Topic | Source | Key lines/notes |
|---|---|---|
| Canonical interaction rules | `docs/design/interaction-design-rules.md` | §1 motorically simple/cognitively rich; §2 parity table + forbidden list (lines 24–40); §3 targets ≥2 cm/prefer 2.5–3 cm, spacing, tray close (43–49); §4 drag/snap/placement (51–56); §5 chains (58–74); §6 age bands (76–80); §8 checklist (93–103); §9 verification (104–109) |
| UX/accessibility principles | `docs/game-design.md` | "UX and accessibility principles" (lines 85–94): no-reading, tap-to-place, ≥2 cm, chains 4/8, calm mode/reduce motion/flashes ≤3/sec, contrast, color-not-only, captions, volume, parent gate, sessions |
| Pre-reader/no-reading/captions | `docs/content/content-bible.md` | Voice-over primary; captions every spoken line (81–83); S7 sensory/accessibility (93); no reading required (35) |
| Visual/audio accessibility | `docs/content/art-audio-direction.md` | Contrast/large icons/visual demonstration (16); target ≥2 cm, hit ≥ visual (23); color-blind/never color alone (24); reduce motion/no flashing >3/sec/no sudden zoom/shake (25); VO primary/captions/independent volume (39–40); accessibility list (47) |
| Harness test layers | `docs/testing/verification-harness.md` | S0b walking skeleton implemented (L0–L2 pilot, debug bridge, spec/content checks); L3 visual/perf/a11y and full interaction coverage remain planned; G3 approved 2026-12-28 |
| Parent gate / child safety | `docs/game-design.md`, `docs/compliance-baseline.md`, `CLAUDE.md` | Parent gate settings/purchases/external links/invites; no reading for child; keyboard/gamepad parent menus |

## External sources (supporting; see `docs/researchs/skills/interaction-accessibility-review/sources.md`)

| ID | Source | Use | Limitation |
|---|---|---|---|
| S-08 | W3C WCAG 2.2 Recommendation (12 Dec 2024) | Normative SC text: 2.5.8, 2.5.7, 2.5.1, 2.3.1/2.3.3, 1.2.2, 1.4.2, 2.2.2 | Web/UI standard; canvas game needs manual conformance testing; not a child-game standard. |
| S-09 | W3C Understanding 2.5.8 Target Size (Minimum) | 24×24 CSS px AA minimum + exceptions | Far below project ≥2 cm (~76 CSS px at 96 dpi); project rule wins. |
| S-10 | W3C Understanding 2.5.7 Dragging Movements | Non-dragging single-pointer alternative required at AA (new in 2.2) | Supports project tap-to-place; project forbids required drag more broadly. |
| S-11 | W3C Understanding 2.5.1 Pointer Gestures | Single-pointer alternative for multipoint/path gestures | Normative text in S-08. |
| S-12 | NN/g physical development guidance (Liu 2018) | ≥2 cm targets, allow tap+drag, avoid precise drag/two-handed/fast for ages 3–5 | Expert guidance, not a controlled trial. |
| S-13 | Hourcade et al. (2004, ACM ToCHI) | Preschool mouse pointing slower/less accurate; target size/distance matter | DOI verified via Crossref; mouse study, not touch. |
| S-14 | Anthony et al. (2013/2014, JPUC) | Young children's touch drag-and-drop difficulty; tap-centric alternatives | Mixed child sample; online 2013/print 2014. |
| S-15 | Nacher et al. (2015, IJHCS) | Ages 3–6 touch performance; younger children need larger/forgiving targets | Limited full-text verification in session; supporting. |
| S-16 | Yadav, Chakraborty, Meena, Yadav & Mittal (2021, HBET 3(5):1132–1140) | 30 children 4–10 on smartphones; ID–MT correlation not strong/significant (−.142 ≤ r ≤ .292); conclusion: smartphone interaction does not obey Fitts' law for 4–10-year-olds; 4–6-year-olds take almost twice as long for drag-and-drop vs tap; authors advise no required dragging for this age and larger/closer targets if drag is used | Wiley epdf/abs 403; conclusion verified from published-page screenshot + OpenAlex abstract (2026-12-21); full methods/tables not reviewed. **Do not repeat as fact that Fitts' law applies to young children**; project §7 corrected 2026-12-21 (v2). |
| S-17 | Hiniker et al. (2015, IDC) | Audio instructions, visual state changes, cartoon-hand demonstration help preschoolers learn gestures | Metadata/abstract summary; supports visual demonstration. |
| S-18 | Game Accessibility Guidelines | Large/well-spaced controls, captions, separate volume, no sound-only info, high contrast, color-not-only, adjustable speed, avoid flickering | Practitioner guidelines; project rules/WCAG win. |

## Source conflict rules

1. WCAG AA 24 CSS px vs project ≥2 cm → project child rule wins; WCAG is a floor.
2. Project §7 Fitts' law citation vs S-16 paper conclusion → project §7 was corrected 2026-12-21 (v2); do not assert Fitts' law holds for young children; keep target-size/tap-over-drag rule (supported independently and by S-16's practical implications).
3. Project reduce-motion requirement vs WCAG 2.3.3 AAA → project rule governs; use WCAG as supporting guidance.
4. Draft project docs vs external standards → current project docs win; report conflict to owner.

## Do not cite from memory

- No invented contrast ratios, FPS/load budgets, WCAG success criteria numbers, study results, or accessibility certifications.
- If a needed number/budget is absent from project docs, raise it as an open question or SHOULD finding.