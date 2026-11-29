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
  Screen,
  Settings,
  StorageApi,
  TargetRect,
  WordEntry,
  WordExposure,
} from './types';

export { gameRectToViewport, resolveRect, type FitOptions } from './geometry';

export { destroyPhaserGame, type DestroyablePhaserGame } from './phaserLifecycle';

export {
  createSurfacePolicy,
  type SurfacePolicy,
  type SurfaceScaleConstants,
} from './phaserSurface';