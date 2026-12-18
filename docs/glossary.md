---
id: GLOSSARY
title: "Glossary & Domain Model"
status: draft
version: 1
owner: project
last_updated: 2026-12-18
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
| **Age bands** | MVP core 4–5 and 6–7; stretch 7–8; 8+ not MVP core |
| **Parent co-play** | Same-device mode where a parent is co-predictor/storyteller/real-world connector |
| **Parent gate** | Adult-check gate before settings, purchases, external links, or invites; not the same as legal parental consent |
| **Safe spooky** | Friendly, cute, comedic festival aesthetics; never threatening/scary |
| **Spooky level** | 0 (default: no spooky elements), 1 (gentle costumes/lanterns), 2 (explicit opt-in mild spooky) |
| **MVP** | Web-first PWA, 3 modules + culture corner, solo + parent co-play, no live online, no console, $0 cash priority |
| **Vertical slice** | Small end-to-end slice proving architecture, content, UX, verification, and art pipeline |
| **Learning module (MVP candidates)** | Sink & Float Harbor (FEAT-001), Shadow Play, Melting & Freezing Lab; next Sound Workshop; Little Tết Market after cultural review |
| **PWA** | Progressive Web App; installable, offline-capable web build |
| **CC0 / CC-BY / OFL** | Asset/font licenses; CC0 preferred, CC-BY requires attribution, OFL requires license notice |
| **VPC** | Verifiable parental consent (COPPA); separate from a parental gate |
| **DPIA / TIA** | Vietnam PDPL data processing/transfer impact assessments |