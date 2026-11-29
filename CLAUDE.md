# Science Pups

Web/PWA clubhouse game for a 4-year-old, built as an extensible mini-game platform. Design: `docs/features/science-pups-platform/design.md`.

## Documentation layout

Every feature owns a folder under `docs/features/<slug>/`, and all of its artifacts live inside it:

- `design.md` — architecture, UX, data.
- `business-rules.md` — business rules for the feature.
- `use-cases.md` — use cases in Gherkin.
- `test-cases.md` — test case inventory.
- `asset-provenance.md` — asset sourcing, manifest, and release sign-off (platform folder only).

Mini-game extensions own a folder under `docs/game/<slug>/` with the same four artifact types. Platform docs must never duplicate extension documentation; link to `docs/game/<slug>/` for game-specific detail.

Business rules, use cases, and test cases must never live outside their feature or game folder. `.specs/` is temporary task management only (task files, analysis, scratchpad, reports, sub-tasks); never store design docs or product documentation there — link to `docs/features/<slug>/` or `docs/game/<slug>/` instead.

## Delivery

- Deployment, release, rollback, headers, and operations live in `docs/features/science-pups-platform/design.md` §14.
- Asset provenance policy and manifest live in `docs/features/science-pups-platform/asset-provenance.md`.
- Release gate: all GitHub Actions checks green plus the post-deploy smoke in `design.md` §14.6. No secrets in client code.

## Product constraints

- Original characters, names, art, and audio only — no licensed IP (Paw Patrol or otherwise). The repository folder name `paw-patrol-game` is historical and is not a theme direction.
- Local-only data: no accounts, analytics, or network calls at runtime.
- Target user is a pre-reading 4-year-old: no reading required, no fail states, no timers, touch targets 96 px or larger.
- Science-first simulation: each mini-game models a real-world phenomenon. Its main interaction must map to a real cause, its design doc must cite the science and name the simplifications, and no arbitrary arcade mechanic is presented as science (BR-25).