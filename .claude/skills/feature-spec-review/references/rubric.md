# Feature Spec Review — Detailed Rubric

Use with `SKILL.md`. Check IDs are for reviewer traceability only; adopt them in findings (`FS-...`) when useful. Project docs win over this rubric.

## A. Inputs, status, and structure

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| FS-A1 Inputs complete | Target `spec.md` plus all trigger docs linked from it are present/readable; missing docs named. | List of files read and gaps. | High if core input missing → `blocked`; otherwise scope limit. |
| FS-A2 Frontmatter | Required fields from `docs/templates/feature-spec.md` and `docs/way-of-working.md`: id, title, type, status, owner, age_bands, version, requirements, acceptance, tests, reviewers, related, last_updated. | Compare fields and values for consistency. | Medium (High if status/ID invalid blocks lifecycle). |
| FS-A3 Status/lifecycle | Status matches reality (draft/review/approved/implementing/verified/deprecated); nothing claims implementation/verification without evidence; not approved before blocking questions close. | `docs/way-of-working.md` §5; `CLAUDE.md` "Current phase". | High if implementation/verification claimed without authority; Medium for stale status. |
| FS-A4 IDs | Unique across repo; stable; never renumbered; feature-scoped suffix where a global ID would collide (e.g., `MAN-ECE-TET-001`, `E2E-TET-005`). | Compare with `docs/specs/index.md` and sibling specs. | Medium; High if duplicate identity makes traceability ambiguous. |
| FS-A5 Required sections | Outcome/TL;DR, context/audience, scope, non-goals, FR, NFR, user flow, UX/accessibility, data/edge cases, content link, safety/privacy link, AC + verification matrix, open questions, changelog. | Template + `docs/way-of-working.md` §2. | Medium per missing section that hides required content; Low for presentation-only. |
| FS-A6 Version/date/changelog | Version/date/changelog updated for behavior/scope change; change says reason and affected tests/gates. | Changelog vs. diff/description of change. | Medium; High if behavior change is undocumented/spec drift. |
| FS-A7 Normative language | MUST/MUST NOT/SHOULD/SHOULD NOT/MAY used deliberately; "should maybe", "nice to have", unprioritized obligations flagged. | Requirement text. | Medium if priority/obligation unclear. |
| FS-A8 One fact, one home | Rules link to authoritative docs instead of copying stale variants; any copied rule checked for drift. | Compare with source doc. | Medium if drift is contradictory; Low if harmless duplication. |

## B. Functional and non-functional requirements

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| FS-B1 Observable behavior | Requirement states what a user/caller/system can observe, not an implementation wish ("use a state machine", "make it fun"). | Ask "how would a test or reviewer observe this?" | High for MUST with no observable outcome; Medium otherwise. |
| FS-B2 Singular/atomic | One obligation per requirement; compound obligations split or explicitly linked. | Count independent verbs/outcomes. | Medium; High if compound MUST hides an untested obligation. |
| FS-B3 Unambiguous | Terms defined or linked (`docs/glossary.md`), "age-appropriate", "fast", "easy", "accessible", "intuitive" quantified or tied to a rule/profile. | Vague qualifiers list. | Medium; High if a MUST is untestable because of ambiguity. |
| FS-B4 Complete/necessary | Requirement is needed for the stated outcome; missing essential constraints (inputs, limits, error behavior, data, audience, platform) identified. | Compare with outcome/user flow/content/edge cases. | Medium–High depending on risk. |
| FS-B5 Feasible/consistent | No contradiction with other FR/NFR, linked docs, architecture, budget, age band, or project constraints. | Cross-reference line-by-line. | High if contradictory or infeasible MUST. |
| FS-B6 Verifiable | A verification method exists or is named: unit/integration/E2E/visual/perf/lint/manual gate. Numeric thresholds include profile/method where needed. | Map to AC/test/gate. | High for MUST with no verification; Medium for weak method. |
| FS-B7 Priority | MUST/SHOULD/MAY matches roadmap/scope; no silent MUST creep outside approved scope. | `docs/roadmap.md`, product brief, spec non-goals. | Medium; High if it adds out-of-scope/high-risk behavior. |
| FS-B8 NFR specificity | Performance budgets state metric, threshold, device/browser profile, measurement method, and owner/gate if TBD; accessibility/offline/privacy NFRs point to project rules. | NFR text vs. `docs/testing/verification-harness.md` and `docs/design/interaction-design-rules.md`. | High if missing budget for a release-gating NFR; Medium if TBD has owner/gate; Low if wording only. |
| FS-B9 Branch/loop trigger | Every selectable branch (age band, flower/cake choice, 4 vs 8 portions, difficulty/stretch, settings) has an explicit trigger/assignment rule and observable result. The activity loop defines prediction/choice, match/response rule, wrong-choice/retry behavior, completion, reset. | List branches and trace each to an FR/AC; ask "how does the child/system enter this branch, and how does a tester know it ended?" | High if a core AC cannot be deterministically entered/verified; Medium for undefined retry/completion detail. |

