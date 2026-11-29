/**
 * The broken-mount half of the E2E fixture extension (CK-4, step 20).
 *
 * The host's failure containment catches this rejection and shows the friendly
 * "this game is napping" screen with a working home route, while the hub and
 * the other games stay playable. `unmount` is a no-op because nothing mounted.
 *
 * This file is reachable only through the E2E `_*` loader glob; production
 * discovery skips the whole folder.
 */

import type { GameModule } from '../../platform/contract';

const brokenFixtureGame: GameModule = {
  mount: () => Promise.reject(new Error('fixture mount failure')),
  unmount: async () => undefined,
};

export default brokenFixtureGame;