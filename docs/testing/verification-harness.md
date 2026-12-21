---
id: VERIFY-HARNESS
title: "Verification Harness — TDD/ATDD, Gates, Artifacts"
status: draft
version: 2
owner: engineering
last_updated: 2026-12-21
---

# Verification Harness

> First-class project component. **Not implemented yet**; this document defines the target contract. Canonical phase/gate plan: `docs/roadmap.md`. **S0a** bootstraps the environment; **S0b** builds this harness walking skeleton on FEAT-001.

## Principles

- TDD/ATDD: failing test/acceptance first; implement minimal; refactor when green. Bug fix = failing regression test first.
- Deterministic, machine-readable, reproducible; artifacts for every failure.
- Traceability: requirement → acceptance → test/gate → evidence.
- No fake green: scan logs for Godot `SCRIPT ERROR`/unexpected warnings even if exit code is 0.
- Agent is not final judge: independent reviewer + human gates.
- No flaky logic tests; no auto-updating visual baselines.

## Layers

| Layer | Checks | Tooling (planned) | Notes |
|---|---|---|---|
| **L0 Simulation core** | Anchor cases, edge cases, invariants, `step(dt,state)` | Pure GDScript + GUT or GdUnit4, headless | Fast; majority of tests; fixed-step/seed |
| **L1 Integration/content** | Scene wiring, input, save/load, pause/reset, dialogue graph reachability/endings, l10n keys, JSON schema, claim ledger, safety lexicon, asset/license manifest | Headless test runner + validator scripts | No rendering |
| **L2 E2E UI/behavior** | Critical journeys: launch → module → tap/drag → complete → reset/save; parent gate; language/volume | Godot web export + Playwright + debug-only test bridge | Canvas has no DOM selectors; assert semantic state via bridge + screenshot |
| **L3 Visual/perf/a11y** | Screenshot baseline with masks/tolerance; blank/overflow; FPS/load/RAM/bundle; tap targets; captions; reduce motion; flashing | Playwright screenshots + browser metrics; static checks + manual review | Headless cannot render screenshots; use browser or display |
| **L4 Human/independent** | Science accuracy, ECE, culture, child safety, legal/privacy, story quality, fun/art | Checklists + evidence; sign-off ledger | Not fully automatable |

## Harness components (target)

1. **`verify` orchestrator** — one command runs all automated layers, writes `artifacts/<run-id>/report.json`, screenshots/traces/logs, exits non-zero on failure. Planned JSON includes: run metadata (Godot version, commit/build id, seed), per-check status, requirement/test IDs, artifact paths, failure code/message, duration, flake flag.
2. **Deterministic test mode** — `--fixed-fps`, fixed seed, injectable clock, disabled random animations; log seed/version; fixed viewport profiles.
3. **Test bridge (debug/test only)** — minimal JS↔Godot semantic state/commands (`screen`, `module_id`, `sim_state`, `last_error`); disabled/removed in production; no PII. Feature keys:
   - FEAT-001: `float_state`, `water_level`, `tilt`, `cargo_mass`, `clay_shape`, `step`, `hint_tier`.
   - FEAT-004: `step`, `flower_choice`, `cake_choice`, `cut_progress`, `portion_count`, `plate_state`, `lantern_placed`, `hint_tier`.
4. **Log/error scanner** — fail on `SCRIPT ERROR`, `push_error`, unexpected warnings; classify known harmless warnings; never rely only on exit code.
5. **Content validators** — frontmatter/spec lint; JSON Schema; dialogue graph reachability/endings; voice/subtitle manifest; l10n key completeness; safety lexicon; claim ledger; anchor-case fixtures. Planned feature/shared validators: `LINT-L10N-001` (shared l10n keys/captions/no hard-coded strings), `LINT-L10N-TET-001`, `LINT-SAFE-SINK-001` (banned "heavy = sinks" wording + claim-ledger completeness), `LINT-SAFE-TET-001` (banned terms/mechanics + required adult-only cutting line), `LINT-ASSET-TET-001` (asset/license/credit complete, release fails on TBD), `LINT-SEC-001` (shared negative security check: no non-static network calls, no analytics/PII, debug bridge absent in release), `TGT-SINK-001`/`TGT-TET-001` (target/hit-area + spacing audit).
6. **Visual regression** — baseline images, masks for dynamic regions, tolerance; baseline updates require explicit approval; store artifact diff.
7. **Perf/a11y checks** — budgets for load, FPS, RAM, bundle size; target hit areas; captions; contrast; reduce motion/flashes.
8. **Licensing/security checks** — no unknown/paid assets outside plan; credits complete; no analytics/PII; test bridge off in release; no unexpected network calls in MVP.
9. **Flake policy** — logic tests never retried; quarantine + investigate; failure artifacts required; track flake rate.
10. **Independent review** — fresh-context reviewer subagent checks diff/tests/spec compliance; human gates sign evidence.

