---
id: DESIGN-FEAT-001
title: "FEAT-001 Bến Thuyền Nổi — Phenomenon Model & Save Design"
status: draft
version: 1
owner: engineering
feature: FEAT-001
related: [FEAT-001, FEAT-001-CONTENT, INTERACTION-RULES, VERIFY-HARNESS, SCHEMA-FEAT-001-MATERIAL-TABLE, SCHEMA-FEAT-001-ANCHOR-CASES, SCHEMA-FEAT-001-SAVE]
last_updated: 2026-12-21
---

# DESIGN-FEAT-001 — Phenomenon Model & Save Design

## Context and goals

Defines the deterministic 2D sink/float model, concrete anchor fixtures, save/checkpoint contract, test bridge, and measurement contract referenced by `spec.md` FR-001/FR-004 and `content.md`. **All numeric values below are placeholders pending science SME sign-off (`MAN-SCI-001`); tests MUST use the approved table.**

## Non-goals

- Full fluid dynamics/CFD, surface tension, splash/evaporation, exact boat geometry, timed physics puzzles, or real-world hazardous experiments.

## Proposed design

### 1. State and inputs

- Units: grams (g), cubic centimeters (cm³), g/cm³. Fluid is water with `rho_water = 1.0 g/cm³` placeholder.
- Free-object state: `object_id`, `density_g_cm3`, `volume_cm3`, `mass_g = density * volume`, `anchor_outcome`.
- Clay state: `clay_mass_g = 120`, `ball_volume_cm3 = 60`, `boat_max_displaced_volume_cm3 = 180` (placeholder).
- Cargo state: `cargo_unit_mass_g = 20` per unit; `cargo_ids[]`; total cargo mass = `20 * count`.
- Boat total mass: `m_total = clay_mass_g + cargo_mass_g`.
- Boat buoyant capacity mass: `capacity_mass_g = rho_water * boat_max_displaced_volume_cm3 = 180` placeholder.
- Derived display feedback: `water_level` normalized 0..1 from `displaced_volume_cm3 / boat_max_displaced_volume_cm3` when floating, clamped 0..1; `tilt` normalized -1..1 from cargo placement imbalance (0 when balanced/empty).

### 2. Rules (deterministic, evaluated on placement)

- **Free object floats** if `density <= rho_water + tolerance_density` (placeholder `tolerance_density = 0.02 g/cm³`); otherwise sinks. Boundary within tolerance renders floating (no anchor case uses boundary equality).
- **Clay ball:** solid ball floats only if `clay_mass_g <= rho_water * ball_volume_cm3 + tolerance_g` (placeholder `tolerance_g = 1.0 g`); with placeholder values `120 > 60` → sinks.
- **Clay boat:** floats if `m_total <= capacity_mass_g + tolerance_g`; sinks when `m_total > capacity_mass_g + tolerance_g`. With placeholders: 0–3 cargo (120/140/160/180 g) floats; 4 cargo (200 g) sinks.
- **Same-mass contrast:** ball and boat share `clay_mass_g`; shape changes `max_displaced_volume_cm3` (60 vs 180), so ball sinks and empty boat floats.
- **Displaced volume:** when floating, `displaced_volume_cm3 = m_total / rho_water`; when sinking, boat settles at bottom and `water_level` shows max displaced volume. Visual water-level/tilt animation moves toward target over `step(dt, state)` at a fixed rate; the **semantic outcome is computed immediately** so results are deterministic regardless of frame rate.
- No “mass alone determines sinking”: rules use density/volume/shape/capacity.

### 3. Anchor fixtures (placeholders until `MAN-SCI-001`)

