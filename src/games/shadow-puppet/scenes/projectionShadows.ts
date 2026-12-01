/**
 * The audience-screen shadow layer: each puppet's tinted texture projected
 * through the pinned point-source geometry (D8, BR-25).
 *
 * No silhouette SVGs exist. The overload verified against the installed
 * `phaser/types/phaser.d.ts` (Tint component) is:
 * `setTint(topLeft?: number, topRight?: number, bottomLeft?: number,
 * bottomRight?: number): this`. It multiplies the texture's pixel colours and
 * leaves alpha unchanged, so one dark tint turns the puppet's own texture into
 * a shadow that keeps its shape detail. `setTintFill` would replace the colours
 * instead; the multiplicative tint is the one this layer uses.
 *
 * The layer is re-projected ONLY from a committed story state: placement and
 * detent commits call `sync`, and no `update()` tick ever touches it, so a drag
 * in progress changes nothing until the child drops the puppet. The slow sway
 * is decorative and is not started at all under reduced motion; the functional
 * size change always remains.
 *
 * The scale/position wiring is a Phaser-free plan applied through a structural
 * sprite host, so the size rule is unit-tested with a plain recorder instead of
 * a canvas (TC-SHADOW-21, CK-14) — the same technique as `lanternFlicker.ts`.
 */

import type Phaser from 'phaser';

import { artScale } from '../../../platform/contract';
import {
  GEOMETRY,
  PUPPET_IDS,
  projectScale,
  shadowRect,
  type Placement,
  type PuppetId,
} from '../projection';
import type { StorySaveSource } from '../storySave';
import { DEFAULT_DETENT } from '../storyState';
import { SHADOW_LAYER_DEPTH } from './sceneLayers';
import type { FestivalTextureKey } from './textures';

/** The shadow colour: one dark tint multiplied over the puppet texture. */
const SHADOW_TINT = 0x2a2140;

/** A shadow is slightly translucent so the paper still reads through it. */
const SHADOW_ALPHA = 0.9;

/** Above the screen face and its glow, below the M3 ghosts and the story UI. */
export { SHADOW_LAYER_DEPTH };

/** The decorative sway is tiny enough to read as the paper breathing. */
const SWAY_DEGREES = 1.2;
const SWAY_DURATION_MS = 2400;

/** Each puppet's texture; the record also keeps the keys type-checked. */
const SHADOW_TEXTURES: Readonly<Record<PuppetId, FestivalTextureKey>> = {
  moon: 'puppet-moon',
  bird: 'puppet-bird',
  rabbit: 'puppet-rabbit',
};

/** The committed state slice the projection reads; the lamp gates all shadows. */
export type ShadowSourceState = Pick<StorySaveSource, 'lamp' | 'placed' | 'detents'>;

/** The shadow sprites and the one call that re-projects them. */
export type ProjectionShadows = {
  /** Re-projects every placed puppet from a committed story state. */
  sync(state: ShadowSourceState): void;
  /** The three shadow sprites, for the celebration and the E2E bridge. */
  shadows: Readonly<Record<PuppetId, Phaser.GameObjects.Image>>;
};

/** The sprite operations the projection touches; tests pass a plain recorder. */
export type ShadowSpriteHost = {
  setPosition(x: number, y: number): unknown;
  setScale(scale: number): unknown;
};

/** Where and how large one committed shadow is drawn, in design pixels. */
export type ShadowProjection = {
  /** The centre of the pure shadow rectangle: the sprite's position. */
  x: number;
  y: number;
  /** The projection factor passed through the contract's `artScale`. */
  scale: number;
};

/** Computes a committed shadow's sprite transform from the pure projection. */
export const shadowProjectionPlan = (placement: Placement): ShadowProjection => {
  const rect = shadowRect(placement);
  const scale = projectScale(GEOMETRY, GEOMETRY.detents[placement.detent]);

  return {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
    scale: artScale(scale),
  };
};

/** Positions and scales one sprite to the shadow a committed placement casts. */
export const applyProjectionToSprite = (
  sprite: ShadowSpriteHost,
  placement: Placement,
): void => {
  const projection = shadowProjectionPlan(placement);

  sprite.setPosition(projection.x, projection.y);
  sprite.setScale(projection.scale);
};

/** Creates one hidden, tinted shadow sprite and its decorative sway. */
const createShadow = (
  scene: Phaser.Scene,
  puppet: PuppetId,
  reducedMotion: boolean,
): Phaser.GameObjects.Image => {
  const sprite = scene.add
    .image(0, 0, SHADOW_TEXTURES[puppet])
    .setTint(SHADOW_TINT)
    .setAlpha(SHADOW_ALPHA)
    .setDepth(SHADOW_LAYER_DEPTH)
    .setVisible(false);

  if (!reducedMotion) {
    scene.tweens.add({
      targets: sprite,
      angle: { from: -SWAY_DEGREES, to: SWAY_DEGREES },
      duration: SWAY_DURATION_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
  return sprite;
};

/** The placement a placed puppet commits to; undefined while it is in the rack. */
const placementOf = (
  state: ShadowSourceState,
  puppet: PuppetId,
): Placement | undefined => {
  const rail = state.placed[puppet];
  if (rail === undefined) {
    return undefined;
  }
  return { puppet, rail, detent: state.detents[puppet] ?? DEFAULT_DETENT };
};

/**
 * Builds the shadow layer and returns the committed-change hook.
 *
 * The lamp gates the whole layer: Mr. Moon may hang before the lamp reaches
 * its stand, and the brief requires no shadow until the beam lands.
 */
export const createProjectionShadows = (
  scene: Phaser.Scene,
  options: { reducedMotion: boolean },
): ProjectionShadows => {
  const shadows = {
    moon: createShadow(scene, 'moon', options.reducedMotion),
    bird: createShadow(scene, 'bird', options.reducedMotion),
    rabbit: createShadow(scene, 'rabbit', options.reducedMotion),
  };

  const sync = (state: ShadowSourceState): void => {
    const lit = state.lamp === 'stand';
    for (const puppet of PUPPET_IDS) {
      const placement = lit ? placementOf(state, puppet) : undefined;
      const sprite = shadows[puppet];
      if (placement === undefined) {
        sprite.setVisible(false);
        continue;
      }
      applyProjectionToSprite(sprite, placement);
      sprite.setVisible(true);
    }
  };

  return { sync, shadows };
};