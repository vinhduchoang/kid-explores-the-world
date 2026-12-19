# Baseline fixture review — feature-spec-review

Scope: baseline review (no project skill), 2026-12-19. Advisory only; no spec approval or human-gate sign-off. Reviewed the two fixtures plus the task-listed project documents; findings cite current fixture line numbers.

## Verdicts

| Fixture | Verdict | Rationale |
|---|---|---|
| FIX-001 Puddle Mirror | **Blocked** | Hard blockers: child PII plus public leaderboard/accounts; double-click/mandatory drag and sharp knife with rapid tapping; text-only instructions for pre-readers; unsupported fixed-time science claim; unmeasurable and untraceable requirements/verification. Re-scope and re-draft before review. |
| FIX-002 Lantern Shadow | **Ready for review** | Close to project conventions, aligned on pre-reader interaction/privacy, and mostly traceable. Findings are non-blocking for review but must close before approval (notably Q3 citation, NFR-102 traceability, and missing human gates). |

## FIX-001 — Puddle Mirror (`FIX-001-puddle-mirror.md`)

### High

| Loc | Issue (why it matters) | Concrete fix | Conf / governing rule |
|---|---|---|---|
| `FIX-001-puddle-mirror.md:7,23,27,91` | `age_bands: [3-5, 6-8]`, "ages 3 and up", "3–8, including toddlers"; changelog says target changed to 3–5. This conflicts internally and exceeds MVP core 4–6 (4–5 primary, 6–7 stretch; 8+ not core), driving inappropriate motor/cognitive design. | Set `age_bands: [4-5, 6-7]` (7 stretch if needed), align TL;DR/context/changelog, and remove toddler/8+ promises. | Conf: high. `CLAUDE.md:5`; `product-brief.md:31`; `game-design.md:22-28`. |
| `FIX-001-puddle-mirror.md:34,45,54,57,68,80-81` | Collects and saves child name + birthdate, and adds a public "friends' scores" leaderboard. Child PII, accounts, public leaderboards, and stranger/social contact are explicit MVP red flags; birthdate collection is specifically prohibited. | Remove name/birthdate/public leaderboard/friends/online from MVP; use local curated avatar/profile and private local play. If online is desired, defer to an approved post-MVP spec with `privacy-safety.md`, parent gate/VPC, moderation, legal and child-safety review. | Conf: high. `compliance-baseline.md:16-20,56`; `CLAUDE.md:26`; `product-brief.md:50-51`; `game-design.md:110`; `content-bible.md:89`. |
| `FIX-001-puddle-mirror.md:44,47,54-56,81` | Requires double-click, mandatory drag-to-tray, a "sharp kitchen knife", and rapid tapping; no tap-to-place, mouse/touch parity, target sizes, or child-safe cutting. Double-click/drag-required/rapid input are forbidden, and the knife is an unsafe tool for young children. | Redesign as one click/tap + tap-to-place (optional drag with handle/ghost/snap/return); use a guided pretend cut with toy/wooden/plastic knife or pull-string, no timer/precision; specify ≥2 cm targets and mouse + single-finger paths. | Conf: high. `interaction-design-rules.md:26-41,78,95-99`; `game-design.md:87-92`; `content-bible.md:50,67,75`; `CLAUDE.md:30`. |
| `FIX-001-puddle-mirror.md:48,62,83` | All instructions are text-only and children must read them; AC-FIX-005 asks whether they "understand" after tapping Next. 4–5s are pre-readers needing voice-over/icons/captions; "understand" is not observable; Vietnamese-first voice is absent. | Make Vietnamese voice-over primary with icons and captions, optional minimal text, and a no-reading completion path; replace AC-FIX-005 with observable action/choice outcomes plus a 4-year-old no-reading playtest. | Conf: high. `product-brief.md:33,63`; `game-design.md:24,88`; `interaction-design-rules.md:73`; `content-bible.md:83`; `way-of-working.md:157`. |
| `FIX-001-puddle-mirror.md:72-73` | Claims "ice always melts in exactly 1 minute" and says no source is needed; science review is deferred. Melt time depends on temperature, size, airflow, container, etc.; this teaches a misconception and skips the claim-ledger gate. | Delete the exact-time claim. Write an accurate conditional cause-effect claim, add source/access date, simplification, misconception, and claim ledger; require science SME + ECE sign-off before approval. | Conf: high. `content-bible.md:70-76,99-105`; `product-brief.md:38,67`; `way-of-working.md:51`. |
| `FIX-001-puddle-mirror.md:11,43,46,50,79-83` | Core FR/NFRs and ACs are unmeasurable ("fun", "smooth ... all devices", "load quickly", "accessible for all", "understand"). Matrix has TBD/blank verification; AC-003 bundles flow/offline/leaderboard; declared `UT-FIX-001`/`E2E-FIX-001` are never used while `E2E-FIX-002`/`PERF-FIX-001` are undeclared; NFR-002 has no AC. | Rewrite as observable criteria; define target devices and Phase 1D/S2 load/FPS/RAM budgets; split ACs; give each FR/NFR an AC and declared test/gate; fix orphan/undeclared IDs; use a human playtest gate for "fun". | Conf: high. `way-of-working.md:42-45,123,144,169-171`; `verification-harness.md:46-52`; `product-brief.md:58,61-68`; `CLAUDE.md:24-25`. |

