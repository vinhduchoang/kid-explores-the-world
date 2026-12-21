---
id: RESEARCH-SKILL-INTERACTION-ACCESSIBILITY-REVIEW
title: "Research Dossier — interaction-accessibility-review"
skill: interaction-accessibility-review
status: research
researched_on: 2026-12-19
next_review: 2027-12-19
owner: project
---

# Research Dossier — `interaction-accessibility-review`

Advisory research for reviewing mouse/touch parity, motor access for ages 4–6, target sizes, tap-to-place fallback, forbidden gestures, transformation chains, WCAG 2.2, captions/reduce-motion, and parent gates. It does **not** certify WCAG conformance or replace ECE/accessibility/playtest review. Project documents (`docs/design/interaction-design-rules.md` etc.) win over this research and external guidance where stricter or conflicting.

## 1. Research questions

| ID | Question |
|---|---|
| RQ1 | What does child-computer-interaction evidence say about motor performance, target size, drag/tap, and gesture demands for ages 4–6? |
| RQ2 | Which WCAG 2.2 success criteria are relevant to a canvas-based web game, and where is WCAG a floor vs. insufficient for young children? |
| RQ3 | How do project interaction rules compare with external guidance, and what should the reviewer enforce? |
| RQ4 | What verification evidence is needed (mouse + touch E2E, target audit, visual/perf/a11y, playtest)? |
| RQ5 | What are the source conflicts or mischaracterizations to flag rather than repeat? |

## 2. Method and source hierarchy

