/**
 * The index stub the E2E fixture glob pairs with `_fixtures-invalid`.
 *
 * Quarantine happens before this module could ever be requested, so the stub
 * exists only to prove discovery's ordering: an invalid manifest is rejected on
 * its own, not because a loader happened to be missing.
 */

import type { GameModule } from '../../platform/contract';

const invalidFixtureGame: GameModule = {
  mount: async () => undefined,
  unmount: async () => undefined,
};

export default invalidFixtureGame;