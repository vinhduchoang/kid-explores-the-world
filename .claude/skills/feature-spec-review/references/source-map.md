# Feature Spec Review — Source Map

Evidence behind the skill's checks. Full URLs, access notes, and limitations: `docs/researchs/skills/feature-spec-review/sources.md`. Researched/accessed **2026-12-19**.

## Project sources (authoritative)

| Ref | Path | Use in review |
|---|---|---|
| P-WOW | `docs/way-of-working.md` | Spec taxonomy, lifecycle, frontmatter, IDs, normative keywords, dual audience, TDD, traceability, DoD, human gates. |
| P-TPL | `docs/templates/feature-spec.md` | Required sections and frontmatter fields; structural convention. |
| P-HARNESS | `docs/testing/verification-harness.md` | Test layers, planned `verify`, log scan, artifacts, flake policy, spec linter target. |
| P-INTERACTION | `docs/design/interaction-design-rules.md` | Mouse/touch parity, tap-to-place, targets ≥2 cm (prefer 2.5–3 cm), forbidden gestures, chains, captions/reduce motion, parent gate. |
| P-COMPLIANCE | `docs/compliance-baseline.md` | Child safety/privacy baseline, no PII/ads/tracking/chat, parental gate vs. consent, legal landscape, human gates. |
| P-CONTENT | `docs/content/content-bible.md` | S1–S7, claim ledger, sources/reviewers, Tết rules, no "expert-reviewed" without a human reviewer. |
| P-INDEX | `docs/specs/index.md` | Feature rows, planned test IDs, traceability matrix; drift checks. |
| P-CLAUDE | `CLAUDE.md` | Hard rules, current phase, documentation map, DoD. |

## External sources (supporting, not overriding project docs)

| Ref | Source (short) | Supports | Confidence / note |
|---|---|---|---|
| S-01 | ISO/IEC/IEEE 29148:2018 (catalog + public preview pp. 1–7) | Requirements-engineering standard; characteristics of individual requirements/sets in contents (5.2.5–5.2.6). | High existence/scope; Medium details (paywalled; preview read partially). |
| S-02 | INCOSE Guide to Writing Requirements v4 (webinar/resource page, 2023) | Existence/version of GtWR v4; writing rules and characteristics topic. | Medium (official page 403; guide sold separately). |
| S-03 | ReqProof summary of INCOSE GtWR v4 | Example quality concerns: clarity, singularity, feasibility, verifiability, consistency. | Medium (secondary; not official text). |
| S-04 | Bill Wake, INVEST (XP123, 2003) | Independent, Negotiable, Valuable, Estimable, Small, Testable. | High for definition; heuristic only. |
| S-05 | Martin Fowler, GivenWhenThen (2013) | Precondition/action/expected-result structure; origin; "ands" can combine clauses. | High for definition; not proof of testability. |
| S-06 | ISO/IEC/IEEE 29119-3:2021 (catalog/IEEE page) | Test documentation templates; traceability supporting items. | Medium (catalog metadata; full text not read). |
| S-07 | W3C WAI Understanding SC 2.5.8 | 24×24 CSS px AA minimum; five exceptions. | High (read); floor only, project 2 cm rule stricter. |
| S-08 | W3C WAI Understanding SC 2.5.7 | Dragging movement needs single-pointer alternative. | High (normative in S-09; summary read). |
| S-09 | W3C WCAG 2.2 Recommendation (12 Dec 2024) | Criteria 1.2.2, 1.4.2, 2.2.2, 2.3.1, 2.3.3, 2.5.1, 2.5.7, 2.5.8. | High (read/checked). |
| S-10 | MDN Making PWAs installable | Manifest/HTTPS installability; service worker not required for installability. | High (read); project offline requirement is stricter. |
| S-19 | web.dev Performance budgets 101 | Budgets as asset caps, timings (FCP/TTI), or rule-based scores; device/profile context. | High (read); project fixes actual budgets in Phase 1D/S2. |

## Mapping: check → evidence

| Skill check | Primary evidence | Notes |
|---|---|---|
| Requirement quality (FS-B1–B8) | P-WOW §4, P-TPL, S-01 (metadata), S-02/S-03 (practitioner quality concerns), S-04 (heuristic) | Phrase as observable/verifiable checks; do not claim ISO clause wording. |
| AC structure/testability (FS-C1–C7) | P-WOW §4/§6, P-TPL, S-05, P-HARNESS | Given/When/Then is a useful pattern; table rows are acceptable if unambiguous. |
| Traceability (FS-C8) | P-WOW §2/§3/§6/§8, P-INDEX, P-HARNESS, S-06 | Planned ≠ evidence; check both directions. |
| Edge cases/UX states (FS-D) | P-WOW §2, P-TPL, P-HARNESS, S-18 (spec convention) | Propose only applicable cases; product decisions go to open questions. |
| Scaffolding/learning loop (FS-B9, FS-C9) | P-INTERACTION §1/§4/§5/§6, `docs/game-design.md` §Core learning loop/UX, §A3/A4 (spec conventions) | Check 3-tier hints, ghost outlines, tap-to-place, forgiving drop/snap/return, cancel/reset, branch triggers, predict/match/retry/completion. |
| Child safety/privacy gate | P-COMPLIANCE, P-CONTENT, P-CLAUDE hard rules | Escalate to human child-safety/legal; never claim compliance. |
| Age fit gate | P-WOW §7, `docs/game-design.md` §Age bands, P-INTERACTION §6 | Point to human ECE/playtest gates; do not invent developmental claims here. |
| Interaction/accessibility gate | P-INTERACTION §1–§9, S-07/S-08/S-09 | Project child rule (>WCAG) wins. |
| Content/culture gate | P-CONTENT, P-WOW §7, P-CLAUDE | Claim ledger with source-pack fields + cited-study characterization + reviewer gates; no unreviewed cultural claim; no domain-truth assertion from memory. |
| Assets/license gate | `docs/content/art-audio-direction.md`, feature `assets.md` | Required source/license/author/credit/modified; no unlicensed AI. |
| Offline/PWA/save gate | `docs/product-brief.md`, P-COMPLIANCE, architecture overview, S-10 | Project offline-first requirement is stronger than installability. |
| Performance gate | P-HARNESS, `docs/roadmap.md` 1D/S2, S-19 | Do not invent thresholds; demand metric/profile/method/gate. |
| Scope/index gate | `docs/roadmap.md`, `docs/product-brief.md`, P-INDEX | Flag scope creep/roadmap mismatch and index drift. |
| Advisory/output contract | `.claude/agents/README.md`, P-WOW §7b/§10, P-CLAUDE hard rule 11 | Preserve verdict vocabulary; no approval/sign-off. |

## Conflict notes (skill behavior)

1. **WCAG 24 CSS px vs. project 2 cm:** project rule wins; WCAG is a floor. Flag specs that use WCAG as the sole child target threshold.
2. **PWA installability vs. offline-first:** project requires offline-first; a manifest alone is insufficient.
3. **Template "User flows (Given/When/Then)" vs. actual AC matrix:** accept equivalent unambiguous/traceable layouts; report material traceability gaps, not layout preference.
4. **Draft project docs:** review against current versions, record status, and flag contradictions; draft status does not authorize ignoring project rules.
5. **Harness status:** S0b walking skeleton exists with `npm run verify`; G3 was approved 2026-12-28, and planned feature tests/ACs remain unimplemented. Never cite planned tests or placeholder harness IDs as feature evidence.

## Maintenance trigger

Re-check this map when any project source changes or when an external standard/guideline revision is published. Next scheduled review: **2027-12-19**.