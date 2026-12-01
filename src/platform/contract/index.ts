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