1. **Project rules first:** `docs/design/interaction-design-rules.md`, `docs/game-design.md`, `docs/product-brief.md`, `docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, `docs/compliance-baseline.md`, `docs/testing/verification-harness.md`, `CLAUDE.md`.
2. **W3C normative/understanding docs:** WCAG 2.2 (Recommendation 12 Dec 2024) and WAI Understanding pages for 2.5.8, 2.5.7, 2.5.1.
3. **Peer-reviewed/child-computer-interaction sources:** Hourcade et al. 2004; Anthony et al. 2013/2014; Nacher et al. 2015; Hiniker et al. 2015; Yadav, Chakraborty, Meena, Yadav & Mittal 2021 (Wiley page 403; metadata/abstract via OpenAlex; conclusion checked from published page 1139 screenshot on 2026-12-21).
4. **Practitioner guidance:** NN/g physical development; Game Accessibility Guidelines.
5. **No memory-only claims:** external claims carry source IDs and access dates; where full text/abstract was inaccessible, limitations are recorded.

## 3. Findings

### F1 — Young children have limited precision and benefit from large targets, tap alternatives, and demonstrations

- **Fact:** NN/g describes ages 3–5 as having limited motor skills needing very simple touchscreen interactions; recommends at least **2 cm × 2 cm touch targets** for young children, allowing both tapping and dragging, avoiding precise dragging, two-handed coordination, and fast responses for under-5s [S-12].
- **Fact:** Hourcade et al. (2004, ACM ToCHI 11(4)) compared preschool children and adults on mouse pointing and found children slower/less accurate; target size/distance mattered [S-13, DOI verified via Crossref].
- **Fact:** Anthony et al. (2013 online/2014 print, *Personal and Ubiquitous Computing*) report young children's difficulty with drag-and-drop on touchscreens and discuss tap-centric design for educational contexts [S-14].
- **Fact:** Nacher et al. (2015, IJHCS) studied touch interaction in children aged 3–6 and its relationship to motor skills; younger children need larger/forgiving targets [S-15].
- **Fact:** Hiniker et al. (2015, IDC) studied prompting techniques for preschoolers learning gestures, including audio instructions, visual state changes, and a cartoon-hand demonstration [S-17].
- **Fact:** Yadav, Chakraborty, Meena, Yadav & Mittal (2021) studied 30 children aged 4–10 using smartphones on a 2D target-selection task. The paper's conclusion (published page 1139 screenshot checked 2026-12-21; OpenAlex abstract/metadata) reports no strong or statistically significant correlation between ID and MT (−.142 ≤ r ≤ .292), and states that the interaction of 4–10-year-old children with smartphones **does not obey Fitts' law**; 4–6-year-olds took almost twice as long for drag-and-drop as for tap, so apps for this age should not require dragging icons, and targets should be larger and/or distances shorter where drag is used [S-16]. (Wiley epdf/abs returns HTTP 403; conclusions verified from the published-page screenshot and OpenAlex abstract; full tables/methods not read.)
- **Inference:** Large targets, short travel, tap-to-place, ghost outlines, and visual demonstration are well-supported for 4–6. Fitts' law should not be asserted as validated for young children; the cited paper concludes the opposite for 4–10-year-olds on smartphones, while still recommending larger/closer targets when dragging. The design rule to reduce distance/target difficulty follows from child-motor evidence [S-12–S-15] and this paper's practical implications.
- **Project tension (resolved 2026-12-21):** `docs/design/interaction-design-rules.md` §7 previously cited Yadav & Chakraborty (2021) as "Fitts's law applies to child touch pointing." Corrected to v2 on 2026-12-21 to match the paper's conclusion; the project's ≥2 cm target rule remains unchanged and independently supported.
- **Limitation:** studies vary in age ranges, devices, tasks, and samples; child performance varies widely.

### F2 — WCAG 2.2 provides a necessary floor, but is not a complete child-UX or game-accessibility standard

- **Fact:** WCAG 2.2 (W3C Recommendation, 12 Dec 2024) includes Target Size (Minimum) 2.5.8 at Level AA: pointer targets at least **24×24 CSS px** with five exceptions; Dragging Movements 2.5.7 at AA: functionality using dragging can be achieved by a single pointer without dragging unless dragging is essential; Pointer Gestures 2.5.1 requires a single-pointer alternative for multipoint/path-based gestures; Captions (Prerecorded) 1.2.2; Audio Control 1.4.2; Pause, Stop, Hide 2.2.2; Three Flashes or Below Threshold 2.3.1; Animation from Interactions 2.3.3 (AAA) [S-08, S-09, S-10, S-11].
- **Inference:** WCAG's 24 CSS px minimum is far below the project's ≥2 cm (~76 CSS px at 96 dpi) requirement for 4–6; the project rule is stricter and governs. 2.5.7 supports the project's mandatory tap-to-place fallback. WCAG alone does not ensure a 4-year-old can complete a game on a canvas; child-motor research and playtest are also required.
- **Limitation:** WCAG conformance of a canvas/Godot game needs manual testing and platform-specific evidence; this skill does not certify conformance. Some criteria apply to page/UI, not game content; assess applicability and say N/A with reasons.

### F3 — Project interaction rules: single-pointer parity, tap-to-place, target size, forbidden gestures, transformation chains

- **Fact:** `docs/design/interaction-design-rules.md` requires every core action to be completable with one tap/click or single-finger touch; tap-to-place mandatory fallback everywhere drag exists; drag optional with ghost outlines/snap/return-to-origin; targets ≥2 cm × 2 cm (prefer 2.5–3 cm), hit area ≥ visual, spacing ~1 cm/half target; forbidden: double-click, right-click, hover-only info, long-press, pinch/zoom, multi-touch, precision rotation, pressure, moving targets, timed reactions, tiny icons, drag across long distances, requiring drag where tap works; no finger occlusion [S-01].
- **Fact:** Project requires transformation chains (observe/choose → prepare → transform → arrange → present) with one clear verb per step, visible state change, reset/undo, safe failure; 4–5 steps max for 4–5, 8 portions stretch for 6–7; richness comes from choices/detail/cause-effect/voice/story/parent prompts, not motor difficulty [S-01, S-02].
- **Fact:** Project accessibility requirements include voice-over for instructions, captions for all speech, no reading requirement, reduce motion/flashes (≤3/sec), high contrast, color not the only channel, independent volume, pause/reset, parent gate for settings, keyboard/gamepad for parent menus [S-02, S-03, S-05, S-06].
- **Inference:** A spec that copies only part of the rules can silently omit a forbidden input or drag affordance; reviewer should link to the canonical rules and check the feature-specific delta rather than trusting a summary list.
- **Limitation:** project interaction rules are draft v1; project docs still govern until changed.

### F4 — Verification needs both input paths and concrete accessibility evidence

- **Fact:** Project interaction rules §9 require at least one **mouse E2E** and one **touch E2E** path (or a documented pointer-equivalence test) for the full core flow; automated target-size/hit-area audit; no hover-only required controls; tap-to-place fallback; drag optional path; human checks with a 4-year-old; any exception requires ADR/spec note and human UX/ECE approval [S-01].
- **Fact:** Project verification harness defines L2 E2E (Godot web export + Playwright, debug-only test bridge), L3 visual/perf/a11y checks, and L4 human gates; harness not yet implemented [S-07].
- **Inference:** An AC saying "mouse or touch" can be satisfied by a single path and lose parity; target-size audit needs viewport/DPI method; "no reading" needs ECE/playtest, not an automated assertion; captions/reduce-motion/flashing need visual/manual evidence.
- **Recommendation:** require test IDs/methods for mouse full flow, touch full flow, tap-to-place baseline, optional drag, targets/hit-area/spacing audit, captions, reduce-motion/flashing, contrast/color-not-only, parent gate, and playtest.
- **Limitation:** no harness/tests exist yet; planned tests are not evidence.

### F5 — Accessibility beyond motor: captions, audio control, motion, flashing, color, contrast

- **Fact:** WCAG criteria 1.2.2 (captions prerecorded), 1.4.2 (audio control), 2.2.2 (pause/stop/hide), 2.3.1 (≤3 flashes/sec), 2.3.3 (AAA animation from interactions), plus contrast/color-only guidance are relevant [S-08, S-09, S-18].
- **Fact:** Game Accessibility Guidelines basic tier recommends large/well-spaced controls, no essential info by sound alone, subtitles/captions, separate volume/mute, high contrast, not color-alone, simple controls/alternatives, adjustable speed, and avoiding flickering images [S-18].
- **Recommendation:** check captions for every spoken line, audio controls independent of system volume, reduce-motion option for non-essential animation, no >3 flashes/sec, color not sole channel, visible pause/exit, and parent gate for protected settings. Route deeper auditory/visual accessibility to specialist review if needed.
- **Limitation:** GAG is practitioner guidance; project rules/WCAG normative requirements govern where applicable.

## 4. Conflicts and source tensions

| ID | Tension | Resolution in skill |
|---|---|---|
| C1 | WCAG 2.2 AA target size 24×24 CSS px [S-08, S-09] vs project ≥2 cm (~76 CSS px at 96 dpi) for 4–6 [S-01]. | Project rule is stricter and wins; WCAG is a floor. Flag specs using 24 px as the child threshold. |
| C2 | Project §7 previously cited Yadav & Chakraborty 2021 as validating Fitts' law for child touch; the paper's conclusion states children 4–10 do not obey Fitts' law for smartphone interaction (−.142 ≤ r ≤ .292) and that 4–6-year-olds take almost twice as long for drag-and-drop vs tap [S-16]. | Do not repeat the claim as fact. Project §7 corrected 2026-12-21 (v2) to match the paper conclusion; keep the design rule (large targets/short travel, tap-to-place, avoid required drag for 4–6) supported by S-12–S-16. |
| C3 | Hourcade et al. 2004 DOI: project uses `10.1145/1035575.1035577`; Crossref confirms that DOI is the correct paper (an earlier web-search summary suggested `...5576`, which is a different paper). | No error to report; keep project citation. Verified 2026-12-19. |
| C4 | WCAG 2.3.3 Animation from Interactions is Level AAA; project reduce-motion requirement applies broadly. | Project requirement is stricter; use WCAG 2.3.3 as supporting guidance, not as the sole basis. |
| C5 | Project interaction rules §7 cites Anthony et al. 2013; print issue is 2014 (online 2013). | Acceptable citation; note year nuance only if precision matters. |
| C6 | Project docs/draft harness vs WCAG conformance. | Project docs win for product rule; skill does not certify WCAG; record manual/automated evidence gaps. |

## 5. Implications for `interaction-accessibility-review`

**MUST checks**

1. Every core action completable with mouse click and single-finger touch; tap-to-place fallback everywhere drag exists; drag optional.
2. No forbidden gestures: double-click, right-click, hover-only info, long-press, pinch, multi-touch, precision rotation, pressure, moving targets, timed reactions, tiny icons, long drag, finger occlusion; no timed precision.
3. Targets ≥2 cm × 2 cm (prefer 2.5–3 cm for primary), hit area ≥ visual, generous spacing, tray near drop, consistent positions.
4. Drag support: ghost outline/preview, large handle, magnetic snap, forgiving overlap, return-to-origin + hint, cancel/undo/reset; forgiving multi-piece plate zone.
5. Transformation chain/one verb per step; 4–5 steps for 4–5; 8 portions stretch for 6–7; no one-tap shortcut where chain expected; richness not motor difficulty.
6. Accessibility: voice-over instructions, captions for all speech, no reading requirement, reduce motion/flashes (≤3/sec), high contrast, color not sole channel, independent volume, pause/reset, keyboard/gamepad for parent menus, parent gate for protected settings.
7. WCAG 2.2 relevance check (2.5.7/2.5.8/2.5.1/2.3.1/1.2.2/1.4.2/2.2.2 etc.) as floor; project stricter rule wins; no conformance claim.
8. Verification: mouse E2E + touch E2E full core flow; target-size/hit-area audit; forbidden gesture/hover check; tap-to-place/drag paths; visual/caption/reduce-motion/flash evidence; offline/save; low-end device; child playtest 4yo; required test IDs/methods.
9. Findings cite exact lines/rules and impact for 4–6; no invented standards/budgets; advisory/ECE/UX gate limits stated.

**SHOULD checks**

- Parent gate boundary for accessibility toggles vs protected settings; child can pause/exit; no required reading of parent notes.
- Low-end viewport/small-screen layout; no occlusion; no "hover to discover" affordance.
- Any exception has an ADR/spec note and human UX/ECE approval (project rule §9).
- Check citations/source characterization when spec relies on Fitts/child-UX research.

**MAY checks**

- Suggest an alternative interaction (tap-to-place, guided cut line, larger hit area, closer tray) or a test method/viewport.
- Propose splitting a compound accessibility AC into testable checks.

## 6. Human gates and non-automatable judgments

- ECE/UX accessibility reviewer and child/parent playtest (4-year-old no-reading/no-frustration) sign human gates.
- Child-safety reviewer for parent gate/privacy; legal for public launch/online.
- This skill cannot certify WCAG conformance, sign UX/ECE gates, or approve specs; an agent that drafted/changed the spec/test must not approve it.

## 7. Limitations

- Child-motor studies are not specific to this game/Vietnamese context; playtest with target children is required.
- WCAG conformance for a Godot canvas/PWA cannot be asserted from document review; manual/automated browser evidence is needed.
- Some sources are paywalled/403 (Yadav et al. 2021 Wiley epdf/abs; ACM/IEEE pages); S-16 conclusion was verified from a published-page screenshot (p.1139) plus OpenAlex metadata/abstract on 2026-12-21, but full methods/tables were not reviewed. Limitations recorded in `sources.md`.
- Research snapshot 2026-12-19, updated 2026-12-21 (Yadav et al. conclusion + project §7 correction); re-review by 2027-12-19 or when WCAG/project rules change.

## 8. References

See `sources.md` for URLs, access dates, source types, supported claims, confidence, and limitations.