## Spec linter (`verify --specs` target)

- Validate YAML frontmatter/status/version/URLs.
- Unique IDs; stable references; no broken links.
- Every feature folder has `spec.md`.
- Every approved AC maps to test/human gate; every test maps to AC/FR.
- Changelog updated when behavior changes; no orphan/contradictory spec.

## Planned tooling notes

- **Godot:** latest stable was 4.8 (2026-12-10); test ecosystem examples verified on 4.7.2 (GUT 9.7.1, GdUnit4 6.2.3). Pin a compatible version; validate MCP/plugins before adopting.
- **GUT headless command** (once installed): `godot --headless --path . -s addons/gut/gut_cmdln.gd -gdir=res://test -gexit` after initial import.
- **GdUnit4:** version 6.2.3 rejected plain `--headless` in one test; `--ignoreHeadlessMode` may be needed — verify per version.
- **Bot run:** `godot --headless --path . --fixed-fps 60 --quit-after 600 -- --bot` with bot autoload exiting non-zero on failure.
- **`--write-movie`** requires a display/rendering; headless crashed in one Godot 4.7.2 test — prefer web export + Playwright for visual evidence.
- **MCP:** community servers (e.g., Coding-Solo/godot-mcp, slangwald/godot-mcp, IvanMurzak/Godot-MCP) can help interactive run/screenshot/scene edits; **not CI source of truth**; review/pin/localhost/auth/security.

## Agent loop

1. Read approved spec + AC + tests; write/update failing tests first.
2. Implement minimal change; run `verify`.
3. On failure: read JSON/artifacts, reproduce, add regression test, fix, rerun.
4. Independent reviewer checks diff/spec compliance/edge cases.
5. Human gates sign where required; update traceability/changelog.
6. Cap loops; stop/escalate on ambiguity, visual judgment, legal/safety.

## Human gates and non-automatable items

Fun/enjoyment, “not scary,” cultural nuance, science expert sign-off, child safety/legal, art direction, playtest with children (consent, no PII).

## S0a — Environment bootstrap acceptance (Phase 1B)

- Fresh clone can follow `docs/development-environment.md` to get the pinned Godot version, test runner, Playwright/browser, and export setup.
- `godot --version` matches pin; `--headless --import` is clean; sample headless test passes; web export builds; Playwright opens the build, sees canvas, captures screenshot, reports no console errors.
- One deliberate failing test proves non-zero exit + report/artifacts.
- Repo hygiene: cache ignored, no secrets/personal paths, tool/plugin licenses recorded.

## S0b — Verification harness walking skeleton acceptance (Phase 1C)

- `verify` runs L0–L2 on one pilot module (FEAT-001 Sink & Float) and returns JSON/exit code/artifacts.
- FEAT-004 (Góc Tết Nhỏ) reuses the same harness components; its L1/L2/L3 validation coverage is added at Phase 2C before release.
- One anchor-case unit suite, one content/story validator, one Playwright web E2E flow via debug-only test bridge, log scanner, spec linter.
- Deliberate red→green demonstration recorded; failure artifacts captured; log scanner catches `SCRIPT ERROR` even if Godot exits 0.
- Documented exact commands + pinned tool versions in this file and `docs/development-environment.md`.

## Changelog

- 2026-12-21 — v2: added feature test-bridge key lists, named content/target/security validators (`LINT-SAFE-SINK-001`, `LINT-SAFE-TET-001`, `LINT-ASSET-TET-001`, `LINT-SEC-001`, `TGT-SINK-001`, `TGT-TET-001`), and FEAT-004 Phase 2C harness coverage note per C3 review decisions.