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

Business rules, use cases, and test cases must never live outside their feature or game folder. `.specs/` is a temporary working area — nothing in it is durable. Tasks and sub-tasks are work orders: keep them while a task is active (draft/todo/in-progress), and once it is done and its decisions, playtest records, and acceptance criteria are captured in durable docs and tests, delete the task file and its sub-task folder. Scratchpads, analysis files, and reports are ephemeral and must never be committed. Durable artifacts (docs, skills, README, code) must not reference `.specs/` paths; cite the relevant skill or link to `docs/features/<slug>/` or `docs/game/<slug>/` instead. Git history retains deleted tasks when they were committed. Never store design docs or product documentation there.

## Delivery

- Deployment, release, rollback, headers, and operations live in `docs/features/science-pups-platform/design.md` §14.
- Asset provenance policy and manifest live in `docs/features/science-pups-platform/asset-provenance.md`.
- Release gate: all GitHub Actions checks green plus the post-deploy smoke in `design.md` §14.6. No secrets in client code.

## Product constraints

- Original characters, names, art, and audio only — no licensed IP (Paw Patrol or otherwise). The repository folder name `paw-patrol-game` is historical and is not a theme direction.
- Local-only data: no accounts, analytics, or network calls at runtime.
- Target user is a pre-reading 4-year-old: no reading required, no fail states, no timers, touch targets 96 px or larger.
- Science-first simulation: each mini-game models a real-world phenomenon. Its main interaction must map to a real cause, its design doc must cite the science and name the simplifications, and no arbitrary arcade mechanic is presented as science (BR-25).