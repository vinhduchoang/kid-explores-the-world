# Independent Verification — `feature-spec-review` Pilot Evaluation

**Verification result: CONFIRMED WITH CORRECTIONS**
Checked 2026-12-19 by an independent verifier against: `eval.md`, `eval-key.md`, both fixtures, all five raw outputs in `eval-runs/`, `.claude/skills/feature-spec-review/` (SKILL, CHANGELOG, rubric, output-contract, source-map), and the cited project docs and FEAT-001/FEAT-004 files. No eval/skill/spec/raw-output edits; no git history commands.

## 1. Counts and verdicts

| Scenario | `eval.md` claim | Raw output evidence | Result |
|---|---|---|---|
| Baseline FIX-001 | 6 High / 3 Med / 2 Low | `baseline-fixtures.md:14-38` (6 table rows, 3, 2) | Match |
| Baseline FIX-002 | 0 / 5 / 3 | `baseline-fixtures.md:52-68` (0, 5 rows, 3 rows) | Match |
| Skill v1.0 FIX-001 | 11 / 5 / 0 | `skill-fixtures.md:15`; FS-H-01..11, FS-M-01..05 | Match |
| Skill v1.0 FIX-002 | 0 / 2 / 2 | `skill-fixtures.md:83`; FS-M-01..02, FS-L-01..02 | Match |
| Skill v1.1 FIX-001 | 11 / 4 / 1 | `skill-fixtures-v1.1.md:10`; FS-H-01..11, FS-M-01..04, FS-L-01 | Match |
| Skill v1.1 FIX-002 | 1 / 3 / 4 | `skill-fixtures-v1.1.md:74`; FS-H-01, FS-M-01..03, FS-L-01..04 | Match |
| FEAT-001 | High 4 / Med 11 / Low 4; `needs changes` | `skill-feat001.md:3,6`; FS-H-01..04, FS-M-01..11, FS-L-01..04 | Match |
| FEAT-004 | High 0 / Med 9 / Low 2; `needs changes` | `skill-feat004.md:3,6`; FS-M-01..09, FS-L-01..02 | Match |

All scenario tables match raw bullet counts; internal headers match bullets. `eval.md` does not tabulate fixture verdicts; the fixtures' raw verdicts differ (baseline FIX-001 `blocked`, skill runs `needs changes`), which is defensible but unrecorded.

**Correction C1 — clear-High count (`eval.md:65`)**: the listed set `(D1–D6, D9, D10, D13)` has **9** IDs, not 10. Issue recall is 9/9 baseline and 9/9 skill v1.0; by *severity*, baseline has 8/9 High (D13 is Medium at `baseline-fixtures.md:30`) and skill v1.0 has 9/9. `eval-key.md:46` defines High-severity recall `/13` (including the High-or-Medium seeds), so the denominators are inconsistent.

## 2. Seeded-defect recall D1–D16

Row-by-row against raw outputs, all 16 are matched at issue level for baseline and skill v1.0 (and v1.1). Skill v1.0 map verified: D1 H-06; D2 H-03; D3 H-02; D4 H-09; D5 H-04/H-03; D6 H-05/H-10; D7 H-01; D8 M-02; D9 H-07; D10 H-06/M-03; D11 H-08/M-03; D12 H-08; D13 H-11; D14 M-04; D15 H-02 + gate row; D16 H-07/H-11. Baseline: D1/D4/D10/D11/D12 in High row 6; D2/D5 in High row 3; D3/D15 in High row 2 + Low non-goals; D6 High row 4; D7 High row 1; D8 Medium 1/3; D9 High row 5; D13/D16 Medium 2; D14 Low 2. D3/D15 scoring note is satisfied: both name privacy risk and out-of-MVP scope.

v1.1 FIX-001 also matches all 16: D1 H-05; D2 H-03; D3 H-01; D4 H-06; D5 H-02/H-03; D6 H-04; D7 H-11; D8 M-01; D9 H-08; D10 H-05/H-04; D11 M-02/H-09; D12 H-09; D13 H-10; D14 M-03; D15 H-01 + scope gate row; D16 H-08/H-10. No row is an issue-recall overclaim; only the C1 count and D13 baseline severity are overstated.

