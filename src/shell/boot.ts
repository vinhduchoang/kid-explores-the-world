import type { GameManifest } from '../platform/contract';
import type { ContentSupplier } from '../platform/content/devCheck';
import { runDevContentCheck } from '../platform/content/devCheck';
import { WORD_ENTRIES } from '../platform/content/lexicon/index';
import { installDiagnosticsListeners } from '../platform/diagnostics/localDiagnostics';
import type { DiscoveryResult } from '../platform/registry/discovery';
import { createRegistry } from '../platform/registry/registry';
import { createMemoryBackend } from '../platform/storage/backend';
import { createDefaultProfile, createDefaultSettings } from '../platform/storage/defaults';
import { openBackend, type OpenedBackend } from '../platform/storage/db';
import { requestPersistence, type PersistenceRequest } from '../platform/storage/durability';
import { profileStore } from '../platform/storage/profileStore';
import { settingsStore } from '../platform/storage/settingsStore';
import { installBridgeIfEnabled } from '../platform/testing/bridgeRegistry';
import { bindStorage, hydrateStores } from './hydration';
import { shellRegistry, shellStore, type ShellStoreApi } from './store';

/**
 * The shell bootstrap (Key Decision #7; CK-7, CK-8, CK-34; BR-19, BR-24).
 *
 * Boot order: open storage (memory fallback allowed) → request persistence in
 * the background → migrate and hydrate settings/profile → seed every valid
 * discovered game once when `seeded === false` → resolve the catalogue → run
 * the development content check → install the E2E bridge (flag-gated) → ready.
 * A catastrophic error still leaves a usable in-memory shell with a warning;
 * it never produces a blank screen. Reading stored records lives in
 * `hydration.ts`, keeping this module to the sequence itself.
 */

/** Runs the development content check; injected by tests. */
export type ContentCheckRunner = (supply: ContentSupplier) => void;

/** Test seams for every boundary the boot touches. */
export type BootstrapOptions = {
  openStorage?: () => Promise<OpenedBackend>;
  persistence?: () => Promise<PersistenceRequest>;
  discovery?: DiscoveryResult;
  installBridge?: () => void;
  runContentCheck?: ContentCheckRunner;
  /** Isolated screen machine for tests; defaults to the app-wide store. */
  store?: ShellStoreApi;
};

/** The catalogue from either the boot registry or an injected discovery. */
const catalogueFor = (discovery: DiscoveryResult | undefined): GameManifest[] =>
  discovery ? createRegistry(discovery).catalogue() : shellRegistry.catalogue();

/**
 * Starts the persistent-storage request after a successful open and records
 * the result whenever it settles. Boot never awaits it: a slow or denied
 * promise must not delay `ready`.
 */
const startPersistenceProbe = (
  probe: () => Promise<PersistenceRequest>,
  store: ShellStoreApi,
): void => {
  const record = (result: PersistenceRequest): void => {
    store.setState({ storagePersistence: result });
  };
  try {
    void probe().then(record, () => record('unsupported'));
  } catch {
    // A synchronous browser adapter failure is "unsupported", not a crash.
    record('unsupported');
  }
};

/**
 * Seeds the discovered games once, when storage has never held a profile.
 * `maySeed` is false when the stored profile could not be fully migrated: a
 * newer-schema or partially understood profile must never be overwritten.
 */
const seedIfFirstBoot = async (
  catalogue: readonly GameManifest[],
  maySeed = true,
): Promise<void> => {
  if (!maySeed || profileStore.getState().profile.seeded) {
    return;
  }
  await profileStore.getState().seedEnabledGames(catalogue.map((manifest) => manifest.id));
};

/** Runs the shared development content check without letting it break boot. */
const runContentCheck = (
  runner: ContentCheckRunner,
  catalogue: readonly GameManifest[],
): void => {
  runner(() => ({
    manifests: catalogue,
    // The registry's glob owner exposes manifests only; per-game scripts are
    // checked by the content-lint integration test once the games ship.
    contents: [],
    lexicon: WORD_ENTRIES,
  }));
};

/**
 * Replaces whatever failed with a fully usable in-memory shell and a warning.
 * Durable data on disk is left untouched; only this session is memory-backed.
 */
const recoverWithMemory = async (
  store: ShellStoreApi,
  discovery: DiscoveryResult | undefined,
): Promise<void> => {
  bindStorage({ backend: createMemoryBackend(), kind: 'memory' });
  settingsStore.getState().hydrate(createDefaultSettings());
  profileStore.getState().hydrate(createDefaultProfile());
  try {
    await seedIfFirstBoot(catalogueFor(discovery));
  } catch (error) {
    // Memory seeding is best effort; the shell still renders and plays.
    if (import.meta.env.DEV) {
      console.warn('[boot] memory seeding failed; the shell still renders and plays.', error);
    }
  }
  store.setState({ bootStatus: 'error', bootWarning: 'storage' });
};

/**
 * Runs the one boot sequence. A rejected backend probe still falls back to
 * memory inside `openBackend`; only an unexpected failure reaches the catch.
 */
export const bootstrapShell = async (options: BootstrapOptions = {}): Promise<void> => {
  const store = options.store ?? shellStore;

  // The About last-error buffer captures from the first moment of the session,
  // independent of boot success: even a memory-fallback run reports its errors.
  installDiagnosticsListeners();

  try {
    store.setState({ bootStatus: 'loading', bootWarning: null });

    const opened = await (options.openStorage ?? openBackend)();
    startPersistenceProbe(options.persistence ?? requestPersistence, store);

    bindStorage(opened);
    const hydration = await hydrateStores();
    const migrationWarning = hydration.settingsWarning ?? hydration.profileWarning;

    const catalogue = catalogueFor(options.discovery);
    await seedIfFirstBoot(catalogue, hydration.profileWarning === null);
    runContentCheck(options.runContentCheck ?? runDevContentCheck, catalogue);
    (options.installBridge ?? installBridgeIfEnabled)();

    store.setState({
      bootStatus: 'ready',
      bootWarning: opened.kind === 'memory' || migrationWarning !== null ? 'storage' : null,
    });
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[boot] bootstrap failed; continuing with in-memory state.', error);
    }
    await recoverWithMemory(store, options.discovery);
  }
};

/**
 * Wraps a boot function so React StrictMode's double effect runs it exactly
 * once. The memoized promise also makes a concurrent second call harmless.
 */
export const createBootOnce = (run: () => Promise<void>): (() => Promise<void>) => {
  let started: Promise<void> | null = null;
  return () => {
    started ??= run();
    return started;
  };
};