### Medium

| Loc | Issue (why it matters) | Concrete fix | Conf / governing rule |
|---|---|---|---|
| `FIX-001-puddle-mirror.md:34,49,57,63,67,81` | NFR-FIX-001 requires offline play/save while scope/AC require a friends' public leaderboard; no network/auth/sync/offline-queue model exists. "Edge cases will be handled later" and only Loading/Play/Complete states leave offline/storage errors undefined. | Choose local-only offline (recommended) and remove network; if online is retained, create a post-MVP online spec covering sync/conflict/offline queue/error UX. Enumerate edge cases: rapid taps, pause during audio, storage unavailable/corrupt save, reload/resume, reset, missing audio. | Conf: high. `way-of-working.md:42,152-154`; `templates/feature-spec.md:52-58`; `game-design.md:92`; `product-brief.md:50`. |
| `FIX-001-puddle-mirror.md:12-13,73,85-87` | Reviewers list only `[science]` and science review is "later"; no ECE, child-safety, legal, or playtest gate. Open questions say "None" despite unresolved PII/leaderboard, knife safety, age, budgets, and science claim. No `content.md`, `privacy-safety.md`, `design.md`, or asset/license entries. | Add reviewers/gates (science, ECE, child-safety, playtest; legal if online retained). Create/link `content.md`, `privacy-safety.md`, `design.md`, and asset/license ledger or mark N/A. Replace "None" with blocking questions, defaults, owners, and gates. | Conf: high. `way-of-working.md:38-60,176-182`; `compliance-baseline.md:56-65`; `templates/feature-spec.md:60-66`; `product-brief.md:58,67`. |
| `FIX-001-puddle-mirror.md:49-50,59-63` | UX states omit pause/reset, parent co-play prompt, error/offline/storage-unavailable, captions/voice, reduce-motion, target size, color-not-only, and no-reading path; NFR-002 is only "accessible for all children". Offline requirement has no failure UX. | Enumerate all required states (Loading, Play, Pause, Reset, Complete, Error/offline with temporary-session notice, missing-audio captions) and specific accessibility/input requirements with observable criteria; add parent gate if settings are exposed. | Conf: high. `templates/feature-spec.md:52-58`; `interaction-design-rules.md:45-49,78,95-102`; `game-design.md:85-95`; `way-of-working.md:42`. |

### Low

| Loc | Issue (why it matters) | Concrete fix | Conf / governing rule |
|---|---|---|---|
| `FIX-001-puddle-mirror.md:39` | Non-goals contain only "No scary content", omitting explicit exclusions for leaderboards/accounts/PII, online, sharp knives, double-click/drag-required/timed input, and reading dependency. Scope can silently absorb prohibited features. | List explicit MVP non-goals aligned with compliance and interaction rules. | Conf: high. `templates/feature-spec.md:31-33`; `game-design.md:108-110`; `compliance-baseline.md:56`. |
| `FIX-001-puddle-mirror.md:8,14,91` | `last_updated: 2026-12-01` predates the 2026-12-18 v2 changelog; changelog says age changed to 3–5 while frontmatter says 3–8; no reason or affected requirements/tests/gates recorded. | Align dates and age bands; record change reason and affected FR/NFR, AC, tests/gates per version. | Conf: high. `way-of-working.md:16,45,143`; `templates/feature-spec.md:78-80`. |

### Strengths

- Explicitly labelled draft synthetic fixture, with a recognizable template skeleton, stable requirement/AC IDs, and normative MUST markers.
- States child-safety intent ("No scary content"), offline/save intent, and an observable cause-effect flow with loading/play/complete states.
- Defects are concrete and traceable enough to support baseline evaluation.

