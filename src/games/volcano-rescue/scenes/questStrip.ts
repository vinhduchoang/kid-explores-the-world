/**
 * The always-available three-picture quest strip (BR-RESCUE-04).
 *
 * The strip shows the three mission pictures and seals each one as its chapter
 * commits; tapping it re-speaks the goal the child is on, so a lost child can
 * always hear where the story goes next without any reading. It renders no
 * text: a picture and a stamped seal carry the whole message (BR-RESCUE-19).
 * The spoken "done" at a commit is the chapter-closing line the story machine
 * already dispatches, so the strip never invents a second announcement.
 *
 * The panel, pictures, seals, and marker are created once when the scene builds
 * its story UI — never per frame — and the strip reads the story kit's state on
 * every sync instead of keeping a second copy of it.
 */

import Phaser from 'phaser';

import type { TargetRect } from '../../../platform/contract';
import type { RescueLineId } from '../content/lines';
import { TARGET_RECTS, type RescueTargetId } from '../content/targets';
import { currentGoal, QUEST_GOALS, stampsFor, type QuestPicture, type QuestView } from '../questState';
import { createGoalPicture, GOAL_CELL_SIZE, type GoalPicture } from './questPictures';
import { logDev } from './storyPorts';

/** Story-UI paint order: above the cast, below the celebration and recap. */
const PANEL_DEPTH = 10;
const MARKER_DEPTH = 11;
const PICTURE_DEPTH = 12;
const TAP_DEPTH = 14;

const PANEL_COLOR = 0x4a2f1f;
const PANEL_ALPHA = 0.94;
const PANEL_STROKE = 0xffc94d;
const PANEL_STROKE_WIDTH = 4;
const PANEL_RADIUS = 18;
const MARKER_COLOR = 0xffc94d;
const MARKER_WIDTH = 56;
const MARKER_HEIGHT = 6;
/** The marker sits just inside the strip's bottom edge, under its picture. */
const MARKER_INSET = 10;
const MARKER_MOVE_MS = 220;

/** One rendered goal cell: the picture and whether its chapter committed. */
export type QuestCell = { picture: QuestPicture; stamped: boolean };

/** The pure view model the strip's sync applies. */
export type QuestStripModel = { cells: readonly QuestCell[]; currentIndex: number };

/**
 * Derives the strip's cells and current-goal marker from the machine state.
 *
 * The stamps come from the shared goal table (`stampsFor`), so the strip can
 * never show a stamp the recap would not show, and the marker follows the
 * machine's chapter rather than a UI copy of it.
 */
export const questStripModel = (state: QuestView): QuestStripModel => {
  const stamps = stampsFor(state);
  const current = currentGoal(state);

  return {
    cells: QUEST_GOALS.map((goal) => ({
      picture: goal.picture,
      stamped: stamps.includes(goal.chapter),
    })),
    currentIndex: QUEST_GOALS.findIndex((goal) => goal.id === current.id),
  };
};

/** What the strip needs from the scene it belongs to. */
export type QuestStripOptions = {
  scene: Phaser.Scene;
  /** Reduced motion snaps the marker instead of sliding it. */
  reducedMotion: boolean;
  /** The story kit's live state; the strip never stores its own copy. */
  getState(): QuestView;
  /** Re-speaks one authored goal line through the guide. */
  speak(lineId: RescueLineId): Promise<void>;
  /** The one viewport resolver the guide and the E2E bridge share. */
  viewportRect(id: RescueTargetId): TargetRect;
};

/** The strip's two duties: re-render progress, and report its measure. */
export type QuestStrip = {
  /** Re-renders the seals and the current-goal marker from the kit's state. */
  sync(): void;
  /** The strip's viewport rect, for the E2E target measurement. */
  viewportRect(): TargetRect;
};

/** The strip's authored rect; the three 120 px goal cells tile it exactly. */
const stripRect = (): TargetRect => TARGET_RECTS['quest-strip'];

/** The centre of one goal cell, derived from the authored strip rect. */
export const goalCellCentre = (index: number): { x: number; y: number } => {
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

/** Builds the three goal cells, in story order. */
const createCells = (scene: Phaser.Scene, reducedMotion: boolean): GoalPicture[] =>
  QUEST_GOALS.map((goal, index) =>
    createGoalPicture(scene, goal.picture, {
      ...goalCellCentre(index),
      depth: PICTURE_DEPTH,
      reducedMotion,
    }),
  );

/** The gold bar under the goal the child is playing. */
const createMarker = (scene: Phaser.Scene): Phaser.GameObjects.Rectangle => {
  const rect = stripRect();
  const first = goalCellCentre(0);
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
  const x = goalCellCentre(index).x;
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
      // A lost goal line must never cost the child the game (BR-RESCUE-18).
      logDev('the quest goal line could not be spoken.', error);
    });
  };
  createTapZone(scene, speakCurrentGoal);

  let markedIndex = 0;
  const sync = (): void => {
    const model = questStripModel(options.getState());
    cells.forEach((cell, index) => {
      cell.setStamped(model.cells[index].stamped);
    });
    if (model.currentIndex === markedIndex) {
      return;
    }
    markedIndex = model.currentIndex;
    moveMarker(scene, marker, markedIndex, reducedMotion);
  };

  return { sync, viewportRect: () => options.viewportRect('quest-strip') };
};