/**
 * The Shadow Puppet Festival's cast and the one assembly call, created once in
 * the scene's `create` phase (CK-33).
 *
 * `createFestivalArt` composes the static stage set (`stageSet.ts`) with the
 * moving cast: the floor lamp and its stand, the three rack puppets, the bell,
 * the decorative lanterns, both Cô Đèn portrait poses, and the M3 ghost
 * silhouettes. Every placement reads `projection.ts` and `content/targets.ts`,
 * so the art, the guide pulses, and the E2E rects cannot drift.
 *
 * The lantern flicker is the set's only decorative motion. It starts here only
 * when the mount says motion is welcome, and is never started under reduced
 * motion (BR-SHADOW-12).
 *
 * Nothing here is constructed during play: the story only mutates these
 * objects (moves the lamp, hangs a puppet, shows a portrait), which keeps the
 * per-frame loop allocation-free (playSurfaceAudit).
 */

import Phaser from 'phaser';

import { TARGET_RECTS, type ShadowTargetId } from '../content/targets';
import type { PuppetId } from '../projection';
import { HOME_RAILS, TARGET_DETENTS } from '../storyState';
import { startLanternFlicker } from './lanternFlicker';
import { applyProjectionToSprite } from './projectionShadows';
import { ART_DEPTH } from './sceneLayers';
import { createStageSet } from './stageSet';
import { FESTIVAL_TEXTURES, type FestivalTextureKey } from './textures';

/** The M3 target composition is faint but readable above the live shadows. */
export const GHOST_ALPHA = 0.34;
/** The dialogue pose waits hidden in the free band between the quest strip and bell. */
const PORTRAIT_RECT = { x: 400, y: 32, width: 160, height: 200 } as const;
/** Two lanterns hang in the stage wing, clear of every target and rail. */
const LANTERN_SPOTS = [
  { x: 55, y: 230 },
  { x: 55, y: 480 },
] as const;

/** Everything the art builder accepts from its mount. */
export type FestivalArtOptions = {
  /**
   * The mount's reduced-motion read. The platform probe answers false when the
   * preference is unavailable, so an omitted flag means decorative motion is
   * welcome — every mount passes the probe's own answer.
   */
  reducedMotion?: boolean;
};

/** Both Cô Đèn portrait poses the dialogue cards may show. */
export type PortraitPose = 'worried' | 'happy';

/** The scene objects the interaction and story layers share. */
export type FestivalArt = {
  /** Sprites for moving or pulsing targets; static targets resolve from TARGET_RECTS. */
  byTarget: Partial<Record<ShadowTargetId, Phaser.GameObjects.Image>>;
  lamp: Phaser.GameObjects.Image;
  bell: Phaser.GameObjects.Image;
  puppets: Record<PuppetId, Phaser.GameObjects.Image>;
  ghostOutlines: Record<PuppetId, Phaser.GameObjects.Image>;
  portraits: Record<PortraitPose, Phaser.GameObjects.Image>;
  lanterns: Phaser.GameObjects.Image[];
  screenFace: Phaser.GameObjects.Image;
  /** The warm paper wash; hidden until the beam reaches the screen. */
  screenGlow: Phaser.GameObjects.Rectangle;
  /** The visible teaching beam; hidden until the lamp sits on the stand. */
  beam: Phaser.GameObjects.Graphics;
};

/** Each puppet's texture and its rack target, so art and guide agree. */
const PUPPET_ART: Readonly<
  Record<PuppetId, { texture: FestivalTextureKey; target: ShadowTargetId }>
> = {
  moon: { texture: 'puppet-moon', target: 'puppet-moon' },
  bird: { texture: 'puppet-bird', target: 'puppet-bird' },
  rabbit: { texture: 'puppet-rabbit', target: 'puppet-rabbit' },
};

/** Places a texture at a declared target and sizes it to that target's rect. */
const placeAtTarget = (
  scene: Phaser.Scene,
  texture: FestivalTextureKey,
  id: ShadowTargetId,
  depth: number,
): Phaser.GameObjects.Image => {
  const rect = TARGET_RECTS[id];
  return scene.add
    .image(rect.x + rect.width / 2, rect.y + rect.height / 2, texture)
    .setDisplaySize(rect.width, rect.height)
    .setDepth(depth);
};