| Test ID | Object | Mass (g) | Volume (cm³) | Max displaced (cm³) | Fluid density | Expected | Note |
|---|---|---:|---:|---:|---:|---|---|
| UT-SIM-001 | Cork cube (`SINK-OBJ-001`) | 20 | 80 | — | 1.00 | Floats | Density 0.25; displaces 20 cm³ |
| UT-SIM-002 | Clay ball (`SINK-OBJ-002`) | 120 | 60 | — | 1.00 | Sinks | Density 2.00 |
| UT-SIM-003 | Clay open boat (`SINK-OBJ-003`) | 120 | — | 180 | 1.00 | Floats | Same mass as ball; empty displaced 120 cm³ |
| UT-SIM-004 | Clay boat + 4 cargo units (`SINK-OBJ-004`) | 120 + 80 cargo | — | 180 | 1.00 | Sinks | 3 cargo (180 g total) floats at capacity; 4 cargo (200 g) sinks |

- Material/object table and anchor fixtures conform to `docs/specs/schemas/feat-001-material-table.schema.json` and `feat-001-anchor-cases.schema.json`.
- Wood block/metal coin are stretch-only optional cases (reviewed with SME, not in MVP tray) per `content.md`.

### 4. Save/checkpoint and reset

- Save schema: `docs/specs/schemas/feat-001-save.schema.json`. Save triggers: after each completed placement/prediction/choice change, after clay shape change, after cargo add/remove, and after step completion; write atomically; include `schema_version`.
- Reset restores initial state: `step="intro"`, no placed object, `prediction=null`, `clay_shape="none"`, `cargo_ids=[]`, `water_level=0`, `tilt=0`, `hint_tier=0`, `completed=false`; preferences (volume/captions/reduce-motion/locale) persist.
- Mid-step restore: restore last completed semantic step; restart any incomplete animation from its deterministic target. Pause during audio resumes from the start of that line (no partial-audio dependency).
- Storage denied/unavailable → in-memory temporary session + visible temporary-session notice; no crash.

### 5. Test bridge and determinism

- Debug-only bridge keys: `float_state`, `water_level`, `tilt`, `cargo_mass`, `clay_shape`, `step`, `hint_tier` (no PII; absent/disabled in release build).
- Deterministic mode: fixed FPS/seed, injectable clock, animations skippable to target, fixed viewport profiles; tests assert bridge state + artifacts.
- Target/reduce-motion behavior: default float bob/tilt animation; reduce-motion uses static float, stepped water level, no spinner rotation/bounce/confetti; cause-effect remains visible.

### 6. Performance/measurement contract

- `PERF-SINK-001` on named profiles (pending S2 values): desktop web 1280×720 DPR1, tablet web 1024×768 DPR2, mobile web 390×844 DPR2; metrics: cold/warm load, FPS low/typical, RAM, bundle size; `perf.json` artifact. Current targets remain NFR-001; RAM/bundle budgets confirmed at S2/G4a.

## Error handling and edge cases

- Rapid taps ignored while a non-skippable animation lock is active; drag cancel returns item to origin with soft feedback; invalid drop returns to origin + gentle hint; tap empty area/again cancels selection; out-of-bounds state is clamped to valid tray/tank; missing audio file → caption shown; locale switch keeps state.

## Security/privacy

- No network calls, accounts, ads/analytics, PII, or child voice; bridge debug-only; `LINT-SEC-001` negative check.

## Testing and verification

- L0: UT-SIM-001..004; L1: IT-SAVE-001, LINT-L10N-001, LINT-SAFE-SINK-001, LINT-SEC-001; L2/L3: E2E-SINK-001/002/004/005/006/007, VIS-SINK-001/002, TGT-SINK-001, PERF-SINK-001; L4: MAN-SCI-001, MAN-ECE-001, MAN-SAFE-001, MAN-PLAY-SINK-001, MAN-VOICE-SINK-001.

## Alternatives considered

- Full physics engine/CFD — rejected for MVP (cost, determinism, no learning gain).
- Saving only step index — rejected; cannot restore cargo/water-level deterministically.

## Open questions

1. Confirm placeholder densities/masses/capacity/tolerances and approved sources with Science SME (`MAN-SCI-001`).
2. Confirm named profiles/RAM/bundle budgets at S2/G4a.

## Changelog

- 2026-12-21 — v1 created per C3 review decisions: concrete deterministic model, anchor fixture table, save schema, bridge keys, performance contract.