/**
 * Shared Playwright helpers for every E2E spec (step 20).
 *
 * The suites import from this one module so setup cannot drift between specs:
 * PIN entry always uses the production gate path, storage seeds always write
 * the real scoped records, speech is always the same deterministic fake, and
 * canvas targets always come from the bridge or the shared FIT geometry.
 * Specs must not duplicate any of these helpers.
 */

export { completeStep, getGameState, getTargetRect, waitForBridge } from './support/bridge';

export {
  DEFAULT_PIN,
  enterPin,
  holdParentGear,
  openParentArea,
  pressAndHoldGear,
  setupPin,
} from './support/gate';

export { unlockParentArea } from './support/parentUnlock';

export {
  VIEWPORT_16X9,
  VIEWPORT_4X3,
  blockAsset,
  gotoHub,
  launchGame,
  setViewport,
  tapSplashToHub,
} from './support/navigation';

export {
  getSpokenUtterances,
  stubSpeech,
  type SpeechStubOptions,
  type SpokenUtterance,
} from './support/speech';

export {
  blockIndexedDb,
  seedProfileAndReload,
  seedSettingsAndReload,
  type SeedableProfile,
  type SeedableSettings,
} from './support/storage';