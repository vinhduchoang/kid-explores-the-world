# Step 07: Storage Layer (Backends, Namespaces, Defaults, Migrations)

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 2
**Model:** opus
**Agent:** sdd:developer
**Depends on:** `02-contract-types-geometry`
**Parallel with:** `09-extension-registry`
**Note:** None

**Model rationale:** `opus` — critical data-integrity domain (schema migrations, backup/restore, namespace isolation) with breadth across the storage port, adapters, defaults, migrations, backup format, and durability probe; a mistake here can destroy the child's progress or silently corrupt a restore.

**Goal:** Implement the local-only, namespaced, schema-versioned persistence layer with an IndexedDB backend, an in-memory fallback, ordered idempotent migrations that preserve stars/enabled games/word-bank history, the versioned JSON backup format with forward-only validation, and the storage-durability probe (`persist`/`estimate`/quota/write-failure signals) used by the parent About tab (BR-16, BR-17, BR-19, BR-24; CK-6, CK-7, CK-8, CK-38, CK-56).

Implement:
- `src/platform/storage/backend.ts`:
  - `StorageBackend = { get<T>(key: string): Promise<T | undefined>; set<T>(key: string, value: T): Promise<void>; remove(key: string): Promise<void>; keys(): Promise<string[]> }`.
  - `createMemoryBackend(initial?: Record<string, unknown>)` — a Map-backed implementation with a `snapshot()` helper for tests.
  - `createIdbBackend(store?)` — `idb-keyval` `createStore('science-pups', 'kv')` plus `get/set/del/keys/clear`; never touch `localStorage`.
- `src/platform/storage/namespace.ts`:
  - Prefix constants: `settings:`, `profile:`, `game:<id>:`.
  - `createScopedStorage(backend, prefix)` returning a `StorageApi` that prefixes every relative key.
  - Factories `createSettingsStorage(backend)`, `createProfileStorage(backend)`, `createGameStorage(backend, gameId)`.
  - Reject absolute/cross-namespace relative keys: a key containing `:` must throw (except a game ID segment used internally); a game storage call with `profile:stars` or `settings:*` must reject; an empty key must reject. Export the guard so tests can assert it.
- `src/platform/storage/db.ts`:
  - `openBackend()` probes `backend.get('settings:schemaVersion')`; on success returns `{ backend, kind: 'indexeddb' }`; on any throw returns `{ backend: createMemoryBackend(), kind: 'memory' }`.
  - Never crash boot; the caller receives a `storageWarning` flag.
- `src/platform/storage/defaults.ts`:
  - `SCHEMA_VERSION = 1`.
  - `createDefaultSettings()` → display `en`, mother `vi`, music 0.5, effects 0.7, `schemaVersion` current, no PIN.
  - `createDefaultProfile()` → `seeded: false`, empty `enabledGameIds`, empty stars, empty exposures, current version. Seeding is a separate action performed at boot.
- `src/platform/storage/migrations.ts`:
  - Ordered migration arrays for settings and profile, each `(state, fromVersion) => state`.
  - A fabricated v0 fixture migration proving stars, `enabledGameIds`, and `wordExposures` survive a 0 → current upgrade.
  - Migration rule for the new flag: the existence of a stored profile record means boot already happened, so a v0 profile migrates with `seeded: true` — including a v0 profile whose `enabledGameIds` is empty (a parent who disabled every game). Only absent storage yields `seeded: false`.
  - Idempotence: running `migrate` on an already-current state changes nothing.
  - Write the new `schemaVersion` last; if stored version is newer than the app, do not downgrade or delete data (return state with a warning flag).
  - Pure functions: no backend access inside migrations.
- `src/platform/storage/backup.ts` (pure; no DOM, no network, no store writes):
  - `BackupFile` exactly as the task Architecture contract: `format: 'science-pups-backup'`, `formatVersion: 1`, `appVersion`, `schemaVersion`, `exportedAt` (UTC ISO 8601), `settings` (`displayLanguage`, `motherLanguage`, `musicVolume`, `effectsVolume`), `profile` (`seeded`, `enabledGameIds`, `stars`, `wordExposures`). The PIN is never part of the shape.
  - `createBackup(settings, profile, stamp)` builds the document from scoped state.
  - `validateBackup(unknown)` returns a typed result with field-level issues; rejects unknown `format`/`formatVersion`, wrong types, non-`en`/`vi` languages, invalid volumes, duplicate enabled IDs, unknown exposure types, and structurally invalid arrays. Validate the whole document before any write.
  - `planRestore(backup, currentSchemaVersion)` returns `{ kind: 'restore', migrated }` for an equal or older schema (running the same ordered migrations) and `{ kind: 'reject-newer' }` for a newer schema, with no writes in either path. A restore plan sets `seeded: true` and excludes the PIN.
- `src/platform/storage/durability.ts` (edge-safe, injectable for tests):
  - `requestPersistence()` calls `navigator.storage.persist()` when available and returns `'granted' | 'denied' | 'unsupported'`.
  - `readStorageEstimate()` returns `{ usage, quota } | null` from `navigator.storage.estimate()`.
  - `evaluateDurability({ persistence, estimate, writeFailures })` returns warning codes `not-persistent | quota-pressure | write-failure | memory-fallback` plus a stable severity, so the UI renders exactly one parent line per condition. Thresholds are documented constants (for example warn at >=80% of quota).
  - No network; all browser APIs are optional and degrade to `unsupported`.

