/**
 * The always-available three-picture quest strip (BR-SHADOW-04).
 *
 * The strip shows the three mission pictures and seals each one as its mission
 * commits; tapping it re-speaks the goal the child is on, so a lost child can
 * always hear where the story goes next without any reading. It renders no
 * text: a picture and a stamped seal carry the whole message (BR-SHADOW-03).
 *
 * The panel, pictures, seals, and marker are created once in the scene's
 * `create` phase — never per frame — and the strip reads the story kit's state
 * on every sync instead of keeping a second copy of it.
 */

import Phaser from 'phaser';

import type { TargetRect } from '../../../platform/contract';
import type { ShadowLineId } from '../content/lines';
import { TARGET_RECTS, type ShadowTargetId } from '../content/targets';
import { currentGoal, QUEST_GOALS, stampsFor, type QuestView } from '../questState';
import { createGoalPicture, GOAL_CELL_SIZE, type GoalPicture } from './questPictures';

/** Story-UI paint order: above the cast (depth 9), below the celebration and recap. */
const PANEL_DEPTH = 10;
const MARKER_DEPTH = 11;
const PICTURE_DEPTH = 12;
const TAP_DEPTH = 14;

const PANEL_COLOR = 0x3b2a4a;
const PANEL_ALPHA = 0.94;
const PANEL_STROKE = 0xf7b32b;
const PANEL_STROKE_WIDTH = 4;
const PANEL_RADIUS = 18;
const MARKER_COLOR = 0xf7b32b;
const MARKER_WIDTH = 56;
const MARKER_HEIGHT = 6;
/** The marker sits just inside the strip's bottom edge, under its picture. */
const MARKER_INSET = 10;
const MARKER_MOVE_MS = 220;

/** What the strip needs from the scene it belongs to. */
export type QuestStripOptions = {
  scene: Phaser.Scene;
  /** Reduced motion snaps the marker instead of sliding it. */
  reducedMotion: boolean;
  /** The story kit's live state; the strip never stores its own copy. */
  getState(): QuestView;
  /** Re-speaks one authored goal line through the guide. */
  speak(lineId: ShadowLineId): Promise<void>;
  /** The one viewport resolver the guide and the E2E bridge share. */
  viewportRect(id: ShadowTargetId): TargetRect;
};

/** The strip's two duties: re-render progress, and report its measure. */
export type QuestStrip = {
  /** Re-renders the seals and the current-goal marker from the kit's state. */
  sync(): void;
  /** The strip's viewport rect, for the E2E target measurement. */
  viewportRect(): TargetRect;
};

/** The strip's authored rect; the three goal cells tile it exactly. */
const stripRect = (): TargetRect => TARGET_RECTS['quest-strip'];

/** The centre of one goal cell, derived from the authored strip rect. */
const cellCentre = (index: number): { x: number; y: number } => {
  const rect = stripRect();
  return {
    x: rect.x + GOAL_CELL_SIZE * (index + 0.5),
    y: rect.y + GOAL_CELL_SIZE / 2,
  };
};

/** Draws the rounded panel the pictures and seals sit on. */
const createPanel = (scene: Phaser.Scene): void => {
  const rect = stripRect();
  scene.add
    .graphics()
    .setDepth(PANEL_DEPTH)
    .fillStyle(PANEL_COLOR, PANEL_ALPHA)
    .fillRoundedRect(rect.x, rect.y, rect.width, rect.height, PANEL_RADIUS)
    .lineStyle(PANEL_STROKE_WIDTH, PANEL_STROKE, 1)
    .strokeRoundedRect(rect.x, rect.y, rect.width, rect.height, PANEL_RADIUS);
};

/** Builds the three goal cells, in mission order. */
const createCells = (scene: Phaser.Scene, reducedMotion: boolean): GoalPicture[] =>
  QUEST_GOALS.map((goal) => {
    const centre = cellCentre(goal.mission - 1);
    return createGoalPicture(scene, goal.picture, {
      ...centre,
      depth: PICTURE_DEPTH,
      reducedMotion,
    });
  });

/** The gold bar under the goal the child is playing. */
const createMarker = (scene: Phaser.Scene): Phaser.GameObjects.Rectangle => {
  const rect = stripRect();
  const first = cellCentre(0);
  return scene.add
    .rectangle(first.x, rect.y + rect.height - MARKER_INSET, MARKER_WIDTH, MARKER_HEIGHT, MARKER_COLOR)
    .setDepth(MARKER_DEPTH);
};

/** Slides the marker to the goal's cell; reduced motion snaps it there. */
const moveMarker = (
  scene: Phaser.Scene,
  marker: Phaser.GameObjects.Rectangle,
  index: number,
  reducedMotion: boolean,
): void => {
  scene.tweens.killTweensOf(marker);
  const x = cellCentre(index).x;
  if (reducedMotion) {
    marker.setX(x);
    return;
  }
  scene.tweens.add({ targets: marker, x, duration: MARKER_MOVE_MS, ease: 'Quad.easeOut' });
};

/** A transparent zone over the whole strip, so anywhere on it re-speaks. */
const createTapZone = (scene: Phaser.Scene, onTap: () => void): void => {
  const rect = stripRect();
  const zone = scene.add
    .zone(rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width, rect.height)
    .setDepth(TAP_DEPTH)
    .setInteractive({ useHandCursor: true });

  zone.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, onTap);
};

/** Builds the strip and returns its sync and measure hooks. */
export const createQuestStrip = (options: QuestStripOptions): QuestStrip => {
  const { scene, reducedMotion } = options;
  createPanel(scene);
  const cells = createCells(scene, reducedMotion);
  const marker = createMarker(scene);

  const speakCurrentGoal = (): void => {
    const lineId = currentGoal(options.getState()).lineId;
    void options.speak(lineId).catch((error: unknown) => {
      // A lost goal line must never cost the child the game (BR-SHADOW-13).
      if (import.meta.env.DEV) {
        console.warn('[shadow-puppet] the quest goal line could not be spoken.', error);
      }
    });
  };
  createTapZone(scene, speakCurrentGoal);

  let markedMission = QUEST_GOALS[0].mission;
  const sync = (): void => {
    const state = options.getState();
    const stamps = stampsFor(state);
    cells.forEach((cell, index) => {
      cell.setStamped(stamps.includes(QUEST_GOALS[index].mission));
    });
    const mission = currentGoal(state).mission;
    if (mission === markedMission) {
      return;
    }
    markedMission = mission;
    moveMarker(scene, marker, mission - 1, reducedMotion);
  };

  return { sync, viewportRect: () => options.viewportRect('quest-strip') };
};