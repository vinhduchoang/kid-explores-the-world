/**
 * The Big Fix view: auto-aim, hold-to-spray, the five-tap pump, and per-round feedback.
 *
 * Every drawn value comes from the pure Big Fix rules and the authored visual
 * tables: the tank gauge shows `pumpFillLevel`, the handle follows the tap
 * parity, the lava tint and steam follow `roundVisuals`, and the river is
 * pinned to the fixed safe line at mount and never advanced (BR-RESCUE-15,
 * BR-RESCUE-06, CK-6). The spray advances only while a full tank can spray;
 * the view reports the completed hold and the machine owns the round.
 *
 * The HUD visuals live in `bigFixHud.ts`; this module owns the input wiring
 * and maps committed state onto the HUD and the art-owned river and barrier.
 */

import type Phaser from 'phaser';

import { LAVA_SAFE_LINE, canSpray } from '../bigFixRules';
import { TARGET_RECTS } from '../content/targets';
import type { StoryState } from '../storyState';
import { createBigFixHud } from './bigFixHud';
import {
  SPRAY_HOLD_MS,
  SPRAY_IMPACT,
  lavaEdgeX,
  pumpFillLevel,
  pumpPose,
  refillHappened,
  roundVisuals,
} from './bigFixVisuals';
import { targetCenter } from './targetGeometry';

/** The Big Fix state slice the view renders. */
export type BigFixState = Pick<StoryState, 'tankFull' | 'roundsDone' | 'pumpTaps'>;

/** Everything the Big Fix needs from one mounted scene. */
export type BigFixOptions = {
  scene: Phaser.Scene;
  getState: () => BigFixState;
  /** The art-owned surface river; the view only tints and pins it. */
  lavaRiver: Phaser.GameObjects.Image;
  /** The art-owned rock barrier; revealed by round three. */
  barrier: Phaser.GameObjects.Image;
  onAim: () => void;
  onSprayComplete: () => void;
  onPumpTap: () => void;
  reducedMotion?: boolean;
  /**
   * True while the lava front is on stage. The integration hides the HUD in
   * the village and the repair station; defaults to always visible.
   */
  zoneVisible?: () => boolean;
};

/** What the integrated scene may ask of the Big Fix view. */
export type BigFix = {
  /** Re-paints every round, tank, and reticle value from the committed state. */
  sync(): void;
  /** Stops the spray listeners and destroys the view's own HUD. */
  dispose(): void;
};

/** Builds one interactive zone from the shared target table. */
const createTargetZone = (
  scene: Phaser.Scene,
  id: 'context-button' | 'lava-front' | 'pump',
): Phaser.GameObjects.Zone => {
  const center = targetCenter(id);
  const rect = TARGET_RECTS[id];
  return scene.add.zone(center.x, center.y, rect.width, rect.height).setInteractive();
};

/** Installs the Big Fix view for one mount. */
export const createBigFix = (options: BigFixOptions): BigFix => {
  const { scene } = options;
  const reducedMotion = options.reducedMotion ?? false;
  const hud = createBigFixHud({
    scene,
    front: SPRAY_IMPACT,
    pump: targetCenter('pump'),
    reducedMotion,
  });
  let holding = false;
  let holdStartedAt = 0;
  // Seeded from the mount state so a resume does not replay old feedback.
  let lastRounds: number = options.getState().roundsDone;
  let lastTankFull: boolean = options.getState().tankFull;
  let disposed = false;

  const stageVisible = (): boolean => options.zoneVisible?.() ?? true;

  // The river is pinned on the safe line at mount; nothing ever advances it.
  options.lavaRiver.setX(lavaEdgeX(LAVA_SAFE_LINE));
  options.barrier.setVisible(false);

  const sync = (): void => {
    if (disposed) return;
    const state = options.getState();
    const visible = stageVisible();
    hud.setVisible(visible);
    const visuals = roundVisuals(state.roundsDone);
    options.lavaRiver.setTint(visuals.tint);
    options.barrier.setVisible(visible && visuals.rockBarrier);
    hud.showTank(pumpFillLevel(state.pumpTaps, state.tankFull));
    hud.showHandle(pumpPose(state.pumpTaps, state.tankFull));
    if (refillHappened(lastTankFull, state.tankFull)) hud.flashRefill();
    lastTankFull = state.tankFull;
    if (state.roundsDone > lastRounds) hud.playSteam();
    lastRounds = state.roundsDone;
  };

  const startSpray = (): void => {
    if (disposed || !stageVisible() || !canSpray(options.getState())) return;
    holding = true;
    holdStartedAt = scene.time.now;
    hud.setSpraying(true);
  };

  const releasePointer = (): void => {
    if (!holding) return;
    holding = false;
    hud.setSpraying(false);
    if (scene.time.now - holdStartedAt >= SPRAY_HOLD_MS) options.onSprayComplete();
  };

  const aim = (): void => {
    if (disposed || !stageVisible()) return;
    options.onAim();
    hud.aim();
  };

  const aimZone = createTargetZone(scene, 'lava-front');
  const sprayZone = createTargetZone(scene, 'context-button');
  const pumpZone = createTargetZone(scene, 'pump');
  aimZone.on('pointerdown', aim);
  sprayZone.on('pointerdown', startSpray);
  pumpZone.on('pointerdown', () => {
    if (stageVisible()) options.onPumpTap();
  });
  scene.input.on('pointerup', releasePointer);

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    scene.input.off('pointerup', releasePointer);
    aimZone.destroy();
    sprayZone.destroy();
    pumpZone.destroy();
    hud.dispose();
  };

  return { sync, dispose };
};