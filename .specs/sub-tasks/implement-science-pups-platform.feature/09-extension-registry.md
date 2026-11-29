# Step 09: Extension Registry (Manifest Schema, Discovery, Globs, Loader)

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 2
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `02-contract-types-geometry`, `05-content-validation`
**Parallel with:** `07-storage-layer`
**Note:** None

**Goal:** Implement folder-per-game discovery with Zod-validated manifests, quarantine of invalid extensions, deterministic ordering, enabled filtering, and lazy code loading — so adding a valid game folder requires zero shell or registry edits (BR-1, BR-3, BR-4; CK-1, CK-3, CK-37).

Implement:
- `src/platform/registry/manifestSchema.ts`: Zod 4 `strictObject`:
  - `id`: `/^[a-z][a-z0-9-]*$/`.
  - `title` and `blurb`: `BilingualText` objects with non-empty `display` and `mother`.
  - `icon`: non-empty string.
  - `accent`: `/^#[0-9a-fA-F]{6}$/`.
  - `version`: non-negative integer.
  - `targetWordIds`: array of non-empty strings, 6-8 items, unique.
  - Export `parseManifest(value)` returning a discriminated result with field-level issues.
- `src/platform/registry/discovery.ts` (pure, no `import.meta.glob`):
  - Input `{ manifests: Record<string, unknown>; loaders: Record<string, () => Promise<unknown>>; fixtureMode?: boolean }`.
  - `folderOf(path)` = second-to-last path segment.
  - Effective folder ID: in normal mode the folder must equal `manifest.id`; in `fixtureMode`, strip one leading `_` from the folder before the equality check so `_fixtures-broken` can carry the valid id `fixtures-broken`. Production never passes `_` folders.
  - Safe-parse every manifest; require a matching loader; require every `targetWordIds` entry to resolve in the lexicon; quarantine failures with `{ folder, reason, issues }` and a dev log.
  - Sort accepted games by `manifest.id` for stable hub ordering; duplicate effective IDs quarantine the later entry.
- `src/platform/registry/glob.ts` (the only file allowed to call `import.meta.glob`):
  - `import.meta.glob('../../games/[!_]*/manifest.ts', { eager: true, import: 'default' })`.
  - `import.meta.glob('../../games/[!_]*/index.ts', { import: 'default' })`.
  - When `import.meta.env.VITE_E2E === '1'`, also glob `../../games/_*/manifest.ts` and `../../games/_*/index.ts` and merge with `fixtureMode: true`.
  - Export `discoveredGames = discoverGames({ manifests, loaders, fixtureMode })`.
- `src/platform/registry/registry.ts`:
  - `createRegistry(discovered)` → `{ catalogue, quarantined, loadGame(id, enabledIds) }`.
  - `catalogue(enabledIds?)` filters by enabled IDs and preserves deterministic order.
  - `loadGame(id)` must (a) refuse disabled/unknown IDs without invoking the loader, (b) invoke the lazy loader, (c) verify the default export is `{ mount, unmount }` functions, and (d) return `MiniGame = { manifest, module }`.
  - No static game imports and no game-ID literals.

Fixtures in `src/platform/registry/__fixtures__/` (synthetic records only, not real game folders):
- valid manifest; missing field; duplicate letter-block; id/folder mismatch; 5 and 9 target words; unknown word ID; loader missing; invalid accent; non-bilingual title.

Tests:
- `src/platform/registry/discovery.test.ts`: valid records accepted; each invalid fixture quarantined with a reason; valid games remain; deterministic order; `_` fixture only accepted in `fixtureMode`; duplicate IDs rejected.
- `src/platform/registry/registry.test.ts`: disabled loader is never invoked; unknown ID throws/returns a typed error; module shape check rejects a bad export; enabled catalogue is stable.
- `src/platform/registry/manifestSchema.test.ts`: valid passes; missing required field yields a field-level issue; 5/9 words fail; duplicate words fail; non-hex accent fails.

