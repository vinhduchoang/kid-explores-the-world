# SYNTHETIC FIXTURE — NOT A PROJECT SPEC

---
id: FEAT-9Z1
title: "Lantern Library Preview"
status: draft
version: 1
last_updated: 2026-01-10
requirements: [FR-01, FR-02, NFR-01]
acceptance: [AC-01, AC-02]
tests: [E2E-9Z-01]
---

**Status:** approved — ready to build.

# Lantern Library Preview

## Outcome

A child reads the lantern name on the shelf and taps a lantern to hear its story. The
activity is offline-first and calm.

## Scope

The activity takes **3 steps**: choose a lantern, place it on the shelf, hear its story.

## Functional requirements

- **FR-01 (MUST)** — The child drags a lantern from the tray to the shelf to choose it.
- **FR-02 (MUST)** — After the lantern is placed, the story plays and progress is saved.

## Non-functional requirements

- **NFR-01 (MUST)** — Works offline; no runtime network calls; no child PII.

## Acceptance criteria

- **AC-01** — The activity works well for children.
- **AC-02** — The child drags or taps a lantern, hears the story, progress saves, and offline works.
- **AC-03** — Reset returns to the start state.

## User stories

- As a child, I drag a lantern to the shelf and hear a story.
- As a parent, I can play alongside my child.

## Open questions

None.
