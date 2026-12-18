/**
 * The resume gate: a three-picture recap with the saved run's stamps.
 *
 * The card reuses the quest strip's pictures and seals, so the child recognises
 * exactly the same three goals they left (BR-RESCUE-11). The card is modal: it
 * dims the stage and swallows input until the continue press, so a stray drag
 * cannot commit a story event behind it. The press only reports intent — the
 * story loop applies the machine's `restoreState(save)` as the single restore
 * path.
 *
 * There is no text: the pictures, the seals, and the guide's spoken line carry
 * the recap (BR-RESCUE-19). Everything is created once when the scene builds
 * its story UI, and the pure gate below owns when a continue may fire, so the
 * order is unit-tested without a canvas.
 */

import Phaser from 'phaser';

import { TARGET_RECTS } from '../content/targets';
import { RESCUE_HEIGHT, RESCUE_WIDTH } from '../designSurface';
import { QUEST_GOALS, recapGoals } from '../questState';
import type { Chapter } from '../storyState';
import { createGoalPicture, GOAL_CELL_SIZE, type GoalPicture } from './questPictures';
import { createRecapGate } from './recapGate';

export { createRecapGate, type RecapGate } from './recapGate';

/** Paint order above the celebration: the recap is the top-most story gate. */
const OVERLAY_DEPTH = 30;
const PANEL_DEPTH = 31;
const PICTURE_DEPTH = 32;
const CONTINUE_DEPTH = 34;

const OVERLAY_COLOR = 0x1c1424;
const OVERLAY_ALPHA = 0.55;
const PANEL_COLOR = 0x2b1f1a;
const PANEL_ALPHA = 0.97;
const PANEL_STROKE = 0xffc94d;
const PANEL_STROKE_WIDTH = 5;
const PANEL_RADIUS = 26;

/** The card's own geometry, derived from the 1280x720 surface. */
const PANEL = { x: 400, y: 140, width: 480, height: 460 } as const;
const RECAP_ROW_Y = 280;
const RECAP_MARGIN = 40;
const RECAP_GAP = 20;

const CONTINUE_RADIUS = 62;
const CONTINUE_COLOR = 0xffc94d;
const CONTINUE_INK = 0x3b2a1f;
const CONTINUE_STROKE = 5;
/** The play triangle's half-height and its tip offset, in design pixels. */
const TRIANGLE_HALF = 30;
const TRIANGLE_TIP = 34;
const TRIANGLE_BACK = 16;

/** The recap's dependencies; the scene builds it once per mount. */
export type ResumeRecapOptions = {
  scene: Phaser.Scene;
  /** Reduced motion replaces each restored seal's pop with a short fade. */
  reducedMotion: boolean;
  /**
   * Applies the saved run through the machine's `restoreState(save)` and starts
   * play. Invoked exactly once per opening, from the continue press.
   */
  onResume: () => void;
};

/** The recap's duties: present the saved progress, and step aside. */
export type ResumeRecap = {
  /** Shows the three pictures, each stamped from the saved progress. */
  show(stamps: readonly Chapter[]): void;
  /** Hides the gate and returns input to the stage. */
  hide(): void;
  /** True while the gate waits; the bridge and the scene read it. */
  isOpen(): boolean;
  /** True while any recap picture is drawn (the leak observable). */
  picturesVisible(): boolean;
};

/** The dim that swallows every canvas tap while the gate is open. */
const createOverlay = (scene: Phaser.Scene): Phaser.GameObjects.Rectangle =>
  scene.add
    .rectangle(RESCUE_WIDTH / 2, RESCUE_HEIGHT / 2, RESCUE_WIDTH, RESCUE_HEIGHT, OVERLAY_COLOR, OVERLAY_ALPHA)
    .setDepth(OVERLAY_DEPTH)
    .setVisible(false);

