---
id: GLOSSARY
title: "Glossary & Domain Model"
status: draft
version: 5
owner: project
last_updated: 2026-12-19
---

# Glossary & Domain Model

| Term | Definition |
|---|---|
| **Research report** | Phase 0 deep research at `docs/researchs/phase-0-deep-research.md`; reference, not the implementation contract |
| **Feature** | A user-visible capability or module with its own `FEAT-xxx` spec |
| **Module** | A learning/play unit (e.g., Sink & Float) implemented as a feature/module spec |
| **Spec** | Source-of-truth document for behavior/content/architecture; status `draft/review/approved/implementing/verified/deprecated` |
| **FR / NFR** | Functional / non-functional requirement with a stable ID |
| **AC** | Acceptance criterion (Given/When/Then or equivalent) with a stable ID |
| **Anchor case** | A small, authoritative input→expected-output case used to validate simulation accuracy/behavior |
| **Claim ledger** | Per-module table of scientific/cultural claims, sources, simplifications, reviewer sign-off |
| **Simulation core** | Pure GDScript logic (`step(dt, state)`) independent of Godot scene tree; unit-testable headless |
| **Test bridge** | Debug/test-only JS↔Godot bridge exposing minimal semantic state/commands for E2E tests; absent from production build |
| **Verification harness** | All automated checks, `verify` orchestrator, artifacts, log scanning, visual/perf checks, human-gate evidence |
| **Human gate** | Review that cannot be fully automated: science, ECE, culture, child safety, legal, fun/art |
| **TDD / ATDD** | Test-driven / acceptance-test-driven development: failing test first, then implementation |
| **Spec drift** | Code/tests/behavior diverging from the approved spec; forbidden |
| **Traceability** | Requirement → acceptance criterion → test/gate → evidence → status mapping |
| **Age bands** | MVP core 4–6; design bands 4–5 (pre-reader) and 6–7 (early reader, 7 stretch); 8+ not MVP core |
| **Parent co-play** | Same-device mode where a parent is co-predictor/storyteller/real-world connector |
| **Parent gate** | Adult-check gate before settings, purchases, external links, or invites; not the same as legal parental consent |
| **Small Culture Corner** | Small seasonal cultural vignette in the festival map — not a full learning module; MVP pilot is `FEAT-004` “Góc Tết Nhỏ” (1 scene, 5 interactions / at least 4, 5–8 min) |
| **Motorically simple × cognitively rich** | Design rule: keep input easy (tap/local/large targets) while making content rich through transformation chains, choices, cause-effect, voice/visuals; see `docs/design/interaction-design-rules.md` |
| **Tap-to-place** | Mandatory fallback: tap item then tap target; drag is optional; ghost outlines/snap/return-to-origin |
| **Transformation chain** | Multi-step pattern Observe/Choose → Prepare → Transform → Arrange → Present (e.g., cut 4/8 portions → plate → table) |
| **Language-rich layer** | Post-MVP/deferred optional Vietnamese–English vocabulary exposure in context via a separate word-peek audio/caption interaction; no drill/assessment/reading requirement; not in MVP |
| **English word peek** | Post-MVP/deferred optional child/parent tap that plays one English word and shows its caption; never auto-played; parent-toggleable |
| **Language-learning expansion (Option B)** | Post-MVP/deferred dedicated language curriculum (phonics/reading/writing/speech); decision after real child usage; requires separate spec/reviewers/budget |
| **Safe spooky** | Friendly, cute, comedic festival aesthetics; never threatening/scary |
| **Spooky level** | 0 (default: no spooky elements), 1 (gentle costumes/lanterns), 2 (explicit opt-in mild spooky) |
| **MVP** | Web-first PWA, 3 core modules + **Small Culture Corner (FEAT-004 Góc Tết Nhỏ)**, solo + parent co-play, no live online, no console, $0 cash priority |
| **Vertical slice** | Small end-to-end slice proving architecture, content, UX, verification, and art pipeline |
| **Learning modules (MVP scope)** | Sink & Float Harbor (FEAT-001), Shadow Play, Melting & Freezing Lab; MVP also includes Small Culture Corner Góc Tết Nhỏ (FEAT-004); Sound Workshop next after MVP; full “Chợ Tết Nhỏ (Little Tết Market)” post-MVP after cultural review |
| **PWA** | Progressive Web App; installable, offline-capable web build |
| **CC0 / CC-BY / OFL** | Asset/font licenses; CC0 preferred, CC-BY requires attribution, OFL requires license notice |
| **VPC** | Verifiable parental consent (COPPA); separate from a parental gate |
| **DPIA / TIA** | Vietnam PDPL data processing/transfer impact assessments |

## Changelog

- 2026-12-19 — v2: added language-layer terms; v3: marked language terms post-MVP, added Small Culture Corner, aligned age-band taxonomy; v4: updated Small Culture Corner to five interactions / 5–8 min; v5: added interaction-rule terms.