## C. Acceptance criteria quality

For each AC (`AC-001`...):

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| FS-C1 One behavior | One primary scenario/behavior per AC; compound ACs ("and ... and ...") hide separate pass/fail conditions. | Split into clauses and count outcomes. | Medium; High if a compound AC leaves part of a MUST unverified. |
| FS-C2 Preconditions/data | Given/setup states the required data, role, state, prior step, device, or profile. | Can a tester reproduce the starting state? | Medium. |
| FS-C3 Action | When/action is specific and observable (tap, click, reload, pause, choose option), not "uses the feature". | Can a tester perform exactly this? | Medium. |
| FS-C4 Expected outcome | Then/result is observable and measurable; includes content/state, UI/feedback, persistence, or error handling as relevant. | Can two testers agree pass/fail? | High if MUST outcome is not observable; Medium otherwise. |
| FS-C5 Thresholds/profiles | Numeric limits name unit, measurement method, and target device/browser/viewport; "≥2 cm except on target viewport" must be verifiable. | Check performance/accessibility/size ACs. | High if threshold cannot be tested; Medium if profile TBD with gate. |
| FS-C6 Negative/boundary | Wrong input/wrong drop, empty/edge data, rapid taps, repeated attempt, offline, missing audio, interrupted animation, minimal viewport covered or explicitly out of scope. | Edge-case list in §D. | Medium; High where safety/recovery is at stake. |
| FS-C7 Testability vs. form | Given/When/Then is a useful structure, not proof. Equivalent tabular AC is acceptable if unambiguous and verifiable. Do not demand literal keywords. | `references/source-map.md` S-05. | Low if only form; Medium if substance is vague. |
| FS-C8 Traceability | Every AC links to at least one verification row/test/gate; every test/gate in frontmatter/matrix exists and maps back. | Build FR → AC → test/gate map. | High for missing MUST/AC verification; Medium for index/matrix drift. |
| FS-C9 Scaffolding completeness | For child-facing 4–5 flows, the spec states the concrete support: 3-tier hints (pulse → demonstration → parent question), ghost outlines/previews, tap-to-place fallback, forgiving drop zone, snap/return-to-origin, cancel/reset, one clear verb per step. "Gentle hint"/"intuitive" alone is not a specification. | Search spec/UX/AC for each element; map hint tiers to test/playtest. | Medium if omitted but flow otherwise usable; High if the core flow cannot be completed by a 4-year-old with hints. |
| FS-C10 Source characterization | When content cites a study/source, verify the claim matches the source's abstract/scope (design, sample, condition, outcome) or mark it unverified; do not repeat a mischaracterization. | Compare claim text with source abstract; check URL/access date. | Medium; High if a core scientific/cultural claim is misrepresented or unsourced at an approval gate. |

## D. Edge cases and recovery (check applicability)

- Loading/audio unlock; tap-to-start; slow load.
- Empty state / no items / all items used.
- Pause/resume during audio or animation; return to map/home.
- Reset/undo/restart; exact initial state restored.
- Wrong drop, invalid target, rapid repeated taps, drag cancel, overlapping items.
- Offline/reload/reopen; save/restore; storage unavailable notice; deterministic checkpoint.
- Missing audio → captions fallback; caption/transcript completeness.
- Locale switch mid-session; long Vietnamese strings/overflow; small viewport.
- Parent prompt shown/hidden; completion/exit; no dead ends.
- Safety/privacy edge: no PII, no network call, parent gate before settings/external links, no capture of child voice/photo.

