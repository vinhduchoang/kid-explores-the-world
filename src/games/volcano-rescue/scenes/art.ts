/**
 * The Volcano Rescue cast and scenery, created once in the scene's create
 * phase: backdrops, walker, Pip, the mountain smoke reveal, the travel and
 * repair target sprites, and the Big Fix props (river and barrier). Shipped
 * SVGs draw through their authored texture keys; the pieces without a shipped
 * file draw once in `drawnArt.ts`. Nothing is constructed during play.
 */

import Phaser from 'phaser';

import { fitArtInBox, type TargetRect } from '../../../platform/contract';
import { TARGET_RECTS, type RescueTargetId } from '../content/targets';
import type { StoryState, ZoneId } from '../storyState';
import { LAVA_RIVER_Y } from './bigFixVisuals';
import { PICTURE_ART, STORY_ART, type StoryArt } from './dialogueLooks';
import { createDrawnTextures } from './drawnArt';
import { createEruptionReveal } from './eruptionReveal';
import { WALK_GROUND_Y } from './movementLayout';
import type { PromptSprites } from './promptController';
import { rectCenter } from './targetGeometry';
import { visibleZoneProps } from './zoneVisibility';

/** Paint order: world art above the backdrops, the cast above the road. */
const WORLD_DEPTH = 2;
const CAST_DEPTH = 6;

/** Everything the scene art owns for one mount. */
export type RescueArt = {
  backdrops: Readonly<Record<ZoneId, Phaser.GameObjects.Image>>;
  walker: Phaser.GameObjects.Image;
  pip: Phaser.GameObjects.Image;
  /** Live sprites for the moved guide targets; static targets use rects. */
  byTarget: PromptSprites;
  /** The art-owned river the Big Fix view tints; x is its leading edge. */
  lavaRiver: Phaser.GameObjects.Image;
  /** The art-owned rock barrier the Big Fix view reveals at round three. */
  barrier: Phaser.GameObjects.Image;
  /** Plays the mountain rumble and smoke; a short authored reveal. */
  erupt(onDone: () => void): void;
  /**
   * Shows the committed beat's props, hides the rest, and parks the hose-end
   * connector at the tower once `hoseConnected`, so a restored run never keeps
   * an old drag's position.
   */
  syncStory(state: Pick<StoryState, 'zone' | 'chapter' | 'beat' | 'hoseConnected'>): void;
};

/** Everything the art builder accepts from its mount. */
export type RescueArtOptions = {
  reducedMotion: boolean;
};

/** One full-surface backdrop, keyed by the zone it paints. */
export const ZONE_BACKDROP_TEXTURE: Readonly<Record<ZoneId, StoryArt['texture']>> = {
  village: 'village-backdrop',
  'repair-station': 'repair-backdrop',
  'lava-front': 'lava-front-backdrop',
};

// Visibility is owned by `visibleZoneProps` (beat-scoped), not a zone list.

/** Places a shipped texture at its authored rect, fitted without distortion. */
const placeStoryArt = (
  scene: Phaser.Scene,
  art: StoryArt,
  rect: TargetRect,
  depth: number,
): Phaser.GameObjects.Image => {
  const box = fitArtInBox(art, { width: rect.width, height: rect.height });
  return scene.add
    .image(rect.x + rect.width / 2, rect.y + rect.height / 2, art.texture)
    .setDisplaySize(box.width, box.height)
    .setDepth(depth);
};

/** One canvas-drawn target sprite at its authored rect. */
const placeDrawnAt = (
  scene: Phaser.Scene,
  key: string,
  id: RescueTargetId,
): Phaser.GameObjects.Image => {
  const rect = TARGET_RECTS[id];
  return scene.add
    .image(rect.x + rect.width / 2, rect.y + rect.height / 2, key)
    .setDisplaySize(rect.width, rect.height)
    .setDepth(WORLD_DEPTH);
};

/** Builds the backdrops the zone layers fade between. */
const createBackdrops = (
  scene: Phaser.Scene,
): Readonly<Record<ZoneId, Phaser.GameObjects.Image>> =>
  Object.fromEntries(
    (Object.keys(ZONE_BACKDROP_TEXTURE) as ZoneId[]).map((zone) => [
      zone,
      scene.add
        .image(640, 360, ZONE_BACKDROP_TEXTURE[zone])
        .setDisplaySize(1280, 720)
        .setDepth(WORLD_DEPTH - 1),
    ]),
  ) as Readonly<Record<ZoneId, Phaser.GameObjects.Image>>;

