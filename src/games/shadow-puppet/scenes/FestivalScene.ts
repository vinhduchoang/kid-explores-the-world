/**
 * The Shadow Puppet Festival scene and its boot wiring (CK-19, CK-33).
 *
 * `preload` queues the public SVG art; `create` builds every object once,
 * assembles the story shell (`storyUi`), and starts the async story loop
 * (`storyLoop`). This class stays the Phaser host: surface camera, the live
 * bridge readers, and the shutdown release. It draws no text and plays no
 * audio; every spoken line goes through the guide, and the dialogue card only
 * shows Cô Đèn's picture.
 *
 * No `update()` exists: the whole game is commit-driven, so there is no frame
 * path that could allocate. The play-surface audits pin both facts.
 */

import Phaser from 'phaser';

import { applySurfaceCamera, type GameHost, type TargetRect } from '../../../platform/contract';
import { isShadowTargetId } from '../content/targets';
import { FESTIVAL_HEIGHT, FESTIVAL_WIDTH } from '../designSurface';
import { guardMount } from '../mountGuard';
import { stampsFor } from '../questState';
import { createStoryState } from '../storyMachine';
import type { FestivalTestSnapshot } from '../testAdapter';
import type { Celebration } from './celebration';
import { prefersReducedMotion } from './motionPreference';
import type { ResumeRecap } from './resumeRecap';
import type { ShadowStoryKit } from './storyKit';
import { startStoryLoop, type StoryLoop } from './storyLoop';
import { createStoryUi } from './storyUi';
import { loadFestivalTextures } from './textures';

/** The single active scene, so the E2E adapter can read it or return loading. */
export type FestivalLiveScene = { current: FestivalScene | null };

/** Everything the scene receives from its game module. */
export type FestivalSceneOptions = {
  host: GameHost;
  /** The module-level holder the test adapter reads. */
  live: FestivalLiveScene;
};

/** One scene key per mount; Phaser destroys and recreates the instance. */
const SCENE_KEY = 'shadow-puppet';

export class FestivalScene extends Phaser.Scene {
  private readonly options: FestivalSceneOptions;
  private kit: ShadowStoryKit | null = null;
  private celebration: Celebration | null = null;
  private recap: ResumeRecap | null = null;
  private loop: StoryLoop | null = null;
  private offStateChange: (() => void) | null = null;
  private cancelled = false;
  private ready = false;

  constructor(options: FestivalSceneOptions) {
    super({ key: SCENE_KEY });
    this.options = options;
  }

  preload(): void {
    loadFestivalTextures(this, this.options.host.assetUrl);
  }

  create(): void {
    // A throw while building the stage or the story UI must reach the host's
    // napping screen, not become an uncaught scene error (CK-19).
    guardMount(this.options.host, () => this.start());
  }

  /** Stops the async story before the host cancels its guide steps. */
  cancelFlow(): void {
    this.cancelled = true;
  }

  /** The live story the bridge serves through `getGameState('shadow-puppet')`. */
  snapshotForTest(): FestivalTestSnapshot {
    const state = this.kit?.getState() ?? createStoryState();

    return {
      status: this.ready ? (state.beat === 'complete' ? 'complete' : 'playing') : 'loading',
      mission: state.mission,
      beat: state.beat,
      lamp: state.lamp,
      placed: { ...state.placed },
      detents: { ...state.detents },
      missionsDone: [...state.missionsDone],
      badgeEarned: state.badgeEarned,
      stamps: stampsFor(state),
      recapPicturesVisible: this.recap?.picturesVisible() ?? false,
      activeStepIds: this.kit?.activeStepIds() ?? [],
      inShow: this.celebration?.inShow() ?? false,
    };
  }

  /** The guide's own viewport rect for a target; `null` before the scene exists. */
  targetRectForTest(id: string): TargetRect | null {
    if (this.kit === null || !isShadowTargetId(id)) {
      return null;
    }
    return this.kit.viewportRect(id);
  }

  /** Completes one pending step, used by the E2E bridge's `complete(id)`. */
  completeTestStep(id: string): void {
    this.kit?.completeStep(id);
  }

  private start(): void {
    applySurfaceCamera(this.cameras.main, FESTIVAL_WIDTH, FESTIVAL_HEIGHT);
    this.options.live.current = this;

    // The OS motion preference is read once per mount; a failing probe is
    // false and never blocks play.
    const reducedMotion = prefersReducedMotion();
    const ui = createStoryUi({
      scene: this,
      host: this.options.host,
      reducedMotion,
      isCancelled: () => this.cancelled,
      onRecapContinue: () => this.loop?.resumeFromRecap(),
    });

    this.kit = ui.kit;
    this.celebration = ui.celebration;
    this.recap = ui.recap;
    this.offStateChange = ui.kit.onStateChange(() => ui.questStrip.sync());
    ui.questStrip.sync();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.handleShutdown, this);
    this.ready = true;

    this.loop = startStoryLoop({
      host: this.options.host,
      kit: ui.kit,
      celebration: ui.celebration,
      recap: ui.recap,
      isCancelled: () => this.cancelled,
    });
  }

  /** Releases the kit, tweens, timers, and input (CK-33). */
  private handleShutdown(): void {
    this.cancelled = true;
    this.ready = false;
    if (this.options.live.current === this) {
      this.options.live.current = null;
    }
    this.offStateChange?.();
    this.offStateChange = null;
    this.loop = null;
    this.recap = null;
    this.celebration?.reset();
    this.kit?.reset();
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.input.removeAllListeners();
  }
}