/** The three draggable puppets, waiting in their rack slots. */
const createPuppets = (scene: Phaser.Scene): Record<PuppetId, Phaser.GameObjects.Image> => {
  const puppet = (id: PuppetId): Phaser.GameObjects.Image =>
    placeAtTarget(scene, PUPPET_ART[id].texture, PUPPET_ART[id].target, ART_DEPTH.puppets);

  const puppets = { moon: puppet('moon'), bird: puppet('bird'), rabbit: puppet('rabbit') };
  for (const sprite of Object.values(puppets)) {
    sprite.setInteractive({ useHandCursor: true });
  }
  return puppets;
};

/** The M3 target composition, drawn as faint silhouettes on its shadow rects. */
const createGhostOutlines = (scene: Phaser.Scene): Record<PuppetId, Phaser.GameObjects.Image> => {
  const ghost = (puppet: PuppetId): Phaser.GameObjects.Image => {
    const sprite = scene.add
      .image(0, 0, PUPPET_ART[puppet].texture)
      .setAlpha(GHOST_ALPHA)
      .setDepth(ART_DEPTH.ghostOutlines)
      .setVisible(false);
    applyProjectionToSprite(sprite, {
      puppet,
      rail: HOME_RAILS[puppet],
      detent: TARGET_DETENTS[puppet],
    });
    return sprite;
  };
  return { moon: ghost('moon'), bird: ghost('bird'), rabbit: ghost('rabbit') };
};

/** The two decorative lanterns; their flicker starts only when motion is welcome. */
const createLanterns = (scene: Phaser.Scene): Phaser.GameObjects.Image[] => {
  const spec = FESTIVAL_TEXTURES.lantern;
  return LANTERN_SPOTS.map((spot) =>
    scene.add
      .image(spot.x, spot.y, 'lantern')
      .setDisplaySize(spec.width, spec.height)
      .setDepth(ART_DEPTH.lanterns),
  );
};

/** Both portrait poses wait hidden; the dialogue layer shows one per line. */
const createPortraits = (
  scene: Phaser.Scene,
): Record<PortraitPose, Phaser.GameObjects.Image> => {
  const portrait = (texture: FestivalTextureKey): Phaser.GameObjects.Image =>
    scene.add
      .image(
        PORTRAIT_RECT.x + PORTRAIT_RECT.width / 2,
        PORTRAIT_RECT.y + PORTRAIT_RECT.height / 2,
        texture,
      )
      .setDisplaySize(PORTRAIT_RECT.width, PORTRAIT_RECT.height)
      .setDepth(ART_DEPTH.portraits)
      .setVisible(false);
  return { worried: portrait('co-den-worried'), happy: portrait('co-den-happy') };
};

/** Creates the static stage set and the moving cast, all once per mount. */
export const createFestivalArt = (
  scene: Phaser.Scene,
  options: FestivalArtOptions = {},
): FestivalArt => {
  const stage = createStageSet(scene);

  // The lamp waits on its floor rect (its target centre). The stand's light
  // point is GEOMETRY.lamp (200, 360), the projection origin the story
  // switches to once the child lifts the lamp there.
  const lamp = placeAtTarget(scene, 'lamp', 'lamp', ART_DEPTH.lamp).setInteractive({
    useHandCursor: true,
  });
  // The stand has no shipped SVG; it is drawn as stage furniture in stageSet.ts.
  const bell = placeAtTarget(scene, 'bell', 'bell', ART_DEPTH.bell).setInteractive({
    useHandCursor: true,
  });
  const puppets = createPuppets(scene);
  const lanterns = createLanterns(scene);
  startLanternFlicker(scene, lanterns, { reducedMotion: options.reducedMotion ?? false });

  return {
    byTarget: {
      lamp,
      bell,
      'puppet-moon': puppets.moon,
      'puppet-bird': puppets.bird,
      'puppet-rabbit': puppets.rabbit,
    },
    lamp,
    bell,
    puppets,
    ghostOutlines: createGhostOutlines(scene),
    portraits: createPortraits(scene),
    lanterns,
    screenFace: stage.screenFace,
    screenGlow: stage.screenGlow,
    beam: stage.beam,
  };
};