## FIX-002 — Lantern Shadow (`FIX-002-clean-control.md`)

### High

None found; no hard child-safety, privacy, or forbidden-interaction blocker in the listed scope.

### Medium

| Loc | Issue (why it matters) | Concrete fix | Conf / governing rule |
|---|---|---|---|
| `FIX-002-clean-control.md:9,11,47-48,86-89,95-97` | NFR-FIX-102 (no PII/ads/network, local save/restore, no reading) has no AC or test; offline/local save/storage-unavailable are unverified. AC-FIX-104 cites `PERF-FIX-101` but no performance NFR exists. AC-FIX-103 tests visible focus/contrast not required by NFR-FIX-101. Science sign-off/claim ledger in content/Q3 has no `MAN-SCI` ID or AC. | Add AC(s) and tests for NFR-FIX-102 (offline, local save/restore, storage-unavailable notice, no network/PII, no-reading). Add `NFR-FIX-103` performance budgets linked to AC-FIX-104. Add focus/contrast to NFR-FIX-101 (or remove from AC). Add `MAN-SCI-FIX-101` mapped to the claim-ledger gate. | Conf: high. `way-of-working.md:42-45,144,169-171`; `verification-harness.md:46-52`; `templates/feature-spec.md:68-72`. |
| `FIX-002-clean-control.md:11-12,74,88` | Reviewers are `[science, ece]` only; no child-safety/privacy reviewer or parent/child playtest gate. `MAN-ECE-FIX-101` is the only human gate; no `MAN-SAFE`/`MAN-PLAY`; Q2's Vietnamese script review is not traced to a gate ID. | Add child-safety to reviewers; add `MAN-SAFE-FIX-101` and `MAN-PLAY-FIX-101` (or link shared gates) to frontmatter/matrix; name the Vietnamese voice/caption reviewer and map Q2 to a gate ID. | Conf: high. `product-brief.md:58,67`; `way-of-working.md:43,181,190`; `verification-harness.md:31,72-74`; convention: `FEAT-001-sink-and-float/spec.md:12,104`. |
| `FIX-002-clean-control.md:23,33,35,52-55,86-87` | Scope promises "Predict" and "choose a shadow to match a target shape", but flow only says choose one of two shadow shapes and "both attempts get gentle feedback". No FR/AC defines prediction prompt, whether a shadow is correct/matching, retry after wrong choices, or completion. | Specify prediction timing/prompt, matching rule (or state exploration only), attempt/retry loop, completion condition, and reset; update AC-FIX-102 and tests for right/wrong/retry; remove "Predict"/matching if not intended. | Conf: high. `game-design.md:32-38`; `product-brief.md:37`; `way-of-working.md:123,152-154`. |
| `FIX-002-clean-control.md:45,47,68` | For 4–5 pre-readers there is no 3-tier hint escalation (pulse → demonstration → parent question), only "gentle hint"; optional drag lacks large handle, ghost outline, magnetic snap, forgiving overlap, and return-to-origin. | Specify hint tiers/triggers and full drag affordances, or descope drag to tap-only in v1; add E2E checks for invalid/rapid taps and hint progression. | Conf: high. `interaction-design-rules.md:51-56,78`; `game-design.md:39`; `product-brief.md:58`. |
| `FIX-002-clean-control.md:46,53,67,97` | FR-FIX-102 states "closer lantern → larger shadow" without specifying fixed object/screen positions; child voice "Đèn gần hơn..." is vague; precomputed states are not labelled as a simplification; Q3 citation remains open. | State fixed object/screen and three-position model; phrase conditionally ("with object and screen fixed, moving lantern closer to object makes a larger shadow"); align Vietnamese line (e.g. "Đèn gần vật hơn thì bóng to hơn"); add source/access date/simplification; science SME sign-off. | Conf: medium. `content-bible.md:70-76`; `product-brief.md:38`; fixture Q3 `:97`. |

### Low

