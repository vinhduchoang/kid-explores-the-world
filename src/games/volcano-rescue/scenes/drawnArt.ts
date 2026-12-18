/**
 * The canvas-drawn Volcano Rescue pieces (CK-19, CK-28).
 *
 * Every object without a shipped SVG — the walker, the mountain, the water
 * tower, the hose connector, the truck-pump dial, and the round action button
 * — is drawn once here into a generated texture with authored, fixed
 * geometry. The scene creates one sprite per texture in its create phase and
 * only mutates it afterwards, so motion stays deterministic and the
 * per-frame loop stays allocation-free.
 */

import type Phaser from 'phaser';

import {
  GAUGE_RECT,
  HUD_ART,
  SPRAY_ART_HEIGHT,
  SPRAY_ART_WIDTH,
  SPRAY_MARKER_SIZE,
} from './bigFixVisuals';

/** Draws one object into a new texture, then releases the drawing pen. */
const generateTexture = (
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (pen: Phaser.GameObjects.Graphics) => void,
): void => {
  if (scene.textures.exists(key)) {
    return;
  }
  const pen = scene.add.graphics();
  draw(pen);
  pen.generateTexture(key, width, height);
  pen.destroy();
};

/** The child's walker: a small golden pup, feet anchored at the bottom. */
const drawWalker = (pen: Phaser.GameObjects.Graphics): void => {
  pen.fillStyle(0xc98a2f, 1);
  pen.fillEllipse(60, 90, 56, 44);
  pen.fillStyle(0xf2c264, 1);
  pen.fillCircle(60, 46, 26);
  pen.fillStyle(0x8a5a2b, 1);
  pen.fillEllipse(44, 26, 16, 22);
  pen.fillEllipse(76, 26, 16, 22);
  pen.fillStyle(0xffffff, 1);
  pen.fillCircle(49, 40, 4);
  pen.fillCircle(71, 40, 4);
  pen.fillStyle(0x2b1f1a, 1);
  pen.fillCircle(49, 40, 2);
  pen.fillCircle(71, 40, 2);
};

/** The mountain the child taps: a slope with a snow cap. */
const drawMountain = (pen: Phaser.GameObjects.Graphics): void => {
  pen.fillStyle(0x7a6a57, 1);
  pen.fillTriangle(30, 190, 120, 30, 210, 190);
  pen.fillStyle(0xf5f1e8, 1);
  pen.fillTriangle(96, 78, 120, 30, 144, 78);
};

/** The water tower the hose connects to: legs, tank, and a little roof. */
const drawTower = (pen: Phaser.GameObjects.Graphics): void => {
  pen.fillStyle(0x8a7a6a, 1);
  pen.fillRect(52, 96, 12, 52);
  pen.fillRect(96, 96, 12, 52);
  pen.fillStyle(0x8ab4d8, 1);
  pen.fillCircle(80, 76, 46);
  pen.lineStyle(5, 0x3b2a1f, 1);
  pen.strokeCircle(80, 76, 46);
  pen.fillStyle(0xb0703f, 1);
  pen.fillTriangle(58, 34, 102, 34, 80, 10);
};

/** The hose's connector pad: a golden ring around a water-blue centre. */
const drawHoseEnd = (pen: Phaser.GameObjects.Graphics): void => {
  pen.fillStyle(0xf3c969, 1);
  pen.fillCircle(60, 60, 42);
  pen.fillStyle(0x59c3ff, 1);
  pen.fillCircle(60, 60, 26);
  pen.lineStyle(8, 0x3b2a1f, 1);
  pen.strokeCircle(60, 60, 42);
};

/** The truck-pump dial: a dark housing and a golden handle face. */
const drawTruckPump = (pen: Phaser.GameObjects.Graphics): void => {
  pen.fillStyle(0x3b2a1f, 1);
  pen.fillCircle(60, 60, 44);
  pen.fillStyle(0xf3c969, 1);
  pen.fillCircle(60, 60, 26);
  pen.fillStyle(0x2b1f1a, 1);
  pen.fillRect(56, 22, 8, 40);
};

/** The round action button: tap-to-talk, tap-to-continue, hold-to-spray. */
const drawActionButton = (pen: Phaser.GameObjects.Graphics): void => {
  pen.fillStyle(0xf3c969, 1);
  pen.fillCircle(60, 60, 52);
  pen.lineStyle(6, 0x3b2a1f, 1);
  pen.strokeCircle(60, 60, 52);
  pen.fillStyle(0x3b2a1f, 1);
  pen.fillTriangle(44, 40, 44, 80, 82, 60);
};

