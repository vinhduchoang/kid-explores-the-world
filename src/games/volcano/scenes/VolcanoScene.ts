/**
 * The Volcano Lab scene and its play loop (CK-22, CK-33).
 *
 * `preload` queues the public SVG art; `create` builds every object once and
 * starts the async flow. The flow runs pressure -> pressure words -> automatic
 * eruption -> eruption words -> cool-down -> replay, and every stage reports
 * cancellation so an unmount mid-play leaves nothing running. The scene owns no
 * DOM and draws no text: all copy flows through the guide's bilingual overlay.
 */

import Phaser from 'phaser';

import { applySurfaceCamera, type GameHost, type TargetRect } from '../../../platform/contract';
import { isVolcanoTargetId } from '../content/targets';
import { VOLCANO_HEIGHT, VOLCANO_WIDTH } from '../designSurface';
import { canErupt, createVolcanoState } from '../logic';
import type { VolcanoTestSnapshot } from '../testAdapter';
import { startAmbientVisuals } from './ambientVisuals';
import { createVolcanoArt } from './art';
import { runCoolDownStage } from './CoolDownStage';
import { runEruptionStage } from './EruptionStage';
import { prefersReducedMotion } from './motionPreference';
import { runPressureStage } from './PressureStage';
import { createStageKit, type VolcanoStageKit } from './stageKit';
import { loadVolcanoTextures } from './textures';

/** The single active scene, so the E2E adapter can read it or return loading. */
export type VolcanoLiveScene = { current: VolcanoScene | null };

/** Everything the scene receives from its game module. */
export type VolcanoSceneOptions = {
  host: GameHost;
  /** The module-level holder the test adapter reads. */
  live: VolcanoLiveScene;
};

/** One scene key per mount; Phaser destroys and recreates the instance. */
const SCENE_KEY = 'volcano';

export class VolcanoScene extends Phaser.Scene {
  private readonly options: VolcanoSceneOptions;
  private kit: VolcanoStageKit | null = null;
  private cancelled = false;
  private ready = false;

  constructor(options: VolcanoSceneOptions) {
    super({ key: SCENE_KEY });
    this.options = options;
  }

  preload(): void {
    loadVolcanoTextures(this, this.options.host.assetUrl);
  }

  create(): void {
    try {
      this.start();
    } catch (error) {
      this.options.host.fail(error);
    }
  }

  /** Stops the async flow before the host cancels its guide steps. */
  cancelFlow(): void {
    this.cancelled = true;
  }

  /** The live state the bridge serves through `getGameState('volcano')`. */
  snapshotForTest(): VolcanoTestSnapshot {
    const state = this.kit?.getState() ?? createVolcanoState();

    return {
      status: this.ready ? (state.stage === 'complete' ? 'complete' : 'playing') : 'loading',
      stage: state.stage,
      pressure: state.pressure,
      waterDrops: state.waterDrops,
      canErupt: canErupt(state),
      hasFlower: state.stage === 'complete',
      starred: { ...state.starred },
      activeStepIds: this.kit?.activeStepIds() ?? [],
    };
  }

  /** The guide's own viewport rect for a target; `null` before the scene exists. */
  targetRectForTest(id: string): TargetRect | null {
    if (this.kit === null || !isVolcanoTargetId(id)) {
      return null;
    }
    return this.kit.viewportRect(id);
  }

  /** Completes one pending step, used by the E2E bridge's `complete(id)`. */
  completeTestStep(id: string): void {
    this.kit?.completeStep(id);
  }

  private start(): void {
    applySurfaceCamera(this.cameras.main, VOLCANO_WIDTH, VOLCANO_HEIGHT);
    this.options.live.current = this;
    const art = createVolcanoArt(this);
    this.kit = createStageKit({
      scene: this,
      host: this.options.host,
      art,
      isCancelled: () => this.cancelled,
      reducedMotion: prefersReducedMotion(),
    });
    startAmbientVisuals(this.kit);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.handleShutdown, this);
    this.ready = true;

    void this.runFlow().catch((error: unknown) => {
      if (!this.cancelled) {
        this.options.host.fail(error);
      }
    });
  }

  /** One full play; a replay loops without repeating the intro. */
  private async runFlow(): Promise<void> {
    const kit = this.kit;
    if (kit === null) {
      return;
    }

    await kit.sayLine('intro');

    while (!this.cancelled) {
      if (!(await runPressureStage(kit))) return;
      await kit.sayLine('pressureReady');
      if (!(await kit.runWordMoments('pressure'))) return;
      if (!(await runEruptionStage(kit))) return;
      if (!(await kit.runWordMoments('eruption'))) return;
      if ((await runCoolDownStage(kit)) !== 'replay') return;
    }
  }

  /** Releases tweens, timers, input, and the live-scene reference (CK-33). */
  private handleShutdown(): void {
    this.cancelled = true;
    this.ready = false;
    if (this.options.live.current === this) {
      this.options.live.current = null;
    }
    this.kit?.reset();
    this.tweens.killAll();
    this.time.removeAllEvents();
  }
}