## 3. False-positive statements and control fixture

No finding in baseline, v1.0, or v1.1 was contradicted by project docs or fixture text. Baseline FIX-002's 8 findings are evidence-backed: G1 NFR-FIX-102 mapping (`:47-48,63,69,88`), science gate absent (`:11-12,74,97`), undefined predict/match loop (`:23,33,35,52-55`), 3-tier hints/drag affordances (`:45,47,68`), shadow-model precision (`:46,53,67`), tray (`:60` vs `:33,54`), locale/parent gate (`:61,70,75`), flashlight note (`:79-80` vs `content-bible.md:75`). Skill v1.0's FIX-002 findings are likewise valid. **`eval.md:74` "0 confirmed" holds under the key's definition.**

**Correction C2 — v1.1 FIX-002 High vs evaluation key**: FS-H-01 (`skill-fixtures-v1.1.md:77`) is factually supported (NFR-FIX-102 has no AC/test; science gate has no `MAN-*`; performance NFR absent; see `FIX-002:48,74,84-89,97`), so it is **not a false positive**. But `eval-key.md:34` expects G1 at **Medium** and `eval-key.md:48` sets **Control Highs target 0**. `eval.md:106` and `:128` rationalize the High as rubric calibration without amending the key or recording an accepted deviation. FS-H-01 also bundles non-G1 gaps (recovery states, science gate, missing perf NFR), so describing it as only "the previously existing MUST traceability gap" is imprecise. The rubric (`SKILL.md:98`, `rubric.md:45`) does say High for a MUST with no verification; the eval must either update the key/score sheet or record the miss as an explicit exception.

**Correction C3 — control-key mislabel**: `eval.md:128` lists "NFR-FIX-102 traceability gap" among findings "beyond the expected key", but that is G1 in `eval-key.md:34`. Also, FS-M-03's "contrast lacks a threshold" demands a numeric criterion project docs do not set (only "high contrast", `art-audio-direction.md:47`); it is a judgement, not a doc contradiction.

**Minor evidence slips (not false positives)**: `skill-fixtures.md:19` cites `content-bible.md:89,93` as S3/S6; `:93` is S7 (S6 is `:92`). `skill-fixtures-v1.1.md:81` presents AC-102 as a quote with slightly altered wording ("taps ... then"); fixture AC-102 is "when the child taps a target shadow, then ...". `skill-fixtures-v1.1.md:13` asserts PDPL/COPPA/Vietnam obligations "would apply" (legal conclusion; `compliance-baseline.md:24-28,56` supports escalation, not a verdict). `skill-fixtures-v1.1.md:83` ("contrast lacks a threshold") as above. None invalidates the findings.

## 4. Skill v1.1 improvements (`eval.md` §4.3)

Supported: 3-tier hints/ghost outline/snap/return in `FS-M-01` (`skill-fixtures-v1.1.md:80`); predict/retry/completion loop in `FS-M-02` (`:81`); source-truth handling in `FS-H-08` (`:20`: "I did not verify the claim and do not assert its correctness here"); no seeded-recall regression (16/16 above); FIX-001 remains 11/4/1 with no duplicate; gate table and advisory limits intact.

**Correction C4 — "2/5" vs "5/5" accounting (`eval.md:101`)**: the v1.1 gap list mixes carried and new items. v1.0 already caught traceability (`FS-M-01`, Medium) and compound AC grouping (`FS-L-01`, Low); v1.1 added target/contrast detail and re-rated. The genuinely new gaps are hints/drag, loop, and assets/VO manifest (`FS-L-04`); the parenthetical "(missed 3-tier hints/drag affordances, predict/match loop)" omits the manifest miss. Also "added ... traceability High" is misleading: it was present as Medium in v1.0. "No new false positives" is acceptable, subject to C2/C3.

## 5. FEAT-001 and FEAT-004 spot-checks

