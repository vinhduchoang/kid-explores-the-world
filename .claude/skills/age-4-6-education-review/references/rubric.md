# Age 4–6 Education Review — Detailed Rubric

Use with `SKILL.md`. Check IDs are for reviewer traceability; project docs win over this rubric.

## A. Audience and band

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| AGE-A1 Band explicit | Spec states 4–5 primary / 6–7 stretch; no unapproved 3-year-old or 8+ scope; modes (solo/parent co-play) stated. | Frontmatter `age_bands`, context, playtest plan. | High if wrong/unapproved audience; Medium if unclear. |
| AGE-A2 Duration/steps | Activity length and step count match the band and stated 4–5 step limit; pause/break/segmentation exists for longer sessions. | Scope, flow, UX, playtest plan; compare `docs/game-design.md` age table. | Medium; High if 4–5 flow cannot plausibly be completed with hints. |
| AGE-A3 Solo + co-play | Child can complete solo; parent co-play is optional and does not gate progress. | Flow/FR/AC; test/playtest. | High if parent required; Medium if unclear. |
| AGE-A4 Approved scope | Topic/module is in the approved MVP/roadmap module map or is explicitly proposed as a product/roadmap change; don't review out-of-scope content as if approved. | Spec/roadmap/product-brief; module map. | Medium/High depending on scope risk; flag as owner decision. |

## B. Pre-reader access and language

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| AGE-B1 No reading required | Every instruction/step has voice-over + icon/visual demonstration + caption; text is optional; AC verifies completion without reading. | Search for "read", text-only instruction, "type", "tap Next after reading". | High if core step relies on text. |
| AGE-B2 Vietnamese child copy | Short, concrete, natural Vietnamese; no idioms that fail translation; abstract terms ("mật độ", "quang hợp") kept in parent/educator notes; address register consistent. | Child-facing lines vs `docs/content/content-bible.md` tone rules. | Medium; High if text is incomprehensible/unusable. |
| AGE-B3 Captions/audio fallback | All speech captioned; missing audio falls back to captions; captions match script; no essential info sound-only. | Voice manifest/narrative/UX states. | Medium; High if no captions/voice path. |
| AGE-B4 Visual/icon support | Icons/demonstration match the action; no ambiguous icon-only instruction; pre-reader can tell what to do. | Storyboard/scene notes. | Medium (flag as playtest question if visual not available). |

## C. Developmental fit and cognitive load

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| AGE-C1 One concept/verb per step | Each step has one primary action and one main idea; no hidden multi-step planning for 4–5. | Number verbs/choices per step. | Medium; High if overload blocks completion. |
| AGE-C2 Concrete cause-effect | Cause and effect are observable visually/audibly, not only explained in words; no abstract mechanism required. | Scene/feedback description. | Medium. |
| AGE-C3 Choices/load | Choices are 2–3 pictures/options, not many simultaneous controls or dense text; working-memory load minimized. | Flow/UX; compare age guidance. | Medium; High if 4–5 cannot hold the task. |
| AGE-C4 6–7 stretch | Stretch adds steps/choices/text-read-aloud/portions without adding motor precision or timing pressure. | Band-specific requirements/tests. | Low–Medium. |

## D. Scaffolding and pacing

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| AGE-D1 Hints | 3-tier hints: subtle pulse → demonstration → parent question; triggers/timing and escalation defined; not just "gentle hint". | Spec/UX/AC/playtest. | Medium; High if core flow unusable without hints. |
| AGE-D2 Placement support | Ghost outlines/previews, tap-to-place fallback, forgiving drop, snap/return-to-origin; one clear target. | Interaction rules §4; scene/UX. | Medium; High if core step requires precision drag. |
| AGE-D3 Feedback/retry | Immediate, calm, specific feedback; wrong/invalid action returns with hint; no dead end; reset/undo available. | Flow/UX/edge cases. | Medium; High if trap/dead end or shaming. |
| AGE-D4 Pause/reset/exit | Child or parent can pause, reset, return to map; state recovers calmly; no forced continuation. | UX states/AC. | Medium. |

## E. Learning design

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| AGE-E1 Observable objective | Learning/cultural objective is observable/assessable through child action or one-sentence explanation, not "understands X". | Content objectives/AC. | Medium; High if no objective or untestable claim. |
| AGE-E2 Loop | Predict → test/observe → explain → transfer present (or culture-corner multi-step exception per project docs); active child manipulation. | Content/flow. | Medium. |
| AGE-E3 Misconceptions | Misconceptions named; child-friendly simplification is accurate and labelled; no misleading anthropomorphism; science/culture claims go to SME/reviewer. | Claim ledger/content notes. | Medium; High if known misconception is taught or claim unsafe. |
| AGE-E4 No rote quiz/score | No quiz drill, grade, score, streak, or assessment pressure; explanation is short (5–8s voice per project design). | Flow/feedback/AC. | High if scored/failed. |

## F. Emotional safety and parent co-play

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| AGE-F1 No fear/shame | No jump scares, threats, sudden loud sounds, dark isolation, shaming, "wrong", "try harder", negative comparison, or forced bravery; child controls participation. | Script, visuals, audio notes, feedback. | High for any shaming/fear/fail pressure; Medium for ambiguous tone. |
| AGE-F2 Calm completion | Warm, calm completion with no FOMO/streak/timer/score; reset/return available. | Completion state/AC. | Medium. |
| AGE-F3 Parent co-play | Prompts optional, open-ended, child-led; parent is co-predictor/storyteller/connector, not answer-giver; no requirement to sit/guide every step. | Parent prompts/UX. | Medium; High if parent takeover required. |
| AGE-F4 Home extension | Safe, adult-supervised, no fire/boiling water/hot oil/knives/small parts/water unattended; parent note clear. | Parent prompts/content notes. | High if unsafe. |

## G. Playtest protocol

| Check | What to verify | Evidence prompt | Typical severity |
|---|---|---|---|
| AGE-G1 Consent/no PII | Consent/assent, no names/birthdates/faces/voices/child data, child can stop; no recording without explicit approval. | Playtest plan/protocol. | High if missing/unsafe. |
| AGE-G2 Sample/gate | Participant count and band align with current project gate docs: owner decision 2026-12-21 — **4–5 children, counted per child (not per family)**; parents may accompany. Flag any remaining doc conflict. | Playtest plan vs `docs/content/content-bible.md`/`docs/roadmap.md`. | Medium; High if gate evidence cannot be produced. |
| AGE-G3 Measures | Comprehension ("Con làm gì? Vì sao? Nếu…?"), fun, frustration, no-fear, parent value, no-reading completion; not just "did they like it?". | Protocol/questions. | Medium. |
| AGE-G4 Evidence | Observation notes/rubric/artifact, limitations, small-sample caution, no PII. | Protocol/report template. | Medium. |
| AGE-G5 Human gates | ECE, child-safety, science/culture, playtest gates named; no "ECE-reviewed" claim before a real human signs. | Spec reviewers/tests/open questions. | High if omitted/false claim. |

## H. Finding quality gate

- Exact `file:line` + governing project rule/verified source.
- One underlying issue per finding; merge duplicates.
- Impact stated for 4–6 (not generic "bad UX").
- Fix is concrete and within scope; does not edit the file.
- Uncertain developmental claims → playtest question/open question, not asserted fact.
- No invented studies, reviewer names, or "expert-reviewed" claims.
- Check for these false-positive traps: treating a draft's unimplemented tests as a defect; inventing a numeric sample size; calling an entire age band incapable based on one milestone; demanding reading-free for parent-only notes; treating a visual-not-yet-produced item as a defect without noting it is a draft/plan.