/** The walker, Pip, and the target sprites. */
const createCast = (
  scene: Phaser.Scene,
): Pick<RescueArt, 'walker' | 'pip' | 'byTarget'> => ({
  walker: scene.add
    .image(640, WALK_GROUND_Y, 'rescue-walker')
    .setOrigin(0.5, 1)
    .setDepth(CAST_DEPTH)
    .setVisible(false),
  pip: scene.add
    .image(560, WALK_GROUND_Y, STORY_ART.pip.texture)
    .setDisplaySize(STORY_ART.pip.width, STORY_ART.pip.height)
    .setOrigin(0.5, 1)
    .setDepth(CAST_DEPTH)
    .setVisible(false),
  byTarget: {
    mountain: placeDrawnAt(scene, 'rescue-mountain', 'mountain'),
    cart: placeStoryArt(scene, STORY_ART.cart, TARGET_RECTS.cart, WORLD_DEPTH),
    wrench: placeStoryArt(scene, STORY_ART.wrench, TARGET_RECTS.wrench, WORLD_DEPTH),
    'water-tower': placeDrawnAt(scene, 'rescue-tower', 'water-tower'),
    'hose-end': placeDrawnAt(scene, 'rescue-hose-end', 'hose-end'),
    'truck-pump': placeDrawnAt(scene, 'rescue-truck-pump', 'truck-pump'),
    'context-button': placeDrawnAt(scene, 'rescue-action', 'context-button'),
  },
});

/** The lava river (its x is the leading edge the Big Fix pins) and the barrier. */
const createFixProps = (
  scene: Phaser.Scene,
): Pick<RescueArt, 'lavaRiver' | 'barrier'> => ({
  lavaRiver: scene.add
    .image(640, LAVA_RIVER_Y, PICTURE_ART.lava.texture)
    .setOrigin(0, 0.5)
    .setDisplaySize(PICTURE_ART.lava.width, PICTURE_ART.lava.height)
    .setDepth(WORLD_DEPTH)
    .setVisible(false),
  barrier: scene.add
    .image(1000, LAVA_RIVER_Y, PICTURE_ART.rock.texture)
    .setDisplaySize(PICTURE_ART.rock.width, PICTURE_ART.rock.height)
    .setDepth(WORLD_DEPTH + 1)
    .setVisible(false),
});

/** Builds every cast and prop once, hidden until the first committed-beat sync. */
export const createRescueArt = (
  scene: Phaser.Scene,
  options: RescueArtOptions,
): RescueArt => {
  createDrawnTextures(scene);
  const backdrops = createBackdrops(scene);
  const cast = createCast(scene);
  const props = createFixProps(scene);

  const syncStory = (state: Pick<StoryState, 'zone' | 'chapter' | 'beat' | 'hoseConnected'>): void => {
    const visible = visibleZoneProps(state);
    for (const [id, sprite] of Object.entries(cast.byTarget)) {
      sprite?.setVisible(visible.has(id as RescueTargetId));
    }
    props.lavaRiver.setVisible(state.zone === 'lava-front');
    // The connector parks at the tower once the hose is connected; a live
    // drag tween is killed only by the commit that moves it, so a wrong
    // release's wobble-back still plays.
    const connector = cast.byTarget['hose-end'];
    if (connector !== undefined) {
      scene.tweens.killTweensOf(connector);
      const parkAt =
        state.zone === 'repair-station' && state.hoseConnected
          ? rectCenter(TARGET_RECTS['water-tower'])
          : rectCenter(TARGET_RECTS['hose-end']);
      connector.setPosition(parkAt.x, parkAt.y).setAlpha(1);
    }
  };

  // Every zone prop starts hidden; the kit's first `syncViews` shows the
  // committed opening beat (ch1-arrival has no mountain or cart on stage).
  for (const sprite of Object.values(cast.byTarget)) {
    sprite?.setVisible(false);
  }
  props.lavaRiver.setVisible(false);

  const art: RescueArt = {
    backdrops,
    walker: cast.walker,
    pip: cast.pip,
    byTarget: cast.byTarget,
    lavaRiver: props.lavaRiver,
    barrier: props.barrier,
    erupt: createEruptionReveal(scene, cast.byTarget.mountain, options.reducedMotion).erupt,
    syncStory,
  };
  return art;
};