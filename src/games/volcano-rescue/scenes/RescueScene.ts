/**
 * The Volcano Rescue scene and its boot wiring (CK-19, CK-33).
 *
 * `preload` queues the public SVG art once; `create` builds every object once
 * through the story-UI assembly, then starts the async story loop. This class
 * stays the Phaser host: surface camera, the live bridge readers, the
 * reduced-motion read, and the shutdown release. It draws no text and plays
 * no audio of its own; every spoken line goes through the guide and the only
 * audio lives in `zoneMusic.ts`.
 *
 * The one `update()` feeds ONLY the movement reducer with the frame delta; its
 * body is mutation-only, so the play-surface audit stays green (CK-33).
 */

import Phaser from 'phaser';

import {
  applySurfaceCamera,
  guardMount,
  readReducedMotion,
  type GameHost,
  type TargetRect,
} from '../../../platform/contract';
import { isRescueTargetId } from '../content/targets';
import { RESCUE_HEIGHT, RESCUE_WIDTH } from '../designSurface';
import { stampsFor } from '../questState';
import { createStoryState } from '../storyMachine';
import type { RescueTestSnapshot } from '../testAdapter';
import { createStoryUi } from './storyUi';
import type { Celebration } from './celebration';
import type { Companion } from './companion';
import { startStoryLoop, type StoryLoop } from './storyLoop';
import type { RescueStoryKit } from './storyKit';
import type { ResumeRecap } from './resumeRecap';
import type { ZoneLayers } from './zoneLayers';
import { stopZoneMotif } from './zoneMusic';
import { loadRescueTextures } from './textures';

/** The single active scene, so the E2E adapter can read it or return loading. */
export type RescueLiveScene = { current: RescueScene | null };

/** Everything the scene receives from its game module. */
export type RescueSceneOptions = {
  host: GameHost;
  /** The module-level holder the test adapter reads. */
  live: RescueLiveScene;
};

/** One scene key per mount; Phaser destroys and recreates the instance. */
const SCENE_KEY = 'volcano-rescue';

export class RescueScene extends Phaser.Scene {
  private readonly options: RescueSceneOptions;
  private kit: RescueStoryKit | null = null;
  private zones: ZoneLayers | null = null;
  private celebration: Celebration | null = null;
  private companion: Companion | null = null;
  private recap: ResumeRecap | null = null;
  private loop: StoryLoop | null = null;
  private offSync: (() => void) | null = null;
  private cancelled = false;
  private ready = false;

  constructor(options: RescueSceneOptions) {
    super({ key: SCENE_KEY });
    this.options = options;
  }

  preload(): void {
    // Rescue pack files resolve inside this game's folder; the reused volcano
    // pack keeps its own shipped path (BR-RESCUE-23).
    loadRescueTextures(this, (art) =>
      art.pack === 'rescue'
        ? this.options.host.assetUrl(art.file)
        : `/assets/games/${art.pack}/${art.file}`,
    );
  }

  create(): void {
    // A throw while building the scene must reach the host's napping screen,
    // not become an uncaught scene error (CK-19).
    guardMount(this.options.host, 'volcano-rescue', () => this.start());
  }

  /** Stops the async story before the host cancels its guide steps. */
  cancelFlow(): void {
    this.cancelled = true;
  }

  /** The live story the bridge serves through `getGameState('volcano-rescue')`. */
  snapshotForTest(): RescueTestSnapshot {
    const state = this.kit?.getState() ?? createStoryState();

    return {
      status: this.ready ? (state.beat === 'complete' ? 'complete' : 'playing') : 'loading',
      chapter: state.chapter,
      beat: state.beat,
      zone: state.zone,
      parts: [...state.parts],
      roundsDone: state.roundsDone,
      stamps: stampsFor(state),
      badgeEarned: state.badgeEarned,
      recapPicturesVisible: this.recap?.picturesVisible() ?? false,
      activeStepIds: this.kit?.activeStepIds() ?? [],
    };
  }

  /** The guide's own viewport rect for a target; `null` before the scene exists. */
  targetRectForTest(id: string): TargetRect | null {
    if (this.kit === null || !isRescueTargetId(id)) {
      return null;
    }
    return this.kit.viewportRect(id);
  }

  /** Completes one pending step, used by the E2E bridge's `complete(id)`. */
  completeTestStep(id: string): void {
    this.kit?.completeStep(id);
  }

  private start(): void {
    applySurfaceCamera(this.cameras.main, RESCUE_WIDTH, RESCUE_HEIGHT);
    this.options.live.current = this;

    // The OS motion preference is read once per mount; a failing probe is
    // false and never blocks play (CK-17).
    const ui = createStoryUi({
      scene: this,
      host: this.options.host,
      reducedMotion: readReducedMotion(),
      isCancelled: () => this.cancelled,
      onRecapContinue: () => this.loop?.resumeFromRecap(),
    });
    const loop = startStoryLoop({
      host: this.options.host,
      kit: ui.kit,
      celebration: ui.celebration,
      recap: ui.recap,
      isCancelled: () => this.cancelled,
    });

    this.kit = ui.kit;
    this.zones = ui.zones;
    this.celebration = ui.celebration;
    this.companion = ui.companion;
    this.recap = ui.recap;
    this.loop = loop;
    this.offSync = ui.offSync;

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.handleShutdown, this);
    this.ready = true;
  }

  /** The one frame path: the movement reducer and nothing else (CK-33). */
  update(_time: number, delta: number): void {
    this.kit?.stepMovement(delta / 1000);
  }

  /** Releases the kits, views, tweens, timers, input, and the map song. */
  private handleShutdown(): void {
    this.cancelled = true;
    this.ready = false;
    if (this.options.live.current === this) {
      this.options.live.current = null;
    }
    this.offSync?.();
    this.offSync = null;
    this.loop = null;
    this.recap = null;
    this.celebration?.reset();
    this.companion?.dispose();
    this.kit?.reset();
    this.zones?.dispose();
    stopZoneMotif();
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.input.removeAllListeners();
  }
}