/** The card's rounded panel. */
const createPanel = (scene: Phaser.Scene): Phaser.GameObjects.Graphics =>
  scene.add
    .graphics()
    .setDepth(PANEL_DEPTH)
    .setVisible(false)
    .fillStyle(PANEL_COLOR, PANEL_ALPHA)
    .fillRoundedRect(PANEL.x, PANEL.y, PANEL.width, PANEL.height, PANEL_RADIUS)
    .lineStyle(PANEL_STROKE_WIDTH, PANEL_STROKE, 1)
    .strokeRoundedRect(PANEL.x, PANEL.y, PANEL.width, PANEL.height, PANEL_RADIUS);

/** The x-centre of one recap picture, laid out from the card's own geometry. */
const recapCellX = (index: number): number =>
  PANEL.x + RECAP_MARGIN + GOAL_CELL_SIZE / 2 + index * (GOAL_CELL_SIZE + RECAP_GAP);

/** The three goal pictures, in story order. */
const createRecapCells = (scene: Phaser.Scene, reducedMotion: boolean): GoalPicture[] =>
  QUEST_GOALS.map((goal, index) =>
    createGoalPicture(scene, goal.picture, {
      x: recapCellX(index),
      y: RECAP_ROW_Y,
      depth: PICTURE_DEPTH,
      reducedMotion,
    }),
  );

/** The visible continue disc, its play triangle, and the authored hit target. */
const createContinueControl = (scene: Phaser.Scene) => {
  const target = TARGET_RECTS['recap-continue'];
  const centre = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
  const button = scene.add
    .circle(centre.x, centre.y, CONTINUE_RADIUS, CONTINUE_COLOR)
    .setStrokeStyle(CONTINUE_STROKE, CONTINUE_INK, 1)
    .setDepth(CONTINUE_DEPTH)
    .setVisible(false);
  const arrow = scene.add.graphics().setDepth(CONTINUE_DEPTH + 1).setVisible(false);
  arrow.fillStyle(CONTINUE_INK, 1);
  arrow.fillTriangle(
    centre.x - TRIANGLE_BACK,
    centre.y - TRIANGLE_HALF,
    centre.x - TRIANGLE_BACK,
    centre.y + TRIANGLE_HALF,
    centre.x + TRIANGLE_TIP,
    centre.y,
  );
  // The hit area is the authored 200 px target, not the smaller drawn disc.
  const hit = scene.add
    .zone(centre.x, centre.y, target.width, target.height)
    .setDepth(CONTINUE_DEPTH + 2);
  return { button, arrow, hit };
};

/** Builds the recap card and returns its show/hide hooks. */
export const createResumeRecap = (options: ResumeRecapOptions): ResumeRecap => {
  const { scene } = options;
  const gate = createRecapGate();
  const overlay = createOverlay(scene);
  const panel = createPanel(scene);
  const cells = createRecapCells(scene, options.reducedMotion);
  const { button, arrow, hit } = createContinueControl(scene);

  const setGateVisible = (visible: boolean): void => {
    overlay.setVisible(visible);
    panel.setVisible(visible);
    button.setVisible(visible);
    arrow.setVisible(visible);
    // The pictures belong to the gate: a closed gate must leave none on stage.
    cells.forEach((cell) => cell.setVisible(visible));
    if (visible) {
      hit.setInteractive({ useHandCursor: true });
      return;
    }
    hit.disableInteractive();
  };

  const hide = (): void => {
    gate.close();
    overlay.disableInteractive();
    setGateVisible(false);
  };

  hit.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {
    if (!gate.takeContinue()) {
      return;
    }
    hide();
    options.onResume();
  });

  // A fresh mount must never show the recap pictures on the play surface.
  setGateVisible(false);

  const show = (stamps: readonly Chapter[]): void => {
    gate.open(stamps);
    const goals = recapGoals(stamps);
    cells.forEach((cell, index) => {
      cell.setStamped(goals[index].stamped);
    });
    setGateVisible(true);
    // The dim swallows every canvas tap while the gate is open.
    overlay.setInteractive();
  };

  return {
    show,
    hide,
    isOpen: gate.isOpen,
    picturesVisible: () => cells.some((cell) => cell.isVisible()),
  };
};