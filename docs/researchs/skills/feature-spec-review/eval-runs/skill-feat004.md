## Feature Spec Review — FEAT-004 Góc Tết Nhỏ (Small Culture Corner — Tết)

**Verdict:** needs changes
**Scope:** New-draft pre-approval review of `docs/specs/features/FEAT-004-tet-culture-corner/` — `spec.md` (status: draft, v4, last_updated 2026-12-19), `content.md` (draft, v4), `narrative.md` (draft, v3), `assets.md` (draft, v3), `privacy-safety.md` (draft, v2).
**Inputs read:** `CLAUDE.md`; `docs/way-of-working.md` (approved v1); `docs/templates/feature-spec.md`; `docs/specs/index.md` (draft v7); `docs/design/interaction-design-rules.md` (draft v1); `docs/compliance-baseline.md` (draft v3); `docs/content/content-bible.md` (draft v5); `docs/content/art-audio-direction.md` (draft v4); `docs/testing/verification-harness.md` (draft v1); `docs/product-brief.md` (draft v6); `docs/game-design.md` (draft v6); `docs/roadmap.md` (approved v6); `docs/architecture/overview.md` (draft v4); `docs/glossary.md` (draft v5); `docs/specs/features/FEAT-001-sink-and-float/{spec.md,content.md}` (convention only); `.claude/agents/README.md`. No `ux.md`, `design.md`, `verification.md`, or `changelog.md` exists in the FEAT-004 folder (considered trigger-based; see open questions). No target input was missing/unreadable.
**Findings:** High: 0 · Medium: 9 · Low: 2

### High
None.

### Medium
- **[FS-M-01]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:40,58,107,117-118,124`; `narrative.md:23,41`; `assets.md:39-40` — **Issue:** The 4-vs-8 portion branch is not defined as observable behavior. FR-003/AC-003 say "4 portions (baseline) or 8 portions (stretch 6–7)" but give no trigger (age-band profile, setting, or child choice) or MVP requirement; `TET-VO-006` hardcodes "cắt bánh thành 4 phần nhỏ bằng dao đồ chơi" for both bands, and assets list only generic "whole + sliced pieces".
  - **Rule/source:** `docs/design/interaction-design-rules.md:21,78-79` (4/8 portion chain; 6–7 may add 8); `docs/content/content-bible.md:66`; `docs/way-of-working.md:123` (observable, verifiable MUST).
  - **Why it matters:** If the 8-portion 6–7 path is enabled, the spoken line/caption contradicts what the child sees; E2E-TET-003 cannot deterministically enter or verify the branch; 8-portion sprite/ghost-slot assets may be missing; "stretch" blurs MVP scope.
  - **Suggested fix:** Decide whether 8 portions is MVP-required for 6–7 or optional/deferred; define the trigger in spec/UX (or record 4-only for MVP); add separate `TET-VO-006` 4/8 variants and asset entries; split AC-003 branches or mark the 8-portion branch conditional with an explicit AC.
  - **Confidence:** high (ambiguity/mismatch); medium (intended scope).

- **[FS-M-02]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:40,58,88,107,117`; `content.md:45,89` — **Issue:** The pretend-cutting interaction has no observable step model. "Large guided cut lines" + "tap-to-slice/drag optional" + "slicing taps cannot skip required steps" are specified, but the number of cut lines/taps for 4 or 8 portions, the difference between bánh chưng (square) and bánh tét (cylinder), and whether one tap completes one cut are undefined.
  - **Rule/source:** `docs/design/interaction-design-rules.md:33` (guided, forgiving cutting; never free-precision), `:21-22` (one clear verb; transformation chain), `:106-109` (E2E path); `docs/way-of-working.md:123`; rubric FS-B3/C4.
  - **Why it matters:** An implementer could collapse the chain to one tap or require many precision cuts (motor load for 4-year-olds); E2E-TET-003 and ECE motor review cannot be reproduced; "cannot skip required steps" is untestable.
  - **Suggested fix:** Specify cut count and guide shape per cake/portion target; one tap on a highlighted guide (or drag along it) completes one cut; state forgiving hit area/animation; add explicit E2E-TET-003 steps and ECE validation; reflect cut-line/toy-tool assets.
  - **Confidence:** high.