/** The aim reticle: a water-blue ring, four brackets, and a droplet centre. */
const drawReticle = (pen: Phaser.GameObjects.Graphics): void => {
  const centre = SPRAY_MARKER_SIZE / 2;
  const ticks: readonly [number, number, number, number][] = [
    [centre, centre - 54, centre, centre - 38],
    [centre, centre + 38, centre, centre + 54],
    [centre - 54, centre, centre - 38, centre],
    [centre + 38, centre, centre + 54, centre],
  ];
  pen.lineStyle(8, 0x3b2a1f, 0.9);
  pen.strokeCircle(centre, centre, 44);
  pen.lineStyle(4, 0x9ad7ff, 1);
  pen.strokeCircle(centre, centre, 44);
  pen.lineStyle(5, 0x9ad7ff, 1);
  for (const [x1, y1, x2, y2] of ticks) {
    pen.lineBetween(x1, y1, x2, y2);
  }
  pen.fillStyle(0x9ad7ff, 1);
  pen.fillTriangle(centre, centre - 12, centre - 7, centre, centre + 7, centre);
  pen.fillEllipse(centre, centre + 3, 14, 18);
};

/** The water splash: a bright burst with droplets fanning over the lava. */
const drawSpray = (pen: Phaser.GameObjects.Graphics): void => {
  const droplets: readonly [number, number, number][] = [
    [104, 22, 8],
    [122, 38, 6],
    [108, 56, 7],
    [88, 16, 5],
    [138, 52, 5],
    [78, 62, 4],
    [132, 18, 4],
  ];
  pen.fillStyle(0x9ad7ff, 0.9);
  pen.fillEllipse(58, 40, 72, 34);
  pen.fillStyle(0xd9f2ff, 0.95);
  pen.fillEllipse(58, 40, 44, 20);
  pen.fillStyle(0x59c3ff, 1);
  for (const [x, y, radius] of droplets) {
    pen.fillCircle(x, y, radius);
  }
  pen.lineStyle(4, 0x3b2a1f, 0.35);
  pen.strokeEllipse(58, 40, 72, 34);
};

/** The tank-gauge frame: a dark rounded tank with blue ticks and a cap. */
const drawGaugeFrame = (pen: Phaser.GameObjects.Graphics): void => {
  const width = GAUGE_RECT.width + 16;
  const height = GAUGE_RECT.height + 16;
  pen.lineStyle(7, 0x3b2a1f, 0.9);
  pen.strokeRoundedRect(4, 4, width - 8, height - 8, 18);
  pen.lineStyle(3, 0x9ad7ff, 0.9);
  pen.strokeRoundedRect(8, 8, width - 16, height - 16, 14);
  pen.lineStyle(3, 0x9ad7ff, 0.6);
  for (const fraction of [0.25, 0.5, 0.75]) {
    const y = 8 + (height - 16) * fraction;
    pen.lineBetween(12, y, 22, y);
    pen.lineBetween(width - 22, y, width - 12, y);
  }
};

/** Generates every canvas-drawn texture once (idempotent per scene). */
export const createDrawnTextures = (scene: Phaser.Scene): void => {
  generateTexture(scene, 'rescue-walker', 120, 120, drawWalker);
  generateTexture(scene, 'rescue-mountain', 240, 200, drawMountain);
  generateTexture(scene, 'rescue-tower', 160, 160, drawTower);
  generateTexture(scene, 'rescue-hose-end', 120, 120, drawHoseEnd);
  generateTexture(scene, 'rescue-truck-pump', 120, 120, drawTruckPump);
  generateTexture(scene, 'rescue-action', 120, 120, drawActionButton);
  generateTexture(scene, HUD_ART.reticle, SPRAY_MARKER_SIZE, SPRAY_MARKER_SIZE, drawReticle);
  generateTexture(scene, HUD_ART.spray, SPRAY_ART_WIDTH, SPRAY_ART_HEIGHT, drawSpray);
  generateTexture(
    scene,
    HUD_ART.gaugeFrame,
    GAUGE_RECT.width + 16,
    GAUGE_RECT.height + 16,
    drawGaugeFrame,
  );
};