# Child Safety & Privacy Review — Output Contract

Use the structure in `SKILL.md`. This reference expands the template, verdicts, and examples.

## Template

```markdown
## Child Safety & Privacy Review — <FEAT-ID / artifact>

**Verdict:** no blockers found in scope | needs changes | blocked
**Scope:** <files reviewed/status; phase, market, age bands; data/online/commerce elements found>
**Inputs read:** <paths; missing inputs>
**Spooky/aggression intensity:** <0–3; per-element note>
**Findings:** High/stop: n · Medium: n · Low: n

### Stop items / High
- **[SAFE-H-01]** `file:line` — **Risk:** <S1–S7 category + concrete scenario>.
  - **Rule/source:** <project doc § or verified source ID>.
  - **Why it matters:** <child safety/privacy/legal consequence>.
  - **Safe fix:** <remove/replace/gate/evidence>.
  - **Confidence:** high | medium | low.

### Medium / Low
- ...

### Required human gates
- Legal counsel / child-safety/privacy / ECE / cultural+folklorist / playtest — why; this review does not sign.

### Open questions / human decisions
- <blocking/non-blocking; default>

### Limits of this review
- <unread artifacts; not legal advice; no compliance certification; advisory only>
```

## Verdicts

- `no blockers found in scope`: no High/stop items in reviewed scope. **Not approval** and not a compliance finding; human gates still apply.
- `needs changes`: one or more High/Medium findings.
- `blocked`: required inputs missing, unresolved legal/scope/market decision, or safety review impossible without a human ruling.

## Severity

| Severity | Use when | Examples |
|---|---|---|
| High / stop item | S1/S2 harm or intensity 3; realistic blade or unsafe real-world instruction; child PII/accounts/birthdate/photo/voice; ads/tracking/analytics SDK; free chat/voice/UGC/strangers; IAP/loot boxes/dark patterns; public leaderboard/streak; missing parent gate on protected action; sacred gamification/culture misrepresentation; false compliance/legal claim; unlicensed AI/ungated external link; omitted child-safety/legal gate. | Immediate fix/removal + escalation. |
| Medium | Material ambiguity/incomplete safeguard. | Unclear gate-vs-consent boundary; weak gate (math-only sole proof); retention/provenance gap; vague home-extension caution; source/reviewer gap; unclear target-market/rating. |
| Low | Clarity/consistency/optional improvement. | Wording/polish/structural clarity. |

## Spooky/aggression intensity

| Level | Meaning | Allowed? |
|---|---|---|
| 0 | None; warm friendly content | Default; required for Tết/non-spooky. |
| 1 | Friendly pretend/costume/lantern; no threat | Only where project explicitly allows; still no S1/S2. |
| 2 | Project-defined opt-in mild spooky (never jump scares, threats, sudden loud sounds, gore, weapons, dark isolation) | Only if project spec permits and human review signs; not Tết. |
| 3 | Forbidden harm/threat/exploitation | Stop item. |

Any S1/S2 element is a stop item even if labeled level 1.

## Calibration examples

**High/stop — jump scare and sudden loud sound**

> `SAFE-H-01` `spec.md:44` — **Risk:** S1; a ghost jumps out with a sudden loud scream when the child taps the lantern.
> **Rule/source:** `docs/content/content-bible.md` safe-spooky forbidden list; `docs/game-design.md` Spooky levels; `docs/content/art-audio-direction.md` (no sudden loud stings).
> **Why it matters:** For a 4–6-year-old, a jump scare and sudden loud sound can cause distress and violates the project's no-fear rules.
> **Safe fix:** Remove the jump scare/scream; use a friendly peeking ghost with soft chime and child-initiated reveal; keep Spooky 0 or approved Level 1/2 within limits.
> **Confidence:** high.

**High/stop — realistic blade**

> `SAFE-H-02` `content.md:58` — **Risk:** S1; the child uses a sharp chef's knife to cut bánh chưng.
> **Rule/source:** `docs/content/content-bible.md` §Small Culture Corner; `docs/content/art-audio-direction.md` (no realistic sharp blades; pretend cutting only; real-world cutting adult-only).
> **Why it matters:** Models an unsafe real-world action and violates Tết/child-safety rules.
> **Safe fix:** Replace with guided pretend cutting using a toy/wooden/plastic knife or pull-string; add "ở nhà, người lớn mới cầm dao thật"; add child-safety review.
> **Confidence:** high.

**High/stop — PII and third-party analytics**

> `SAFE-H-03` `spec.md:57,63` — **Risk:** S3; child name/birthdate/photo/voice collected; third-party ad/analytics SDK shares device ID.
> **Rule/source:** `docs/compliance-baseline.md` non-negotiable commitments/red flags; `docs/product-brief.md` out-of-MVP.
> **Why it matters:** Child PII/accounts/tracking are explicit MVP red flags and trigger COPPA/PDPL/legal review; devices/identifiers can be personal information.
> **Safe fix:** Remove collection/accounts/photo/voice/SDK; use local avatar + curated name; if data/online is truly desired, stop and create a separate approved spec with privacy/legal/child-safety review.
> **Confidence:** high.

**Medium — unclear parent gate boundary**

> `SAFE-M-01` `spec.md:81` — **Risk:** S3; pause exposes settings/parent toggle, but spec does not say which controls are child-accessible vs parent-gated.
> **Rule/source:** `docs/compliance-baseline.md` (parent gate for settings/external links/purchases); `docs/game-design.md` parent gate.
> **Why it matters:** A child may reach settings without a gate, or accessibility controls the child needs may be blocked.
> **Safe fix:** Classify controls: child-facing pause/audio/captions vs parent-gated settings/preferences; add AC/E2E.
> **Confidence:** medium.

**Not a finding**

- A deferred Phase 4B online feature described with invite-only/no chat and gates is not an MVP violation.
- A friendly smiling ghost at Spooky 0 without jump scare/threat is not automatically S1; flag only with evidence/playtest question.
- A draft placeholder asset is not an unlicensed final asset if the manifest marks it pending and production is gated.

## Deduplication and counting

- Counts in the header match bullets. One underlying risk = one finding; list all lines/IDs inside it.
- Do not split "PII + leaderboard" into two Highs if it is one feature with one fix; do not merge unrelated S1 and S3 issues.
- Include strengths/keep briefly; do not pad.