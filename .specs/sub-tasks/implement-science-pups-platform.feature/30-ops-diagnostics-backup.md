# Step 30: Operations — About Diagnostics, Backup, Privacy and Support

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 7
**Model:** opus
**Agent:** sdd:developer
**Depends on:** `07-storage-layer`, `08-stores-wordbank`, `14-shell-splash`, `16-parent-gate-area`, `21-pwa-offline-updates`, `29-release-version-smoke`
**Parallel with:** None
**Note:** This step owns the content of `AboutTab.tsx` and its section components only. It MUST NOT rename or remove the other four parent tabs, and it MUST NOT change the parent-gate behavior owned by step 16.

**Model rationale:** `opus` — critical data-integrity domain (backup validation/restore, newer-schema rejection, PIN re-creation, no cross-namespace writes) plus breadth across About sections, local diagnostics, storage durability, privacy/notices/FAQ copy, and file handling.

**Goal:** Turn the fifth parent tab into the family's local operations surface — version and diagnostics, storage persistence and quota status, validated JSON backup/restore, the privacy statement, third-party notices, the parent FAQ, and PIN recovery — so the parent can inspect, recover, and reason about the app without any network or support channel (BR-24; CK-56, CK-57; AD-20; design §14.9).

Implement:

1. **Local diagnostics** — `src/platform/diagnostics/localDiagnostics.ts`:
   - `collectDiagnostics()` is synchronous and local: build stamp (app version, git SHA, build time, schema version, environment), storage kind (`indexeddb | memory`), persistence status, estimated usage/quota when available, per-language voice availability, last error, and service-worker/update state supplied by the PWA hook.
   - A bounded last-error buffer (for example the last 10 entries with timestamp and message) fed by a `window` `error`/`unhandledrejection` listener plus `host.fail` reporting; never contains content, PIN material, or user progress.
   - No fetch, no timers beyond a display refresh, no external reporting.
2. **About tab composition** — replace the step-16 About placeholder with five labelled sections, all bilingual:
   - **Version** — step 29's `AboutVersionSection` plus the running-version/update indicator from step 21.
   - **Diagnostics** — build, storage kind/persistence/estimate, voice status, last error, service-worker/update state; a copy-to-clipboard action is allowed only if it stays local (no network).
   - **Storage & backup** — persistence request result, quota/eviction warnings, export/import, last export date.
   - **Privacy** — the design §14.9 statement: no accounts/analytics/app network calls; IndexedDB-local data; Cloudflare host request logs are not received by the app; device/OS network-TTS caveat is outside the app's no-network guarantee; diagnostics stay on screen.
   - **Notices, FAQ and recovery** — third-party dependency licenses and asset credits (from `THIRD-PARTY-NOTICES.md` and `asset-provenance.md`), the parent FAQ (install, update, backup/restore, storage warnings, voices, offline), and PIN recovery: no reset screen; export first, clear site data (data-loss warning), reinstall, import, set a new PIN.
3. **Backup export/import UI** — file handlers over `backup.ts` from step 07 and the stores from step 08:
   - Export downloads one JSON file named with the app version and date, containing `format`, `formatVersion`, `appVersion`, `schemaVersion`, `exportedAt`, settings (languages, volumes; no PIN), and profile (`seeded`, enabled games, stars, exposures). Persist and show `settings:lastExportAt`.
   - Import accepts a `.json` file, validates before writing, shows an explicit overwrite confirmation, forward-migrates older exports, and rejects a newer-schema file without changing existing data. On success it writes only `settings:*`/`profile:*`, sets `seeded: true`, clears the PIN credential, and requires the parent to set a new PIN before leaving About.
   - Reject non-JSON, oversized, structurally invalid, or wrong-`format` files with one bilingual error line; the existing data stays intact.
4. **Storage durability wiring** — call `navigator.storage.persist()` after install/first successful play (the hook from step 07 invoked from boot in step 14 or here), read `persisted()`/`estimate()` here, and render exactly one warning line when storage is not persistent, usage approaches quota, or a write failure was recorded. Play continues; the warning names the backup path.
5. **Notices and copy** — create `THIRD-PARTY-NOTICES.md` at the repository root with dependency licenses and asset credits/CC0 sources; render a bundled summary in About without duplicating the full text into `design.md`. All new parent copy lives in `src/platform/content/ui-strings.ts` (bilingual), not inline literals.

Tests:

- `src/platform/diagnostics/localDiagnostics.test.ts`: aggregation of all fields; bounded buffer keeps only the newest N and drops old entries; no network import; error entries contain no PIN or progress values.
- `src/platform/storage/backup.test.ts` (extend the step-07 file, do not duplicate): export shape, PIN exclusion, older-export migration, newer-schema rejection, invalid-document rejection, and no `game:<id>:*` writes.
- `src/shell/parent/AboutTab.test.tsx`: all five tabs still render; About shows version, diagnostics, storage/backup, privacy, notices, FAQ, and PIN recovery; the privacy text names host logs and the network-TTS caveat; a denied persistence or quota warning renders one line; no `fetch` is called.
- `src/shell/parent/BackupSection.test.tsx`: export triggers one download with the required fields and no PIN; import of a newer-schema fixture shows an error and leaves stores unchanged; import of a valid older fixture restores stars/words/enabled/settings and requires a new PIN; last export date renders after export.
- `src/platform/content/notices.test.ts`: `THIRD-PARTY-NOTICES.md` exists and lists every runtime dependency from `package.json` with a license identifier, plus the asset-credit section.

#### Implementation notes (step 30)