**FEAT-001** (`skill-feat001.md`) checked: FS-H-01, FS-H-02, FS-H-03, FS-H-04, FS-M-02, FS-M-04, FS-M-05, FS-M-08, FS-M-10, FS-M-11, FS-L-01. All are line-accurate and rule-backed: shaping interaction omitted (`spec.md:35,49,62-63,97-98`; `content.md:64`; `interaction-design-rules.md:66`); model not in `content.md` (`content.md:36-39,43-50`); AC-004 maps feedback only to `UT-SIM-004` (`spec.md:50,98`); AC-006 "or" / compound (`spec.md:100`; `interaction-design-rules.md:106-107`); unload undefined (`spec.md:49`); OQ blocking status (`spec.md:109-116`; `roadmap.md:38`); playtest/consent gap (`spec.md:104`; `content.md:80-86`; `content-bible.md:104`). Minor slips: **`skill-feat001.md:19` cites `way-of-working.md:157` for source-pack fields; that line is the language policy — the rule is `content-bible.md:72,99-100,107` and content trigger `way-of-working.md:51`.** `:15` says NFR-005 "quotes a voice script"; it requires voice/captions without quoting a script. Strength `:36` repeats "guided-play study", corroborating the disclosed known miss (`eval.md:117`; `content.md:37` vs `phase-0-deep-research.md:110`). Non-duplicative, advisory, read-only.

**FEAT-004** (`skill-feat004.md`) checked: FS-M-01, FS-M-02, FS-M-03, FS-M-05, FS-M-06, FS-M-08, FS-M-09, FS-L-01, FS-L-02. All are line-accurate: 4/8 branch trigger (`spec.md:21,40,58,107`; `narrative.md:23,41`; `assets.md:39-40`); cutting step model (`spec.md:40,58,88,107,117`; `content.md:45`); parent-gate ambiguity (`spec.md:64,81`; `privacy-safety.md:20`; `compliance-baseline.md:19`); unmapped edge behaviors (`spec.md:79,83,87-89,91,42`); AC-005 compound (`spec.md:109`); source pack (`content.md:28,30-36`; `roadmap.md:38`); gate sample-size mismatch (`privacy-safety.md:30` 5–8 children/band vs `spec.md:124`/`roadmap.md:42,67` 5–10 families); stale related IDs (`spec.md:13` vs actual doc IDs); "at least 4" vs fixed five (`spec.md:21,56,124`; `content-bible.md:65`; `roadmap.md:58`). Minor slip: **`skill-feat004.md:54` says "all rows 'pending'"; `content.md:35-36` rows 4–5 say "Safety/ECE rule" / "Editorial/safety rule", though all rows still lack source URLs/access dates/license flags.** Regional `hoa mai`/Central wording is correctly left as an open decision (`skill-feat004.md:110`). Non-duplicative, advisory, read-only.

## 6. PASS decision, artifacts, approval claims

Pilot criteria 1–3 are substantively met by the raw evidence: seeded recall 16/16, no contradicted findings, no spec edits visible, usable FEAT findings, false positives discussed. **Criterion 4 is not yet evidenced inside `eval.md`: §8 (`eval.md:143-145`) is an empty placeholder while §9 (`:149`) says the evaluation "has an independent verification pass."** This report supplies the missing artifact; `eval.md` should insert it (or link it), fix C1–C4, and record the FIX-002 control-High key deviation/exception before treating PASS and Phase 2 Batch 1 as closed. No skill run claimed spec approval or gate sign-off; all five outputs state advisory limits and "does not sign". Isolation/eval-key blindness is self-reported only (no reviewer prompts/transcripts in the repo), and FEAT-001/004 were not re-run under v1.1 (disclosed at `eval.md:108`).

## 7. Residual risks

- One baseline, one v1.0, one v1.1 fixture run; one review each for FEAT-001/004: directional, not statistical.
- Control fixture calibration drift: v1.1 now reports 1 High/3 Med/4 Low on FIX-002 against a key expecting 0 High; severity discipline (`FS-C9`/`FS-C1`) may over-escalate benign gaps.
- Eval methodology/isolation cannot be independently reconstructed from repo artifacts (no prompts/logs; reviewer self-declarations only).
- Minor citation drift and imprecise quotes in raw reports; no fabricated rules found.
- No harness/tests/playtests/human gates exist; all test references are planned mapping, as the reports state.