Tests (`fake-indexeddb` from setup; reset the IDB factory between tests):
- `src/platform/storage/storageApi.test.ts`: game storage writes only `game:<id>:*`; settings/profile write only their prefixes; cross-namespace key rejection; `keys()` returns relative keys.
- `src/platform/storage/persistence.test.ts`: empty storage boots defaults at the current version; settings/profile round-trip; stars and enabled IDs persist across new scoped instances; a write failure degrades to the memory path and records the warning.
- `src/platform/storage/fallback.test.ts`: an IDB open/get rejection selects the memory backend and sets the warning flag; memory backend behaves like the IDB backend.
- `src/platform/storage/migrations.test.ts`: v0 → current preserves stars/enabled/words; a v0 profile with an empty enabled list migrates to `seeded: true` and stays empty; idempotent second run; unknown newer version is not destroyed.
- `src/platform/storage/backup.test.ts`: export shape has the required fields and no PIN; a valid older export plans a forward migration; a newer-schema export is rejected and the plan performs no writes; invalid documents (wrong format, missing fields, bad language/volume/exposure) return field-level issues; a restore plan sets `seeded: true`; `game:<id>:*` is never referenced.
- `src/platform/storage/durability.test.ts`: persist granted/denied/unsupported; estimate null and quota thresholds at 79/80/81% (BVA); a write failure produces `write-failure`; memory fallback produces `memory-fallback`; no duplicate warning codes.

#### Expected Output

- `src/platform/storage/backend.ts`
- `src/platform/storage/namespace.ts`
- `src/platform/storage/db.ts`
- `src/platform/storage/defaults.ts`
- `src/platform/storage/migrations.ts`
- `src/platform/storage/backup.ts`
- `src/platform/storage/durability.ts`
- `src/platform/storage/{storageApi,persistence,fallback,migrations,backup,durability}.test.ts`

#### Success Criteria

- [ ] A game storage instance cannot read or write `settings:*`, `profile:*`, or another `game:<other>:*` key
- [ ] Settings and profile APIs write only their own prefixes
- [ ] Empty storage creates defaults at `SCHEMA_VERSION`, including `seeded: false`
- [ ] A fabricated v0 fixture migrates with stars, enabled IDs, and word exposures intact
- [ ] A stored v0 profile (even with an empty enabled list) migrates with `seeded: true`; only absent storage yields `seeded: false`
- [ ] Migrations are idempotent and write the version last
- [ ] An IndexedDB open failure returns the memory backend and a warning flag; no crash
- [ ] A backup exports exactly the contract fields and never the PIN; validation rejects a wrong format, missing fields, and invalid values before any write
- [ ] A newer-schema backup is rejected with no writes; an older one plans a forward migration that preserves stars, enabled games, exposures, and settings
- [ ] Restore planning sets `seeded: true` and never touches `game:<id>:*`
- [ ] Persistence request, estimate, quota-pressure threshold, write failure, and memory fallback each produce a distinct warning code
- [ ] No storage code touches `localStorage`, `sessionStorage`, or the network
- [ ] All six storage test files pass with `npm test src/platform/storage`

#### Subtasks

- [ ] Implement `StorageBackend`, the memory backend, and the idb-keyval backend in `backend.ts`
- [ ] Implement scoped prefixing and cross-namespace rejection in `namespace.ts`
- [ ] Implement the boot probe and fallback selection in `db.ts`
- [ ] Implement current schema defaults in `defaults.ts`, including `seeded: false`
- [ ] Implement ordered, idempotent migrations with a v0 fixture path and the stored-record `seeded: true` rule in `migrations.ts`
- [ ] Implement the backup document, validation, and restore planner in `backup.ts`
- [ ] Implement the persistence/estimate/quota/write-failure probe in `durability.ts`
- [ ] Write `storageApi.test.ts` for namespace isolation and key rejection
- [ ] Write `persistence.test.ts` for defaults, round-trip, and write-failure degradation
- [ ] Write `fallback.test.ts` for the memory fallback and warning
- [ ] Write `migrations.test.ts` for preservation, idempotence, and newer-version safety
- [ ] Write `backup.test.ts` for export shape, validation, forward migration, newer rejection, no-PIN, and no-game-namespace writes
- [ ] Write `durability.test.ts` for persist/estimate, quota BVA, write failure, and fallback codes
- [ ] Run `npm run typecheck` and `npm test src/platform/storage`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Data loss from a bad migration | High | Medium | Migrations are pure + ordered; v0 fixture test proves preservation; version written last; newer versions never destroyed |
| Risk | Cross-namespace escape through crafted keys | High | Medium | Reject any relative key containing `:`; game ID is applied by the factory, never by the caller |
| Risk | fake-indexeddb state leaks between tests | Medium | High | Reset `indexedDB = new IDBFactory()` in setup and per test |
| Risk | Private-mode/quota errors surface late | Medium | Medium | Boot probe catches open/get failure; every write path degrades to memory + warning |
| Blocker | No historical schema exists to migrate from | Medium | High | Fabricate a documented v0 fixture inside `migrations.test.ts` (task file authorizes this) |
| Risk | A v0 profile with all games disabled migrates with `seeded: false` and is later reseeded | High | Medium | Migration sets `seeded: true` for every stored profile record; explicit empty-list fixture test |
| Risk | idb-keyval `keys()` shape differs across versions | Low | Low | Pin 6.3.0; wrap and test `keys()` output |
| Risk | Backup validation reads a partially migrated document and writes half of it | High | Medium | Validate the whole document, compute a restore plan, then write; tests assert no writes on a newer-schema or invalid file |
| Risk | `navigator.storage.persist()` is unavailable or denied | Medium | High | The probe returns `unsupported`/`denied` and the UI shows one warning; play continues |
| Risk | Quota threshold is arbitrary and either noisy or useless | Medium | Medium | A documented constant with BVA tests (79/80/81%), and the estimate is re-read on About open, not per frame |
| Risk | Restore reintroduces a PIN hash or old credential | High | Medium | The backup type has no PIN field; the restore planner never writes `settings:pin` |