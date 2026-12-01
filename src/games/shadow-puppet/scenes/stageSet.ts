/**
 * The Shadow Puppet Festival's static stage set, created once in `create`.
 *
 * The split view reads one geometry: the backstage cutaway holds the lamp's
 * stand, the three depth rails, and the puppet rack; the audience paper screen
 * is where the beam lands and the projected shadows appear. Every placement
 * derives from `projection.ts` and `content/targets.ts`, so the art, the guide
 * pulses, and the E2E rects cannot drift.
 *
 * The set is scenery, not state: the story moves the lamp and the puppets but
 * never touches the backdrop, rails, or rack. Objects are constructed only
 * here and in `art.ts`, never during play (playSurfaceAudit).
 */

import Phaser from 'phaser';

import { TARGET_RECTS } from '../content/targets';
import { FESTIVAL_HEIGHT } from '../designSurface';
import { DETENT_IDS, GEOMETRY, PUPPET_DESIGN_SIZE, RAIL_IDS } from '../projection';
import { ART_DEPTH } from './sceneLayers';
import { FESTIVAL_TEXTURES } from './textures';

/** The dark table the rails and their depth beads are drawn in. */
const RAIL_COLOR = 0x4a3554;
const DETENT_BEAD_COLOR = 0x8a6a52;
const RAIL_THICKNESS = 10;
const RAIL_END_GAP = 10;
/** The warm cone the lamp throws and the wash it leaves on the paper. */
const BEAM_COLOR = 0xffe3a3;
const BEAM_ALPHA = 0.16;
const GLOW_COLOR = 0xffd9a0;
/** The stand is furniture, not a shipped SVG: a post with a broad foot. */
const STAND_COLOR = 0x5c4436;
const STAND_STROKE = 0x2f2119;
const STAND_FOOT_HEIGHT = 24;
const STAND_POST_WIDTH = 24;

/** The fixed stage furniture the character layers draw over. */
export type StageSet = {
  screenFace: Phaser.GameObjects.Image;
  /** The warm paper wash; hidden until the beam reaches the screen. */
  screenGlow: Phaser.GameObjects.Rectangle;
  /** The visible teaching beam; hidden until the lamp sits on the stand. */
  beam: Phaser.GameObjects.Graphics;
};

/** The backstage backdrop and the paper screen's cutaway profile. */
const createBackdrop = (scene: Phaser.Scene): void => {
  const { bounds } = GEOMETRY.screen;
  scene.add
    .image(bounds.left / 2, FESTIVAL_HEIGHT / 2, 'stage-backdrop')
    .setDisplaySize(bounds.left, FESTIVAL_HEIGHT)
    .setDepth(ART_DEPTH.backdrop);

  const side = FESTIVAL_TEXTURES['screen-side'];
  scene.add
    .image(GEOMETRY.screen.x, (bounds.top + bounds.bottom) / 2, 'screen-side')
    .setDisplaySize(side.width, bounds.bottom - bounds.top)
    .setDepth(ART_DEPTH.screenSide);
};

/** The audience paper screen and the wash the beam leaves on it. */
const createAudienceScreen = (
  scene: Phaser.Scene,
): { face: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Rectangle } => {
  const { bounds } = GEOMETRY.screen;
  const width = bounds.right - bounds.left;
  const height = bounds.bottom - bounds.top;
  const x = (bounds.left + bounds.right) / 2;
  const y = (bounds.top + bounds.bottom) / 2;

  const face = scene.add
    .image(x, y, 'screen-face')
    .setDisplaySize(width, height)
    .setDepth(ART_DEPTH.screenFace);
  const glow = scene.add
    .rectangle(x, y, width, height, GLOW_COLOR)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setAlpha(0)
    .setDepth(ART_DEPTH.screenGlow)
    .setVisible(false);

  return { face, glow };
};

/** The projector cone from the stand's lamp point to the screen profile. */
const createBeam = (scene: Phaser.Scene): Phaser.GameObjects.Graphics => {
  const beam = scene.add.graphics().setDepth(ART_DEPTH.beam).setVisible(false);
  beam.fillStyle(BEAM_COLOR, BEAM_ALPHA);
  beam.fillTriangle(
    GEOMETRY.lamp.x,
    GEOMETRY.lamp.y,
    GEOMETRY.screen.x,
    GEOMETRY.screen.bounds.top,
    GEOMETRY.screen.x,
    GEOMETRY.screen.bounds.bottom,
  );
  return beam;
};

/** The three depth rails, with one bead at every authored detent. */
const createRails = (scene: Phaser.Scene): void => {
  const firstDetent = GEOMETRY.detents['near-lamp'];
  // The rail starts beyond the biggest puppet's outer edge, so a near-lamp
  // puppet never overhangs the rail it slides along.
  const left = firstDetent - PUPPET_DESIGN_SIZE / 2 - RAIL_END_GAP;
  const right = GEOMETRY.screen.x - RAIL_END_GAP;

  for (const rail of RAIL_IDS) {
    const y = GEOMETRY.rails[rail];
    scene.add
      .rectangle((left + right) / 2, y, right - left, RAIL_THICKNESS, RAIL_COLOR)
      .setDepth(ART_DEPTH.rails);
    for (const detent of DETENT_IDS) {
      scene.add
        .circle(GEOMETRY.detents[detent], y, RAIL_THICKNESS / 2, DETENT_BEAD_COLOR)
        .setDepth(ART_DEPTH.detentBeads);
    }
  }
};

/** The lamp's stand: a broad foot with a post up to the lamp's light point. */
const createStand = (scene: Phaser.Scene): void => {
  const rect = TARGET_RECTS.stand;
  const centreX = rect.x + rect.width / 2;
  const footTop = rect.y + rect.height - STAND_FOOT_HEIGHT;

  scene.add
    .rectangle(centreX, footTop + STAND_FOOT_HEIGHT / 2, rect.width, STAND_FOOT_HEIGHT, STAND_COLOR)
    .setStrokeStyle(5, STAND_STROKE)
    .setDepth(ART_DEPTH.props);
  scene.add
    .rectangle(
      centreX,
      (GEOMETRY.lamp.y + footTop) / 2,
      STAND_POST_WIDTH,
      footTop - GEOMETRY.lamp.y,
      STAND_COLOR,
    )
    .setDepth(ART_DEPTH.props);
};

/** The puppet rack's box is the span of its three declared slots. */
const createRack = (scene: Phaser.Scene): void => {
  const first = TARGET_RECTS['rack-moon'];
  const last = TARGET_RECTS['rack-rabbit'];
  const width = last.x + last.width - first.x;

  scene.add
    .image(first.x + width / 2, first.y + first.height / 2, 'puppet-rack')
    .setDisplaySize(width, first.height)
    .setDepth(ART_DEPTH.props);
};

/** Creates the static stage set and returns the objects the story lights up. */
export const createStageSet = (scene: Phaser.Scene): StageSet => {
  createBackdrop(scene);
  const screen = createAudienceScreen(scene);
  const beam = createBeam(scene);
  createRails(scene);
  createStand(scene);
  createRack(scene);

  return { screenFace: screen.face, screenGlow: screen.glow, beam };
};