- **[FS-M-03]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:81,64,109`; `privacy-safety.md:20` — **Issue:** Parent-gate boundary is undefined. Pause exposes "audio/captions toggles, parent prompt" and privacy-safety says "parent toggle/preferences local", while NFR-002 only says "parent gate if any settings link is added"; no AC/E2E says whether these controls are child-accessible or parent-gated.
  - **Rule/source:** `docs/compliance-baseline.md:19` ("Parental gate for settings/purchases/external links/invites"); `docs/game-design.md:94`; `docs/design/interaction-design-rules.md:35` ("Parent settings … Parent gate; not required for child play").
  - **Why it matters:** A child could reach settings without a gate (compliance ambiguity) or needed accessibility controls could be gated; testers cannot tell whether E2E must pass a parent gate.
  - **Suggested fix:** Classify controls in spec/UX: child-facing accessibility (pause/resume, audio/captions) vs. parent-gated preferences/settings; state explicitly whether FEAT-004 adds settings/external-link entries; add an AC/E2E step or a recorded N/A rationale; align `privacy-safety.md`.
  - **Confidence:** medium.

- **[FS-M-04]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:59,88-89,110` — **Issue:** FR-004/AC-006 require restoring "from a deterministic checkpoint", but no checkpoint content or save timing is defined (step index, flower/cake choice, placed items, portion/cut state, hint tier, accessibility toggles, mid-cut state).
  - **Rule/source:** `docs/way-of-working.md:144,154` (explicit data contracts/edge cases; AI must not infer unstated behavior); `docs/testing/verification-harness.md:28` (L1 save/load); rubric §D.
  - **Why it matters:** IT-CULT-001 has no expected state to assert; resume behavior may silently replay, lose choices, or restore mid-cut badly; implementers would invent hidden behavior.
  - **Suggested fix:** Define checkpoint fields and save triggers (e.g., after each completed interaction and choice change; mid-cut resumes/restarts at a stated boundary); enumerate expected restore states in AC-006/IT-CULT-001; link shared save/state contract if one exists.
  - **Confidence:** high.

- **[FS-M-05]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:42,79,83,87-89,91,105-111` — **Issue:** Several mandated UX/edge behaviors have no AC or verification target: tap-to-start audio unlock (line 79); invalid drop/misplaced item returns + hints (line 91); rapid repeated taps/drag cancel (line 88); changing flower/cake choice without penalty (line 87); pause during audio/animation (line 88); missing audio → captions fallback (lines 83, 89); storage unavailable → temporary-session notice (line 83); locale switch mid-session keeps state (line 89); 3-tier hint escalation pulse → demonstration → parent question (line 42).
  - **Rule/source:** `docs/way-of-working.md:144` (every AC↔test; every test↔AC); `docs/design/interaction-design-rules.md:53-56,106-109` (invalid drop returns to origin; required automated/human checks); rubric §D.
  - **Why it matters:** These claims are in the spec but E2E-TET-001..005 / IT-CULT-001 are not scoped to verify them, risking false green; wrong drops, rapid taps, pause, or storage failure can frustrate a 4-year-old or dead-end play.
  - **Suggested fix:** State expected outcomes and map them to new AC-008/009 or extend E2E-TET-001/004/005 and IT-CULT-001 with named scenarios in the matrix/index; cover caption fallback, return-to-origin/hint tier, pause-during-audio resume, storage-unavailable notice, and locale switch.
  - **Confidence:** high.

- **[FS-M-06]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:109` — **Issue:** AC-005 is a compound AC bundling mouse/touch parity, captions/reduce-motion/icon-led play, forbidden gestures, caption completeness, no reading, ≥2 cm targets, color-not-only, and small-screen layout; it gives no viewport profiles or measurement method, omits tap-to-place fallback/drag-optional outcomes and l10n key/no-hard-coded-string outcomes, and leaves "no reading required" to automated tests.
  - **Rule/source:** `docs/design/interaction-design-rules.md:45,47` (≥2 cm × 2 cm ≈76 CSS px at 96 dpi; verify on device; spacing); `:106-109` (mouse E2E + touch E2E; target-size/hit-area audit; tap-to-place fallback; drag optional); `docs/content/art-audio-direction.md:22,25` (test desktop/tablet/mobile; ≤3 flashes/sec); rubric FS-C1/C5.
  - **Why it matters:** One pass/fail row hides which independent MUST fails; "usable on target small screens" and "≥2 cm equivalent" cannot be reproduced without device/viewport/DPI and method; LINT-L10N-TET-001 appears mapped but its outcome is unstated; no-reading is not E2E-verifiable.
  - **Suggested fix:** Split AC-005 into atomic ACs: E2E-TET-005 (mouse full flow + touch full flow + tap-to-place fallback + optional drag), VIS-TET-001 (named viewports, target-size/hit-area audit, contrast, color-not-only, flash limit, caption/reduce-motion layout), LINT-L10N-TET-001 (vi/en-ready keys, no hard-coded strings, caption manifest), and MAN-ECE-TET-001/MAN-PLAY-TET-001 (no reading, 4-year-old completion); state viewport/DPI/measurement method.
  - **Confidence:** high.