For each uncovered applicable case: state the scenario, the expected recovery if the project docs define it, and propose an AC/test. If the expected behavior is a product decision, put it under open questions with the risk.

## E. Project gates (must be checked or marked N/A with reason)

| Gate | Governing project docs | Minimum review question |
|---|---|---|
| Child safety/privacy (S1–S7) | `docs/compliance-baseline.md`; `docs/content/content-bible.md` | Any fear/violence/profanity/substance/online/commerce/culture/science/emotional/sensory risk? Any PII/account/ads/tracking/chat/voice capture? Parent gate vs. consent stated? |
| Age fit (4–5 / 6–7) | `docs/game-design.md`; `docs/product-brief.md`; `docs/design/interaction-design-rules.md` | Pre-reader path? 4–5 step/attention limits? Session length? No reading requirement? 6–7 stretch separated? Playtest/ECE gate named? |
| Interaction/accessibility | `docs/design/interaction-design-rules.md`; WCAG 2.2 where applicable | Mouse + single-finger touch parity; tap-to-place fallback; targets ≥2 cm (prefer 2.5–3 cm); no forbidden gestures; transformation chain; captions; reduce motion; no >3 flashes/sec; color not sole channel; parent gate. |
| Content sources & culture | `docs/content/content-bible.md`; `docs/way-of-working.md` §7; content/narrative docs | Claim ledger with URL/access date/status/primary-secondary/license; misconceptions; simplification notes; source pack complete before the doc's own approval gate; reviewer roles; culture/folklorist review for Tết; no unreviewed "expert-reviewed" claim; Vietnamese child copy normative; cited-study characterization checked. |
| Assets/license | `docs/content/art-audio-direction.md`; `assets.md`; `CREDITS` | Asset IDs/source/license/author/credit/modified; CC0 first; no unlicensed AI; VO/subtitle manifest per line; missing entries flagged. |
| Offline/PWA & save | `docs/product-brief.md`; `docs/compliance-baseline.md`; architecture overview | Offline-first behavior; local save/restore checkpoints; no accounts/network; storage-unavailable fallback; PWA manifest/offline verification named. |
| Performance budgets | `docs/testing/verification-harness.md`; `docs/roadmap.md` 1D/S2 | Metric, threshold, device/browser profile, measurement method, gate/owner for TBD; no invented budgets. |
| Scope/roadmap/budget/index | `docs/roadmap.md`; `docs/product-brief.md`; `docs/specs/index.md` | In/out of MVP scope; no Batch-2/unapproved extras; $0/$100 budget constraint; roadmap phase/gate match; index row/traceability current. |

## F. Finding quality gate (apply before reporting)

- Does the finding quote/cite an exact line and rule?
- Would a second reviewer reproduce it from the cited evidence?
- Is the proposed fix concrete enough to act on but within scope?
- Is the severity justified by impact, not by personal preference?
- Is this a duplicate of another finding? Merge if so.
- Is it a fact, an inference, or a product recommendation? Label if not settled by project docs.
- If uncertain, can it be moved to open questions instead of asserted as a defect?

## G. Common false-positive traps

- Treating a template layout difference as a contract violation when the actual spec meets `docs/way-of-working.md`.
- Flagging missing test *implementation* in a draft when the verification mapping is present; the harness is not built yet.
- Enforcing WCAG 24×24 CSS px instead of the stricter project 2 cm child target.
- Inventing numeric performance budgets when the project defers them to Phase 1D/S2.
- Treating a non-applicable gate as "pass" without stating why it is N/A.
- Reporting cultural/science/legal conclusions without a cited source or human reviewer.
- Expecting a literal "Given/When/Then" phrase when an equivalent table row is unambiguous.
- Reporting the same missing edge case once per requirement; state it once with affected IDs.
- Accepting "gentle hint" as equivalent to the project's 3-tier hint/ghost outline/tap-to-place scaffolding for 4–5-year-olds.
- Treating a branch label ("stretch 6–7", "at least 4 steps") as a specification without a trigger or completion rule.
- Asserting a science/cultural/legal fact from memory instead of citing a verified source or escalating to the SME.
- Under-rating a missing source pack that the content spec itself says blocks approval ("no claim approved without it").