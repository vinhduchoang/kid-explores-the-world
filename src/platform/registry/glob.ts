/**
 * The only module allowed to call `import.meta.glob` (BR-1, CK-1).
 *
 * Manifests are eager so the hub catalogue exists before any game opens; game
 * modules stay lazy so a disabled or unvisited game never enters the initial
 * payload. Production globs skip `_`-prefixed folders, while the E2E build sees
 * them and enables fixture mode, so broken test extensions never ship.
 */

import { discoverGames } from './discovery';

/** A `_`-prefixed folder is an E2E fixture, never a real game. */
const fixturesEnabled = import.meta.env.VITE_E2E === '1';

const productionManifests = import.meta.glob('../../games/[!_]*/manifest.ts', {
  eager: true,
  import: 'default',
});

const productionLoaders = import.meta.glob('../../games/[!_]*/index.ts', {
  import: 'default',
});

const fixtureManifests = fixturesEnabled
  ? import.meta.glob('../../games/_*/manifest.ts', { eager: true, import: 'default' })
  : {};

const fixtureLoaders = fixturesEnabled
  ? import.meta.glob('../../games/_*/index.ts', { import: 'default' })
  : {};

/** The validated catalogue and quarantine report the shell boots from. */
export const discoveredGames = discoverGames({
  manifests: { ...productionManifests, ...fixtureManifests },
  loaders: { ...productionLoaders, ...fixtureLoaders },
  fixtureMode: fixturesEnabled,
});