- **[FS-M-07]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:61-65,11,103-111` — **Issue:** No performance/load NFR or `PERF-*` verification exists for a web/PWA scene with sprites, animations, and voice-over, unlike FEAT-001's NFR-001/PERF-SINK-001 convention.
  - **Rule/source:** `docs/testing/verification-harness.md:30,41` (L3 perf/a11y; load/FPS/RAM/bundle budgets); `docs/roadmap.md:41` (1D S2 feasibility/budgets); `docs/product-brief.md:68`; rubric FS-B8.
  - **Why it matters:** Low-end web/tablet load, FPS, RAM, or bundle regressions could ship unmeasured; the performance gate has no evidence or documented N/A.
  - **Suggested fix:** Add a performance NFR deferring to Phase 1D/S2 budgets (metric, threshold, device/browser profile, measurement method, owner/gate) and a `PERF-TET-001` mapped to an AC/index when budgets exist; or record an owner-approved N/A with reason.
  - **Confidence:** medium.

- **[FS-M-08]** `docs/specs/features/FEAT-004-tet-culture-corner/content.md:26-36` — **Issue:** The cultural claim ledger has no source URLs, access dates, primary/secondary flags, or licenses (all rows "pending"); `content.md:28` itself says the source pack is required 1A/1E and "No claim approved without it."
  - **Rule/source:** `docs/content/content-bible.md:72,99-105` (source pack + claim ledger + review workflow); `docs/roadmap.md:38` (G1 approves FEAT-004 spec/content); `CLAUDE.md` hard rules 2–3.
  - **Why it matters:** Culture/folklorist review and G1 content approval cannot be evidenced without sources; regional flower/cake and Tết wording are unverified; misrepresentation/stereotype risk and a blocked G1.
  - **Suggested fix:** Complete the source pack per claim (URL, access date, primary/secondary, license, reviewer note) before approval; keep draft until supplied; link the source pack from `content.md` and the index.
  - **Confidence:** high.

- **[FS-M-09]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:111,95,124`; `privacy-safety.md:30` — **Issue:** Manual gates lack pass/fail criteria and evidence format. AC-007 bundles MAN-CULT-001/MAN-ECE-TET-001/MAN-SAFE-TET-001/MAN-PLAY-TET-001 with "comprehension/fun/difficulty are validated"; `privacy-safety.md:30` says "5–8 children per band + parents", `spec.md:124` says "5–10 families", and `docs/roadmap.md:42,67` says "5–10 family playtest"; pre-production script/visual-brief approval vs. release sign-off is not separated in evidence.
  - **Rule/source:** `docs/way-of-working.md:144,174-183` (traceability, DoD); `docs/roadmap.md:38,42,48,58` (G1/G4b/G7b, pre-production approval); rubric FS-C5/C8.
  - **Why it matters:** Reviewers/playtesters cannot agree on pass/fail; sample-size ambiguity affects consent/recruitment; pre-production approval could be conflated with release sign-off; gate evidence may be thin.
  - **Suggested fix:** Define each MAN gate's scope, sample/pass criteria (aligned 5–8 children per band or 5–10 families, no-fear reports, completion with hints, parent value), evidence artifact, and two-stage sign-off (script/visual brief before 2C asset production; release at G7b); split AC-007 into one row per gate.
  - **Confidence:** medium.