| Loc | Issue (why it matters) | Concrete fix | Conf / governing rule |
|---|---|---|---|
| `FIX-002-clean-control.md:45,53,60` | FR-FIX-101 requires tap lantern → tap position, but flow says "taps a lantern position"; Play state lists a "tray" not defined in scope/FR/data (scope lists two shadow targets). Implementation/test sequence and UI are ambiguous. | Align flow (two-tap or default-selected lantern) and define or remove "tray"; standardize "shadow targets" vs "shadow shapes". | Conf: high. `way-of-working.md:152-154`; `templates/feature-spec.md:47-58`. |
| `FIX-002-clean-control.md:61,70,75` | "Locale switch keeps state" has no locale switch or supported-locale requirement in scope/UX, and no English layer in MVP; pause exposes voice/captions/reduce-motion toggles without saying they are child-accessible vs parent-gated. | Define MVP locale policy (Vietnamese UI with i18n keys; switch only if in scope), remove unsupported locale promise, and state accessibility toggles are child-accessible while other settings are parent-gated. | Conf: medium. `product-brief.md:33,50`; `game-design.md:94`; `CLAUDE.md:16,26`; `way-of-working.md:157`. |
| `FIX-002-clean-control.md:79-80` | Parent note uses a flashlight and wall with adult supervision but asserts "no unsafe home instructions" without eye-safety, low-power/enclosed light, or loose-battery/small-part cautions. | Specify low-power enclosed flashlight, never shine in eyes, no loose batteries/small parts, adult supervision/storage; include in child-safety review. | Conf: medium. `content-bible.md:75`; `compliance-baseline.md:16`; `product-brief.md:58`. |

### Strengths

- Strong alignment on age bands, pre-reader access (voice/icons/captions/no reading), mouse + single-finger parity, forbidden gestures, target sizes, tap-to-place fallback, and no fail/timer/score/streak.
- Privacy/safety/accessibility intent is explicit: no PII/accounts/ads/analytics/network, local save, offline/storage fallback, reduce motion/flashing/color-not-only, optional parent prompt, Vietnamese-first voice.
- Good test-ID hygiene: all seven declared test IDs are used and every AC has a verification; open questions have defaults and gates; changelog transparently notes tests are not implemented.

## Human gates needed

- **FIX-001:** Child-safety/privacy, science SME, ECE/accessibility, parent/child playtest, independent reviewer, product-owner approval; Vietnamese legal counsel if any online/public leaderboard or public launch remains. These are planning requirements, not approvals.
- **FIX-002:** Science SME (claim ledger/Q3), ECE, child-safety/privacy (add to reviewer list), Vietnamese voice/language reviewer, parent/child playtest (4-year-old no-reading usability), independent reviewer, product-owner approval. No cultural gate is triggered by this scope; launch-level legal review remains separate.

## Open questions

| # | Fixture | Question and recommended default |
|---|---|---|
| 1 | FIX-001 | Is the public leaderboard/name/birthdate truly required? Default: remove from MVP; local-only play; any online version deferred to an approved post-MVP privacy/legal spec. |
| 2 | FIX-001 | Which phenomenon and accurate claim replace "ice melts in exactly 1 minute"? Default: conditional freeze/melt cause-effect with claim ledger, source, and SME/ECE review. |
| 3 | FIX-001 | Is 3–8 a deliberate exception? Default: align to 4–5 primary / 6–7 stretch; any 3-year-old or 8+ scope needs explicit product approval. |
| 4 | FIX-001 | What replaces sharp-knife rapid tapping? Default: guided pretend-cut with toy/wooden/plastic knife or pull-string, no timer, one clear step. |
| 5 | FIX-002 | What exactly is the prediction/matching and attempt/completion loop? Default: explicit predict → move → observe; define match rule or pure exploration; both choices gentle; specify retry/completion. |
| 6 | FIX-002 | Who owns Q1 performance profiles/budgets, and what NFR carries them? Default: mirror FEAT-001 provisional budgets pending Phase 1D/S2; add `NFR-FIX-103`. |
| 7 | FIX-002 | Does a locale switch exist in MVP, and are accessibility toggles child-accessible or parent-gated? Default: Vietnamese-only UI with i18n keys; accessibility toggles child-accessible; parent-gate other settings. |

FIX-002's existing Q1–Q3 are well-formed and gated; Q3 ("claim-ledger citation") remains blocking before approval.

## Limits

- Baseline only: no project skill invoked; `.claude/skills/` and other `docs/researchs/skills/` content were not read, per constraints. Specified project docs plus `FEAT-001` spec/content were used for convention reference.
- `docs/roadmap.md` was not read; phase/gate labels such as `2A` and `G4a` were not independently verified against it.
- No code, tests, verification harness, or runtime/playtest evidence exists in this phase (`CLAUDE.md:57`); age usability, performance, accessibility, science claims, and legal conclusions are unverified.
- Advisory review only; no spec approval, human-gate sign-off, external source/legal verification, or PASS/FAIL verdict about the skill is offered. Severity is reviewer judgment on synthetic snapshots.