- New-PIN enforcement after import: the import clears `settings:pin` and About renders an inline `PinSetupForm` (same `hashPin`/four-digit policy as the gate). If the parent leaves About first, the step-16 gate itself demands PIN setup on the next entry because no credential exists; the close button was not modified (ParentArea/ParentGate are step-16 owned and out of scope per the step note).
- The About copy tables are split by concern (`aboutStrings.ts`, `privacyStrings.ts`, `helpStrings.ts`) and re-exported through `ui-strings.ts`, keeping every module near the 200-line guideline.
- The durability `writeFailures` signal is wired: `trackStorageWrites` wraps the bound `settings:*`/`profile:*` scopes (`hydration.ts`) and the `game:<id>:*` factory (`gameHost.ts`); the in-memory counter feeds `evaluateDurability`.
- `readStoragePersisted()` (new in `durability.ts`) reads the `persisted()` truth for the About status; `useStoragePersistence` lets a `false` outrank an earlier granted request result.
- `THIRD-PARTY-NOTICES.md` is new at the repo root; `notices.test.ts` enforces that every runtime dependency row carries its pinned version and license identifier.
- Review iteration 1: `BackupSection.test.tsx` imports the shared `pinCredential` fixture, `about.css` splits into `about.css` + `backupSection.css`, and the diagnostics tests split into `localDiagnostics.test.ts` + `localErrorBuffer.test.ts`, keeping every owned module under 200 lines.
- Review iteration 1 follow-up: `backupSectionFixtures.tsx` imports and re-exports `pinCredential` from `profileStoreFixtures.ts`, so the duplicated credential literal is deleted while both backup suites keep their import path.
- Review iteration 2: `readInstalledVoices` DEV-logs its caught probe error (production stays silent), the unread `DurabilityWarning.severity` field was removed, and boot re-hydrates `settings:lastUpdateCheckAt` for the new Diagnostics row.

#### Expected Output

- `src/platform/diagnostics/localDiagnostics.ts` and test
- `src/shell/parent/AboutTab.tsx` composed with `AboutVersionSection`, diagnostics, storage/backup, privacy, notices/FAQ/recovery sections
- `src/shell/parent/{DiagnosticsSection,BackupSection,PrivacySection,HelpSection}.tsx` (names may vary; keep one section per concern)
- Backup/download/upload handlers wired to `backup.ts` and the stores
- `THIRD-PARTY-NOTICES.md`
- Bilingual About/privacy/FAQ/recovery strings in `ui-strings.ts`
- `src/platform/storage/backup.test.ts` extended
- Section test files

#### Success Criteria

- [X] The parent area has five tabs, and About shows app/schema version, git SHA, build time, storage kind and persistence, voice status, last error, and service-worker/update state
- [X] Diagnostics and About make zero network requests and upload nothing
- [X] Export produces one versioned JSON file with settings and progress, no PIN hash, and a visible last-export date
- [X] Import validates first, confirms overwrite, migrates older files, rejects newer-schema files without writes, clears the PIN, and requires a new PIN
- [X] No import or restore writes to any `game:<id>:*` namespace
- [X] Denied persistence, quota pressure, and write failure each produce one parent-visible warning while play continues
- [X] The privacy statement names Cloudflare request logs and the device/OS network-TTS caveat; no analytics or external error reporting is referenced
- [X] Third-party notices cover dependency licenses and asset credits; the FAQ covers install, update, backup, storage, voices, and offline; PIN recovery warns of data loss and prescribes export → clear → reinstall → import → new PIN
- [X] `npm test src/platform/diagnostics src/platform/storage/backup.test.ts src/shell/parent src/platform/content/notices.test.ts` passes

#### Subtasks

- [X] Implement `localDiagnostics.ts` with the bounded error buffer and all diagnostic fields
- [X] Build the About sections and compose them into `AboutTab.tsx` without altering the other four tabs
- [X] Wire export/import to `backup.ts`, the scoped stores, `settings:lastExportAt`, and the new-PIN requirement
- [X] Wire persistence request and quota/eviction/write-failure warnings
- [X] Create `THIRD-PARTY-NOTICES.md` and the bundled summary
- [X] Add bilingual About/privacy/FAQ/recovery copy to `ui-strings.ts`
- [X] Extend `backup.test.ts` and write the diagnostics, About, backup-section, and notices tests
- [X] Run `npm run typecheck`, `npm test src/platform/diagnostics src/platform/storage src/shell/parent src/platform/content`, and `npm run build`
- [X] Fix any violation the network audit or provenance test exposes in the new copy or notices

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | jsdom lacks real file download/upload and `navigator.storage.estimate` | High | High | Mock `URL.createObjectURL`, `FileReader`, and `navigator.storage` in tests; the real path is covered by the step-25 e2e download/upload spec |
| Risk | An import partially writes before validation completes | High | High | Validate the whole document, plan the restore, confirm, then write settings/profile in one sequential operation; test the newer-schema no-write case |
| Risk | Restoring an older export resurrects a PIN or bypasses the new-PIN rule | High | Medium | The backup excludes the PIN; restore clears `settings:pin` and routes to set/confirm before About closes; test |
| Risk | Diagnostics leak progress, content, or PIN material | High | Medium | The error buffer accepts only timestamp/message; tests assert no secrets; the privacy statement is reviewed |
| Risk | About becomes too large for one module | Medium | Medium | One section component per concern; keep `AboutTab.tsx` as composition only; no function over ~80 lines |
| Risk | Third-party notices drift from `package.json` | Medium | Medium | Generate the dependency list from the lockfile in the notices test; asset credits come from the provenance manifest |
| Risk | The persistence request is blocked without a gesture | Medium | Medium | Request after install/first play; show the denied state as a warning rather than an error; never block play |
| Risk | This step edits files owned by steps 16/21 | High | Medium | Only About content and new section components; the tab list, gate, and PWA hook stay untouched; rerun the parent-area tests |