### Low
- **[FS-L-01]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:21,56,124` — **Issue:** TL;DR says "5 short interactions (at least 4 required)" and OQ #8 allows "reduce hints/steps if overloaded", while FR-001/AC-001 require the full five-interaction sequence; `CLAUDE.md`, `docs/content/content-bible.md:65`, and `docs/roadmap.md:58` also say "5 interactions (at least 4)".
  - **Rule/source:** `docs/way-of-working.md:123`; `docs/design/interaction-design-rules.md:22,78` (4–5 steps max for 4–5).
  - **Why it matters:** It is unclear whether a 4-step variant is permitted for 4–5-year-olds; if playtest drives step reduction, FR-001/AC-001 must change through spec revision.
  - **Suggested fix:** State whether five interactions are fixed for MVP (OQ #8 then tunes only hints/portion count) or define which step may be omitted for 4–5 and update FR/AC/roadmap wording to match.
  - **Confidence:** medium.

- **[FS-L-02]** `docs/specs/features/FEAT-004-tet-culture-corner/spec.md:13` — **Issue:** `related` lists `CONTENT, NARRATIVE, ASSETS, PRIVACY-SAFETY`, which do not match the linked docs' frontmatter IDs (`FEAT-004-CONTENT`, `FEAT-004-NARRATIVE`, `FEAT-004-ASSETS`, `FEAT-004-PRIVACY-SAFETY`), and omits `INTERACTION-RULES`, `ROADMAP`, and `VERIFY-HARNESS` despite v4 adopting interaction rules and relying on roadmap gates.
  - **Rule/source:** `docs/way-of-working.md:99,101-121,166-172` (stable IDs/frontmatter; spec linter/broken links).
  - **Why it matters:** ID resolution/link linting and traceability can flag unknown related IDs; the governing interaction rules are not linked from the spec.
  - **Suggested fix:** Replace with actual doc IDs and add `INTERACTION-RULES`, `ROADMAP`, `VERIFY-HARNESS`; re-check with the spec linter when available.
  - **Confidence:** high.

### Strengths / keep
- Strong child-safety framing: pretend-only cutting, toy/wooden/plastic knife or pull-string, no realistic blade, adult-only real cutting note, no sacred gamification, lì xì luck-money, firecrackers/fire, alcohol, or gambling (`spec.md:40,49,63-64,99`; `content.md:35-36,72-74`; `privacy-safety.md:25-28`).
- Reviewer gate is explicit and scoped: 2–3 Vietnamese reviewers covering North/Central/South + diaspora as feasible, folklorist, ECE, child-safety; script/visual-brief approval before asset production and release sign-off, with deferral/omit fallback (`spec.md:32,44,63,95`; `content.md:80-85`; `privacy-safety.md:29,41`).
- Interaction parity and 4-year-old scaffolding are concrete: mouse + single-finger touch, tap-to-place mandatory fallback, ghost outlines/ghost slots, 3-tier hints, no timer/fail, ≥2 cm targets, captions/reduce-motion/color-not-only, 5–8 min (`spec.md:21,42-43,56,65`; `content.md:75-76`).
- Transformation chain, scope, non-goals, and compliance baseline align with `CLAUDE.md`, `content-bible.md:63-68`, `game-design.md:56-64`, and `roadmap.md:58`; index row/traceability matrix are current (`docs/specs/index.md:36,53-59`).
- Draft discipline is good: status is `draft`, planned IDs are clearly not evidence, open questions carry defaults/resolution gates, and changelogs/versions are maintained.

### Gate check
| Gate | Result | Evidence / reason |
|---|---|---|
| Child safety/privacy | finding | Core S1–S3/S6/S7 baselines are clear (`spec.md:64,99`; `privacy-safety.md:18-28`; `content.md:72-74`), but pause/settings parent-gate boundary is ambiguous (FS-M-03); MAN-SAFE-TET-001 pending; this review does not sign it. |
| Age fit (4–5 / 6–7) | finding | 5-step flow is scaffolded and 5–8 min; 4/8-portion trigger undefined (FS-M-01); 5-step load/attention and cutting motor demand need ECE/playtest validation (`spec.md:124`; `interaction-design-rules.md:22,78`); MAN-ECE/PLAY pending. |
| Interaction/accessibility | finding | Parity, tap-to-place, ghost outlines, no-timer are explicit, but cutting step model is undefined (FS-M-02), AC-005 is compound/unmeasurable (FS-M-06), and edge behaviors are unmapped (FS-M-05). |
| Content sources & culture | finding | Reviewers/rules are named, but the claim ledger has no sources yet (FS-M-08); regional wording, dialect, and script require cultural/folklorist/ECE human review; MAN-CULT-001 pending. |
| Assets/license | N/A (pre-production) | `assets.md` has manifest/license columns and rules (`assets.md:14,28-54`); all entries are Planned/TBD and no assets exist yet; license audit/sign-off is deferred until after script/visual-brief approval (`roadmap.md:58`). No license pass is claimed. |
| Offline/PWA & save | finding | Offline/local-save/no-network baseline is stated (`spec.md:59,83`; `privacy-safety.md:18-20`), but checkpoint is undefined (FS-M-04), storage-unavailable/missing-audio/locale fallbacks are untested (FS-M-05), and no dedicated no-network assertion is mapped. |
| Performance budgets | finding | No performance NFR or `PERF-*` test for the animated web/PWA scene (FS-M-07); project budgets are set in Phase 1D/S2 (`roadmap.md:41`; `verification-harness.md:41`). |
| Scope/roadmap/index | pass | Scope matches `CLAUDE.md`, `content-bible.md:63-68`, `game-design.md:56-64`, and `roadmap.md:58` (5 interactions/at least 4, 5–8 min, 4/8 portions, reviewer gates); index row/matrix current (`index.md:36,53-59`); minor related-ID hygiene and wording only (FS-L-01/02). |

### Human gates needed
- Cultural reviewers (2–3 Vietnamese covering North/Central/South + diaspora as feasible) — approve source pack/script/visual brief before 2C asset production and sign off before release; confirm regional flower/cake wording and Vietnamese dialect/register. This review does not sign it.
- Folklorist — cultural claims, regional nuance, source pack. This review does not sign it.
- ECE — 5-step load/pacing, 4 vs 8 portions, cutting motor demand, no-reading, parent prompts. This review does not sign it.
- Child-safety/privacy — pretend-cutting visuals/script, parent-gate boundary, no PII/voice. This review does not sign it.
- Playtest — 5–10 families / 5–8 children per band + parents, consent, no PII; comprehension, fun, no-fear, frustration, difficulty. This review does not sign it.
- Legal — not required for this feature-spec gate; required before public launch/online per `compliance-baseline.md:26,39` (note only).
- Science SME — N/A unless science claims are added (`content-bible.md:102`); no science claims currently.

### Open questions / human decisions
- 8-portion stretch: is it MVP-required for 6–7 or optional/deferred, and what triggers it (profile age band vs. child choice/setting)? Recommended default: 4 baseline for MVP; if 8 is retained, add trigger + `TET-VO-006` variant + slice assets. Per `spec.md:117,124`, non-blocking for G1; resolve before 1E/2C.
- Cutting interaction: toy/wooden/plastic knife tap-slice vs. pull-string; cut count per bánh chưng/bánh tét shape; drag optional. Recommended default: guided tap-slice + toy knife. Non-blocking for G1; confirm with ECE/child-safety before 1E/2C.
- Regional/cultural wording: should hoa mai's association include Central Vietnam (`narrative.md:19` says North/South while `content.md:34` says bánh tét Central/South), and how to frame diaspora and Southern focus? Also confirm "dĩa" vs. "đĩa" and "mình"/"con" address register. Cultural/folklorist decision; non-blocking for G1, blocking before asset production.
- Parent-gate boundary (FS-M-03): which pause controls are child-facing vs. parent-gated? Recommended default: accessibility controls child-accessible, parent preferences/settings gated; confirm with child-safety/product before implementation.
- Reviewer recruitment plan required at G1 (names/region coverage/lead time; `roadmap.md:38,48`) — where recorded? Recommended: add to spec OQ #5 or a linked plan; G1 exit item.
- Trigger check: does the new guided-cut interaction require `ux.md` per `way-of-working.md:54` or does the inline spec suffice? Decide at spec freeze; non-blocking if inline spec stays complete.
- Reset behavior: simple visual confirmation (as in FEAT-001) vs. immediate reset, and whether undo is offered? Product/ECE decision; non-blocking.
- Tết 2027 timing (`spec.md:122`): keep the G5 decision; no feature-review action now.

### Limits of this review
- Advisory, read-only review; it does not approve the spec, sign any `MAN-*` gate, or claim cultural/ECE/child-safety/legal/playtest validation.
- No code, tests, or harness runs were performed; `docs/testing/verification-harness.md:12` says the harness is not implemented. All test IDs are planned, not passing evidence. No external sources were fetched; cultural claims were not independently verified.
- `docs/researchs/skills/` was not read per task constraint (including eval/research dossiers); no research file influenced these findings.
- Findings rely on the cited draft project docs; if an owner records an explicit exception/decision (e.g., 4-only MVP, project-wide perf budget, shared save schema), re-review those items against the exception.