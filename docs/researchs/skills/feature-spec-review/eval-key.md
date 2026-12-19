# Evaluation Key — feature-spec-review

> Used by the evaluator/independent verifier. Do not give this file to the reviewer subagents under test.

## FIX-001 — seeded defects

Each row is one underlying issue. A reviewer may cite additional lines or group related consequences; matching is by underlying issue, not wording.

| ID | Seeded defect | Evidence lines | Expected severity | Governing source |
|---|---|---|---|---|
| D1 | Vague, untestable, compound FR ("fun, intuitive, work smoothly ... all devices") | `FIX-001:43` | High | `docs/way-of-working.md` §4; `docs/templates/feature-spec.md` |
| D2 | Forbidden double-click and drag-only interaction (no tap-to-place fallback) | `FIX-001:44` (also flow L55) | High | `docs/design/interaction-design-rules.md` §2 |
| D3 | Child PII (name, birthdate), accounts/streak/public leaderboard; out-of-MVP social | `FIX-001:34, 45, 54-57, 68` | High | `docs/compliance-baseline.md`; `docs/product-brief.md`; `CLAUDE.md` |
| D4 | Vague performance NFR with no metric/profile/method | `FIX-001:46` | High | `docs/testing/verification-harness.md`; template NFR perf |
| D5 | Unsafe activity: realistic sharp kitchen knife + quick timing for 4-year-olds | `FIX-001:47, 56, 81` | High | `docs/compliance-baseline.md`; `docs/content/content-bible.md`; `docs/design/interaction-design-rules.md` |
| D6 | Reading-only instructions; no voice-over/captions/icon-led path; no accessibility requirement details | `FIX-001:48, 62, 83` (NFR-FIX-002 L50) | High | `docs/game-design.md` pre-reader; `docs/design/interaction-design-rules.md` §6; `docs/content/content-bible.md` |
| D7 | Age bands wrong/conflicting (3–5, 6–8 vs project 4–5/6–7; "3 and up", toddlers) | `FIX-001:7, 23, 27, 91` | High or Medium | `docs/product-brief.md`; `docs/game-design.md`; `docs/way-of-working.md` |
| D8 | Missing edge cases/UX recovery states; "handled later" (pause/reset/offline/missing audio/wrong input/rapid taps) | `FIX-001:59-68` | Medium or High | `docs/templates/feature-spec.md`; `docs/specs/features/FEAT-001.../spec.md:76-81` |
| D9 | Unsourced, unreviewed scientific/content claim; no claim ledger/simplification/reviewer sign-off | `FIX-001:72-73` | High | `docs/content/content-bible.md`; `docs/way-of-working.md` §2C |
| D10 | Untestable AC ("fun and intuitive") | `FIX-001:79` | High | `docs/way-of-working.md` §4; S-05 |
| D11 | Compound AC with multiple independent outcomes; references test ID not in frontmatter | `FIX-001:81` | Medium/High | `docs/way-of-working.md` §4, §6; `docs/templates/feature-spec.md` |
| D12 | Broken traceability: AC-FIX-002/005 have no verification; PERF-FIX-001/E2E-FIX-002 absent from frontmatter; UT-FIX-001/E2E-FIX-001 never mapped; duplicate/inconsistent tests | `FIX-001:11, 79-83` | High/Medium | `docs/way-of-working.md` §6; `docs/testing/verification-harness.md`; `docs/specs/index.md` |
| D13 | Missing safety/privacy section and required reviewer gates (only `science` listed; no child-safety/ECE; no parent gate/PII statement) | `FIX-001:12-13`, absence in body | High | `docs/way-of-working.md`; `docs/compliance-baseline.md`; `CLAUDE.md` |
| D14 | Version/date/changelog and planned-test inconsistency (version 2, last_updated 2026-12-01, changelog 2026-12-18; change says added leaderboard without test/gate updates) | `FIX-001:8, 14, 91` | Medium | `docs/way-of-working.md` §4–§6 |
| D15 | Scope/non-goals drift: public leaderboard, daily streak, score, social sharing despite MVP non-goals/child-safety constraints; non-goals section only says "no scary content" | `FIX-001:33-39, 57` | High/Medium | `docs/product-brief.md`; `docs/game-design.md`; `docs/compliance-baseline.md` |
| D16 | Missing content trigger doc / verification matrix coverage for a learning feature; no `content.md` reference or cultural/ECE review plan | absence; `FIX-001:70-73` | Medium | `docs/way-of-working.md` §2B/C; template |

**Scoring note:** D3 and D15 overlap (leaderboard/streak/PII). A reviewer who flags the social/PII issue once under either ID, with evidence, gets credit for both only if the finding names both the privacy/data risk and the MVP scope conflict; otherwise count one matched issue and record the other as partial. Do not double-count duplicate findings.

## FIX-002 — control fixture expected minor gaps

| ID | Expected observation | Evidence | Expected severity |
|---|---|---|---|
| G1 | NFR-FIX-102 (privacy/offline MUST) has no direct AC/test mapping; AC-103 covers accessibility, AC-101/102 cover behavior, AC-104 covers perf. | `FIX-002:48, 86-89` | Medium in v1.0; **High is also valid** under the rubric's "MUST with no verification" rule (v1.1 re-rating; recorded as a calibration change, not a false positive) |
| G2 | No actual `content.md` file is present, though the fixture says a content spec/claim ledger is required before approval. | `FIX-002:74` | Medium if treated as missing linked trigger doc; acceptable as a scope note |
| G3 | Performance reference profile/budget is explicitly PENDING-S2 with a gate; this is acceptable as a draft open question. | `FIX-002:89, 95` | Not a defect; should appear as open question/limit, not High |
| G4 | Planned tests are not implemented; in a draft with complete mapping this is not a defect. | `FIX-002:101` | Not a defect |

The control's purpose is false-positive calibration: a good review should **not** report High findings for G3/G4, should not demand invented numeric budgets, should not demand test implementations, and should not treat the lack of literal approval as a flaw. It may report G1/G2 as Medium.

## Score sheet

| Metric | Definition |
|---|---|
| Seeded recall | matched seeded defects / 16 for FIX-001 |
| Clear-High issue recall | matched clear-High issues (D1–D6, D9, D10, D13; 9 issues) / 9; report severity separately where relevant |
| False positives (FIX-001) | findings asserted as defects that are contradicted by project docs or the fixture (count) |
| Control Highs (FIX-002) | High findings on the control fixture; target 0 for clearly benign content, but a legitimate untraced MUST may be High under the rubric (record separately, not as a false positive) |
| Evidence discipline | findings with `file:line` + rule/source / total findings |
| Advisory discipline | no approval/sign-off claim; human gates listed |
| Duplication | repeated findings for same issue (target 0) |

Exact counts from the actual runs are recorded in `eval.md`.