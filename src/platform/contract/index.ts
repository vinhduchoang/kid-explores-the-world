/**
 * Public entry point of the game-facing contract. Games and platform modules
 * import from `src/platform/contract` only; nothing here reaches into the
 * shell, storage adapters, or a UI framework.
 */
export type {
  BilingualText,
  GameHost,
  GameManifest,
  GameModule,
  GameTestAdapter,
  GuideApi,
  GuideLine,
  GuidePrompt,
  GuideStep,
  LanguageCode,
  MiniGame,
  NarrationApi,
  Profile,
  PupId,
  Screen,
  Settings,
  StorageApi,
  TargetRect,
  WordEntry,
  WordExposure,
} from './types';

export { gameRectToViewport, resolveRect, type FitOptions } from './geometry';

export { fitArtInBox, type ArtSize, type PictureBox } from './pictureFit';

export { destroyPhaserGame, type DestroyablePhaserGame } from './phaserLifecycle';

export {
  SURFACE_RENDER_SCALE,
  applySurfaceCamera,
  artScale,
  createSurfacePolicy,
  frameHitRect,
  renderSurfaceSize,
  surfaceShakeIntensity,
  type FrameHitRect,
  type SurfaceCamera,
  type SurfacePolicy,
  type SurfaceScaleConstants,
  type SurfaceSize,
} from './phaserSurface';

export {
  guardMount,
  installMountFailureGuard,
  routeToHost,
  type FailureEventSource,
  type FailureEventType,
  type FailureHost,
} from './gameMountGuard';

export { createDemoGate, type DemoCompletion, type DemoGate } from './storyDemoGate';

export {
  REDUCED_MOTION_QUERY,
  readReducedMotion,
  type MotionPreferenceSource,
} from './motionPreference';

export {
  hasExactKeys,
  isPlainRecord,
  parseEntryMap,
  parseUniqueArray,
} from './saveGuard';

export {
  createStorySaveStore,
  type StoryCommitOutcome,
  type StorySaveLoad,
  type StorySaveStore,
  type StorySaveStoreOptions,
  type VersionedSave,
} from './storySaveStore';

export { createDevLogger, type DevLog } from './devLogger';

export {
  runStoryEffectList,
  type StoryEffectHandlers,
  type StoryEffectRecord,
} from './storyEffectRunner';

export {
  createHostStoryPorts,
  type HostStoryPorts,
  type StoryPortsPolicy,
} from './storyPorts';

export {
  GOAL_CELL,
  GOAL_STAMP,
  createQuestStamp,
  type QuestStampControls,
  type QuestStampOptions,
} from './questStamp';