#### Expected Output

- `src/platform/registry/manifestSchema.ts`
- `src/platform/registry/discovery.ts`
- `src/platform/registry/glob.ts`
- `src/platform/registry/registry.ts`
- `src/platform/registry/__fixtures__/` synthetic records
- `src/platform/registry/{manifestSchema,discovery,registry}.test.ts`

#### Success Criteria

- [X] Adding a valid game folder is discovered solely through the glob + discovery adapter; no shell/registry edit and no game-ID literal is needed
- [X] Invalid manifests are quarantined with a dev log and excluded while valid games remain in the catalogue
- [X] The effective folder ID must equal the manifest ID (except the documented E2E `_fixture` prefix rule)
- [X] Disabled games are filtered and their lazy loader is never invoked
- [X] `loadGame` rejects a module without `mount`/`unmount`
- [X] Catalogue order is deterministic by game ID
- [X] `npm test src/platform/registry` passes

#### Subtasks

- [X] Write `src/platform/registry/manifestSchema.ts` with the strict Zod schema and bilingual fields
- [X] Write the pure discovery builder with folder-ID checks, quarantine, fixture mode, and stable ordering in `discovery.ts`
- [X] Write `src/platform/registry/glob.ts` as the only `import.meta.glob` caller, with E2E-only fixture globs
- [X] Write the registry/loader with enabled filtering and module shape checks in `registry.ts`
- [X] Create the synthetic manifest/loader fixtures in `src/platform/registry/__fixtures__/`
- [X] Write `manifestSchema.test.ts`, `discovery.test.ts`, and `registry.test.ts`
- [X] Run `npm run typecheck` and `npm test src/platform/registry`

**Implementation notes (2026-11-28):**

- Quarantine records and their dev-only log live in `src/platform/registry/quarantine.ts` so `discovery.ts` stays under the 200-line file limit; `discovery.ts` re-exports `Quarantine`/`QuarantineReason`, so its public API is unchanged.
- Discovery pairs a manifest with its loader by folder, because Vite's two globs key manifests (`.../manifest.ts`) and modules (`.../index.ts`) by different paths.
- "duplicate letter-block" is implemented as a duplicated target-word block (`DUPLICATE_WORD_MANIFEST`); duplicate game IDs are covered separately by a fixture-mode plain/`_` folder twin test.
- Duplicate effective IDs prefer the plain folder over its `_` E2E twin, then order by folder, so the winner never depends on glob enumeration order.
- `glob.ts` was smoke-verified in both normal and `--mode e2e` transforms; it is not yet in the app module graph (step 14 imports it).
- **Phase 1 review fix (2026-11-28):** ordering and the 6-8 target-word band now delegate to the content layer's single owner `src/platform/content/wordRules.ts`. `discovery.ts` imports `compareStrings` instead of declaring it, `quarantine.ts`'s `compareQuarantine` delegates to the same function, and `manifestSchema.ts` imports `TARGET_WORD_MIN`/`TARGET_WORD_MAX` instead of declaring `6`/`8`. No public API, test title, or assertion changed; `npm run typecheck`, `npm run lint`, `npm test` (27 files / 319 tests), `npm run build`, and `npm test src/platform/registry` (38 tests) are green.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | `_fixtures-broken` cannot satisfy folder-ID equality or the id regex | High | High | `fixtureMode` strips one leading `_` before equality; production glob never includes `_` folders; documented in step 20 |
| Risk | A throwing manifest breaks eager boot | High | Medium | Manifests are pure data by convention; discovery wraps parse in `safeParse`; source audit in step 22 |
| Risk | Vite glob typing/paths fail in Vitest | Medium | Medium | Unit tests inject synthetic records; glob is exercised by the Vite build and E2E |
| Risk | Game IDs leak into shell code | High | Medium | No literals in registry; static audit in step 22 scans shell for game imports |
| Risk | Duplicate IDs after fixture prefix stripping | Low | Medium | Quarantine the later duplicate deterministically |